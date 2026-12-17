import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { bookToMarkdown } from './bookToMarkdown.ts';
import { bookToPublishingMarkdown } from './bookToPublishingMarkdown.ts';
import { sampleBook } from './fixtures/sampleBook.ts';

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');

function readFixture(name: string) {
  return readFileSync(join(fixturesDir, name), 'utf8').trimEnd();
}

describe('book markdown exports', () => {
  it('matches the publishing markdown fixture', () => {
    assert.equal(bookToPublishingMarkdown(sampleBook), readFixture('sampleBook.publishing.md'));
  });

  it('matches the full markdown fixture', () => {
    assert.equal(bookToMarkdown(sampleBook), readFixture('sampleBook.full.md'));
  });
});
