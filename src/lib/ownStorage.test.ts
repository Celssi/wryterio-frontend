import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isOwnStorageImage, mediaUrlForStoragePath, ownStoragePathFromUrl } from './ownStorage.ts';

describe('ownStorage', () => {
  it('accepts media URLs under users/{uid}/books/{bookId}/', () => {
    const path = 'users/abc/books/book1/cover.jpg';
    assert.equal(ownStoragePathFromUrl(mediaUrlForStoragePath(path)), path);
    assert.equal(isOwnStorageImage(`/api/media/${path}`), true);
  });

  it('rejects arbitrary remote URLs', () => {
    assert.equal(isOwnStorageImage('https://evil.example/cover.jpg'), false);
    assert.equal(isOwnStorageImage('http://169.254.169.254/latest/meta-data'), false);
    assert.equal(
      ownStoragePathFromUrl('https://storage.googleapis.com/other/users/a/books/b/x'),
      null
    );
  });
});
