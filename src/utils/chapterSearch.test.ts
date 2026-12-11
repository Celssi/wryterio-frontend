import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Book, Chapter } from '../../models/content/index.ts';

import {
  findChapterTextHits,
  MAX_TEXT_HITS,
  MIN_TEXT_NEEDLE_LENGTH,
  stripHtmlTags,
} from './chapterSearch.ts';

function chapter(id: string, title: string, content = ''): Chapter {
  return { id, title, content };
}

function book(id: string, title: string, chapters: Chapter[]): Book {
  return { id, title, chapters };
}

describe('stripHtmlTags', () => {
  it('replaces tags with whitespace', () => {
    assert.equal(stripHtmlTags('<p>Hello</p>'), ' Hello ');
    assert.equal(stripHtmlTags('a<b>bold</b>c'), 'a bold c');
  });
});

describe('findChapterTextHits', () => {
  it('finds a match inside chapter text', () => {
    const books = [book('b1', 'Book', [chapter('c1', 'Chapter', '<p>The hero arrived.</p>')])];
    const hits = findChapterTextHits(books, 'hero');
    assert.equal(hits.length, 1);
    assert.deepEqual(hits[0], {
      bookId: 'b1',
      bookTitle: 'Book',
      chapterId: 'c1',
      chapterTitle: 'Chapter',
      excerpt: 'The hero arrived.',
    });
  });

  it('is case-insensitive', () => {
    const books = [book('b1', 'Book', [chapter('c1', 'Chapter', '<p>THE Hero arrived.</p>')])];
    assert.equal(findChapterTextHits(books, 'hero').length, 1);
    assert.equal(findChapterTextHits(books, 'HERO').length, 1);
  });

  it('does not match text inside HTML tags', () => {
    const books = [book('b1', 'Book', [chapter('c1', 'Chapter', '<p class="wizard">Text</p>')])];
    assert.equal(findChapterTextHits(books, 'wizard').length, 0);
    assert.equal(findChapterTextHits(books, 'class').length, 0);
  });

  it('does not let a tag join two words', () => {
    const books = [book('b1', 'Book', [chapter('c1', 'Chapter', '<p>hero</p><p>man</p>')])];
    assert.equal(findChapterTextHits(books, 'heroman').length, 0);
  });

  it('truncates the excerpt to at most 80 characters', () => {
    const longContent = `${'a'.repeat(100)}needle${'b'.repeat(100)}`;
    const books = [book('b1', 'Book', [chapter('c1', 'Chapter', longContent)])];
    const hits = findChapterTextHits(books, 'needle');
    assert.equal(hits.length, 1);
    assert.ok(hits[0].excerpt.length <= 80);
    assert.ok(hits[0].excerpt.includes('needle'));
    assert.ok(hits[0].excerpt.startsWith('…'));
    assert.ok(hits[0].excerpt.endsWith('…'));
  });

  it('keeps the excerpt within 80 characters when the text is long', () => {
    const content = `${'word '.repeat(200)}needle${' tail'.repeat(200)}`;
    const books = [book('b1', 'Book', [chapter('c1', 'Chapter', content)])];
    const hits = findChapterTextHits(books, 'needle');
    assert.equal(hits.length, 1);
    assert.ok(hits[0].excerpt.length <= 80);
    assert.ok(hits[0].excerpt.includes('needle'));
  });

  it('stops after 20 hits', () => {
    const chapters = Array.from({ length: 30 }, (_, i) =>
      chapter(`c${i}`, `Chapter ${i}`, '<p>common word here</p>')
    );
    const books = [book('b1', 'Book', chapters)];
    const hits = findChapterTextHits(books, 'common');
    assert.equal(hits.length, MAX_TEXT_HITS);
    assert.equal(hits.length, 20);
  });

  it('skips chapters with empty content', () => {
    const books = [
      book('b1', 'Book', [chapter('c1', 'Empty'), chapter('c2', 'Filled', 'needle here')]),
    ];
    const hits = findChapterTextHits(books, 'needle');
    assert.equal(hits.length, 1);
    assert.equal(hits[0].chapterId, 'c2');
  });

  it('does not search text with a needle shorter than 2 characters', () => {
    const books = [book('b1', 'Book', [chapter('c1', 'Chapter', '<p>a needle here</p>')])];
    assert.equal(MIN_TEXT_NEEDLE_LENGTH, 2);
    assert.equal(findChapterTextHits(books, 'a').length, 0);
    assert.equal(findChapterTextHits(books, '').length, 0);
  });

  it('does not depend on the caller normalizing the needle', () => {
    const books = [book('b1', 'Book', [chapter('c1', 'Chapter', '<p>The HERO arrived.</p>')])];
    // The navigation already lower-cases its query; the helper must work the
    // same with raw input.
    assert.equal(findChapterTextHits(books, 'HERO').length, 1);
  });
});
