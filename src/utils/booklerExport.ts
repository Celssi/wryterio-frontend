import { initAdmin } from '@/lib/firebase-admin';
import { ownStoragePathFromUrl } from '@/lib/ownStorage';
import { Book } from '@/models/content';
import { bookToPublishingMarkdown, getBookExportLanguage } from '@/utils/bookToPublishingMarkdown';
import { sanitizeFilename } from '@/utils/htmlSanitizer';
import { spawn } from 'child_process';
import { getStorage } from 'firebase-admin/storage';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import path from 'path';

export type BooklerFormat = 'docx' | 'pdf' | 'epub';

const MIME_TYPES: Record<BooklerFormat, string> = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pdf: 'application/pdf',
  epub: 'application/epub+zip',
};

interface RunBooklerArgs {
  markdownPath: string;
  outputPath: string;
  format: BooklerFormat;
  coverPath?: string;
  dedicationPath?: string;
  lang?: 'fi' | 'en';
}

function getBooklerDir(): string {
  return process.env.BOOKLER_DIR || path.join(process.cwd(), 'vendor/bookler');
}

function getBooklerPython(): string {
  return process.env.BOOKLER_PYTHON || 'python3';
}

async function downloadOwnStorageObject(src: string, destPath: string): Promise<void> {
  const storagePath = ownStoragePathFromUrl(src);
  if (!storagePath) {
    throw new Error('Refusing to download an image that is not in this app storage');
  }
  initAdmin();
  const bucket = getStorage().bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
  const [buffer] = await bucket.file(storagePath).download();
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('Image is too large to export');
  }
  await writeFile(destPath, buffer);
}

async function downloadCoverImage(url: string, workDir: string): Promise<string> {
  const storagePath = ownStoragePathFromUrl(url);
  if (!storagePath) {
    throw new Error('Cover image is not in this app storage');
  }
  const extension = path.extname(storagePath).toLowerCase();
  const safeExt = IMAGE_EXTENSIONS.includes(extension) ? extension : '.jpg';
  const coverPath = path.join(workDir, `cover${safeExt}`);
  await downloadOwnStorageObject(url, coverPath);
  return coverPath;
}

const IMAGE_PATTERN = /!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGES = 300;

/** Only chapter images uploaded to this app's storage bucket are fetched for exports. */
function isOwnStorageImage(src: string): boolean {
  return ownStoragePathFromUrl(src) !== null;
}

/**
 * Bookler reads images from local files next to the markdown. Download the book's
 * own uploaded images into the work dir and point the markdown at them. Any other
 * image (another host, data URI) is replaced by its alt text, so an export never
 * makes the server fetch arbitrary URLs.
 */
async function localizeImages(markdown: string, workDir: string): Promise<string> {
  const sources = [...new Set([...markdown.matchAll(IMAGE_PATTERN)].map(match => match[2]))];
  const localPaths = new Map<string, string>();
  const ownImages = sources.filter(isOwnStorageImage).slice(0, MAX_IMAGES);

  if (ownImages.length > 0) {
    await mkdir(path.join(workDir, 'images'), { recursive: true });
  }

  for (const [index, src] of ownImages.entries()) {
    try {
      const storagePath = ownStoragePathFromUrl(src);
      if (!storagePath) continue;
      const ext = path.extname(storagePath).toLowerCase();
      const safeExt = IMAGE_EXTENSIONS.includes(ext) ? ext : '.jpg';
      const relativePath = `images/${String(index).padStart(3, '0')}${safeExt}`;
      await downloadOwnStorageObject(src, path.join(workDir, relativePath));
      localPaths.set(src, relativePath);
    } catch (error) {
      console.warn('Image download failed, exporting without it:', error);
    }
  }

  return markdown.replace(IMAGE_PATTERN, (_match, alt: string, src: string) => {
    const local = localPaths.get(src);
    return local ? `![${alt}](${local})` : alt;
  });
}

function runBooklerExport(args: RunBooklerArgs): Promise<void> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(getBooklerDir(), 'export_api.py');
    const commandArgs = [
      scriptPath,
      '--markdown',
      args.markdownPath,
      '--format',
      args.format,
      '--output',
      args.outputPath,
    ];

    if (args.coverPath) {
      commandArgs.push('--cover', args.coverPath);
    }
    if (args.dedicationPath) {
      commandArgs.push('--dedication', args.dedicationPath);
    }
    if (args.lang) {
      commandArgs.push('--lang', args.lang);
    }

    const child = spawn(getBooklerPython(), commandArgs, {
      env: {
        ...process.env,
        PYTHONPATH: getBooklerDir(),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stderr = '';
    child.stderr.on('data', chunk => {
      stderr += chunk.toString();
    });

    child.on('error', error => {
      reject(error);
    });

    child.on('close', code => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(stderr.trim() || `Bookler export failed with exit code ${code}`));
    });
  });
}

export async function exportBookWithBookler(
  book: Book,
  format: BooklerFormat
): Promise<{ buffer: Buffer; fileName: string; contentType: string }> {
  const workDir = await mkdtemp(path.join(tmpdir(), 'wryterio-export-'));

  try {
    const stem = sanitizeFilename(book.title || 'book');
    const markdownPath = path.join(workDir, `${stem}.md`);
    const outputPath = path.join(workDir, `${stem}.${format}`);
    const lang = getBookExportLanguage(book);
    const markdown = await localizeImages(bookToPublishingMarkdown(book), workDir);

    await writeFile(markdownPath, markdown, 'utf-8');

    let coverPath: string | undefined;
    if (book.coverImageUrl) {
      try {
        coverPath = await downloadCoverImage(book.coverImageUrl, workDir);
      } catch (error) {
        console.warn('Cover image download failed, exporting without cover:', error);
      }
    }

    let dedicationPath: string | undefined;
    if (book.dedication?.trim()) {
      dedicationPath = path.join(workDir, 'dedication.txt');
      await writeFile(dedicationPath, book.dedication.trim(), 'utf-8');
    }

    await runBooklerExport({
      markdownPath,
      outputPath,
      format,
      coverPath,
      dedicationPath,
      lang,
    });

    const buffer = await readFile(outputPath);

    return {
      buffer,
      fileName: `${stem}.${format}`,
      contentType: MIME_TYPES[format],
    };
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}
