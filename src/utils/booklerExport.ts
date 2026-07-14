import { Book } from '@/models/content';
import { bookToPublishingMarkdown, getBookExportLanguage } from '@/utils/bookToPublishingMarkdown';
import { sanitizeFilename } from '@/utils/htmlSanitizer';
import { spawn } from 'child_process';
import { mkdtemp, readFile, rm, writeFile } from 'fs/promises';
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

async function downloadCoverImage(url: string, workDir: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download cover image: ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  const extension = contentType.includes('png')
    ? 'png'
    : contentType.includes('webp')
      ? 'webp'
      : 'jpg';
  const coverPath = path.join(workDir, `cover.${extension}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(coverPath, buffer);
  return coverPath;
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
    const markdown = bookToPublishingMarkdown(book);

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
