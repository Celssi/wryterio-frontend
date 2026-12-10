import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Book, Chapter } from '../../models/content/index.ts';

import {
  chaptersInBook,
  prepareStateForStorage,
  resolveOpenChaptersForBook,
  restoreStateFromStorage,
  sortBooksForDisplay,
} from './bookStoreUtils.ts';

function chapter(id: string, title: string, content = `<p>${title}</p>`): Chapter {
  return { id, title, content };
}

function book(id: string, title: string, chapters: Chapter[]): Book {
  return { id, title, chapters };
}

const prologueA = chapter('prologue-a', 'Prologue', '<p>From book A</p>');
const chA2 = chapter('a-2', 'Chapter 2');
const bookA = book('book-a', 'Feather and Quill', [prologueA, chA2]);

const prologueB = chapter('prologue-b', 'Prologue', '');
const chB2 = chapter('b-2', 'The Well');
const bookB = book('book-b', 'The Well of Souls', [prologueB, chB2]);

describe('chaptersInBook', () => {
  it('drops chapters that belong to another book', () => {
    assert.deepEqual(chaptersInBook(bookB, [prologueA, prologueB, chA2]), [prologueB]);
  });
});

describe('resolveOpenChaptersForBook', () => {
  it('ignores remembered tabs from another book and opens the first chapter', () => {
    const result = resolveOpenChaptersForBook(bookB, [prologueA.id], prologueA.id);
    assert.deepEqual(
      result.openChapters.map(c => c.id),
      [prologueB.id]
    );
    assert.equal(result.currentChapter?.id, prologueB.id);
  });

  it('restores this book’s last open and active chapters', () => {
    const result = resolveOpenChaptersForBook(bookB, [chB2.id], chB2.id);
    assert.deepEqual(
      result.openChapters.map(c => c.id),
      [chB2.id]
    );
    assert.equal(result.currentChapter?.id, chB2.id);
  });

  it('also opens the last active chapter if it was missing from the open list', () => {
    const result = resolveOpenChaptersForBook(bookA, [prologueA.id], chA2.id);
    assert.deepEqual(
      result.openChapters.map(c => c.id),
      [prologueA.id, chA2.id]
    );
    assert.equal(result.currentChapter?.id, chA2.id);
  });
});

describe('restoreStateFromStorage', () => {
  it('does not keep a Prologue tab from another book', () => {
    const restored = restoreStateFromStorage([bookA, bookB], {
      currentBookId: bookB.id,
      currentChapterId: prologueA.id,
      openChapterIds: [prologueA.id],
      lastOpenChapterByBookId: {},
      lastActiveChapterByBookId: {},
    });

    assert.equal(restored.currentBook?.id, bookB.id);
    assert.deepEqual(
      restored.openChapters.map(c => c.id),
      [prologueB.id]
    );
    assert.equal(restored.currentChapter?.id, prologueB.id);
  });

  it('restores the selected book’s own chapters', () => {
    const restored = restoreStateFromStorage([bookA, bookB], {
      currentBookId: bookB.id,
      currentChapterId: chB2.id,
      openChapterIds: [prologueB.id, chB2.id],
      lastOpenChapterByBookId: {},
      lastActiveChapterByBookId: {},
    });

    assert.equal(restored.currentBook?.id, bookB.id);
    assert.deepEqual(
      restored.openChapters.map(c => c.id),
      [prologueB.id, chB2.id]
    );
    assert.equal(restored.currentChapter?.id, chB2.id);
  });
});

describe('sortBooksForDisplay', () => {
  function bookWithOpenedAt(id: string, title: string, lastOpenedAt?: number): Book {
    return { ...book(id, title, []), lastOpenedAt };
  }

  it('puts the most recently opened book first and sorts the rest alphabetically', () => {
    const sorted = sortBooksForDisplay([
      bookWithOpenedAt('b', 'Beta', 300),
      bookWithOpenedAt('a', 'Alpha', 100),
      bookWithOpenedAt('c', 'Gamma', 200),
    ]);
    assert.deepEqual(
      sorted.map(b => b.id),
      ['b', 'a', 'c']
    );
  });

  it('keeps books without a timestamp in the alphabetical group', () => {
    const sorted = sortBooksForDisplay([
      bookWithOpenedAt('c', 'Cherry'),
      bookWithOpenedAt('a', 'Apple'),
      bookWithOpenedAt('b', 'Banana', 500),
    ]);
    assert.deepEqual(
      sorted.map(b => b.id),
      ['b', 'a', 'c']
    );
  });

  it('sorts purely alphabetically when no book has been opened', () => {
    const sorted = sortBooksForDisplay([
      bookWithOpenedAt('c', 'Cherry'),
      bookWithOpenedAt('a', 'Apple'),
      bookWithOpenedAt('b', 'Banana'),
    ]);
    assert.deepEqual(
      sorted.map(b => b.id),
      ['a', 'b', 'c']
    );
  });

  it('sorts by title in a locale-aware, case-insensitive way', () => {
    const sorted = sortBooksForDisplay([
      bookWithOpenedAt('c', 'zebra'),
      bookWithOpenedAt('a', 'Älviä'),
      bookWithOpenedAt('b', 'Banana'),
    ]);
    assert.deepEqual(
      sorted.map(b => b.id),
      ['a', 'b', 'c']
    );
  });

  it('does not mutate the input array', () => {
    const books = [bookWithOpenedAt('b', 'Beta', 100), bookWithOpenedAt('a', 'Alpha', 200)];
    const sorted = sortBooksForDisplay(books);
    assert.deepEqual(
      books.map(b => b.id),
      ['b', 'a']
    );
    assert.notEqual(sorted, books);
  });
});

describe('prepareStateForStorage', () => {
  it('does not persist open chapter ids from another book', () => {
    const state = prepareStateForStorage(bookB, prologueA, [prologueA, prologueB]);
    assert.equal(state.currentBookId, bookB.id);
    assert.equal(state.currentChapterId, null);
    assert.deepEqual(state.openChapterIds, [prologueB.id]);
  });
});
