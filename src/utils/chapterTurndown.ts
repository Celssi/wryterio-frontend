import TurndownService from 'turndown';

/**
 * Turndown for chapter HTML. Chapters are `##` in exported markdown, so a heading
 * inside a chapter starts at `###`, which Bookler treats as a sub-chapter (TOC entry).
 * TipTap h1–h3 become `###`, h4 `####`, h5 `#####`, h6 `######`.
 */
export function createChapterTurndown(): TurndownService {
  const service = new TurndownService({ headingStyle: 'atx' });
  service.addRule('chapterHeadings', {
    filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
    replacement: (content, node) => {
      const level = Math.max(3, Number(node.nodeName.charAt(1)));
      return `\n\n${'#'.repeat(level)} ${content.trim()}\n\n`;
    },
  });
  return service;
}
