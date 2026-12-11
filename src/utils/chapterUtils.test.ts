import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Chapter } from '../models/content/index.ts';

import { duplicateChapterTitle, insertCopyAfter } from './chapterUtils.ts';

function chapter(id: string, title: string, overrides: Partial<Chapter> = {}): Chapter {
  return { id, title, content: `<p>${title}</p>`, ...overrides };
}

describe('duplicateChapterTitle', () => {
  it('prefixes the original title with "Kopio: "', () => {
    assert.equal(duplicateChapterTitle('Alkuluku'), 'Kopio: Alkuluku');
  });

  it('produces "Kopio" for an empty title', () => {
    assert.equal(duplicateChapterTitle(''), 'Kopio');
  });
});

describe('insertCopyAfter', () => {
  it('places the copy directly after the source chapter', () => {
    const chapters = [chapter('a', 'A'), chapter('b', 'B'), chapter('c', 'C')];
    const result = insertCopyAfter(chapters, 'a');
    assert.deepEqual(
      result.map(c => c.id),
      ['a', result[1].id, 'b', 'c']
    );
    assert.notEqual(result[1].id, 'a');
  });

  it('shifts later chapters down without reordering them', () => {
    const chapters = [chapter('a', 'A'), chapter('b', 'B'), chapter('c', 'C')];
    const result = insertCopyAfter(chapters, 'a');
    assert.deepEqual(
      result.map(c => c.id),
      ['a', result[1].id, 'b', 'c']
    );
  });

  it('does not mutate the input array', () => {
    const chapters = [chapter('a', 'A'), chapter('b', 'B')];
    const result = insertCopyAfter(chapters, 'a');
    assert.deepEqual(
      chapters.map(c => c.id),
      ['a', 'b']
    );
    assert.notEqual(result, chapters);
  });

  it('returns the same array when the source id is unknown', () => {
    const chapters = [chapter('a', 'A'), chapter('b', 'B')];
    const result = insertCopyAfter(chapters, 'missing');
    assert.equal(result, chapters);
    assert.deepEqual(
      result.map(c => c.id),
      ['a', 'b']
    );
  });

  it('copies content, description, target word count and status fields', () => {
    const chapters = [
      chapter('a', 'A', {
        content: '<p>alkuperäinen teksti</p>',
        description: 'kuvaus',
        targetWordCount: '1000',
      }),
    ];
    const [copy] = insertCopyAfter(chapters, 'a').slice(1);
    assert.equal(copy.content, '<p>alkuperäinen teksti</p>');
    assert.equal(copy.description, 'kuvaus');
    assert.equal(copy.targetWordCount, '1000');
  });

  it('gives the copy a new id and the "Kopio: " title, leaving the original unchanged', () => {
    const chapters = [chapter('a', 'Alkuluku')];
    const result = insertCopyAfter(chapters, 'a');
    const [original, copy] = result;
    assert.equal(original.title, 'Alkuluku');
    assert.equal(original.id, 'a');
    assert.equal(copy.title, 'Kopio: Alkuluku');
    assert.notEqual(copy.id, original.id);
  });

  it('produces the title "Kopio" when the original title is empty', () => {
    const chapters = [chapter('a', '')];
    const [, copy] = insertCopyAfter(chapters, 'a');
    assert.equal(copy.title, 'Kopio');
  });

  it('inserts after the last chapter without disturbing the list', () => {
    const chapters = [chapter('a', 'A'), chapter('b', 'B')];
    const result = insertCopyAfter(chapters, 'b');
    assert.equal(result.length, 3);
    assert.deepEqual(
      result.map(c => c.id),
      ['a', 'b', result[2].id]
    );
  });
});
