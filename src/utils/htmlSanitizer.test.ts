import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { sanitizeFilename, sanitizeHtml } from './htmlSanitizer.ts';

describe('sanitizeHtml', () => {
  it('keeps allowed editor tags', () => {
    const html =
      '<p>Hello <strong>world</strong></p><ul><li>One</li></ul><blockquote>Quote</blockquote><pre><code>x</code></pre><hr>';
    assert.equal(
      sanitizeHtml(html),
      '<p>Hello <strong>world</strong></p><ul><li>One</li></ul><blockquote>Quote</blockquote><pre><code>x</code></pre><hr>'
    );
  });

  it('strips script tags and disallowed markup', () => {
    assert.equal(
      sanitizeHtml('<p>Safe</p><script>alert(1)</script><form>x</form>'),
      '<p>Safe</p>x'
    );
  });

  it('rejects javascript: and data: URLs', () => {
    assert.equal(sanitizeHtml('<a href="javascript:alert(1)">click</a>'), '<a>click</a>');
    assert.equal(sanitizeHtml('<a href="  JaVaScRiPt:alert(1)">click</a>'), '<a>click</a>');
    assert.equal(sanitizeHtml('<img src="data:text/html;base64,PHNjcmlwdD4=" alt="x">'), '');
    assert.equal(
      sanitizeHtml('<a href="https://wryterio.com/docs">docs</a>'),
      '<a href="https://wryterio.com/docs" rel="noopener noreferrer">docs</a>'
    );
  });

  it('keeps own media image sources', () => {
    assert.equal(
      sanitizeHtml('<img src="/api/media/users/abc/books/book1/cover.jpg" alt="Cover">'),
      '<img src="/api/media/users/abc/books/book1/cover.jpg" alt="Cover">'
    );
  });

  it('strips leftover event handlers after tag restore', () => {
    assert.equal(sanitizeHtml('<p onclick="alert(1)">Hi</p>'), '<p>Hi</p>');
    assert.equal(
      sanitizeHtml('<img src="/api/media/users/abc/books/book1/x.jpg" onerror="alert(1)" alt="x">'),
      '<img src="/api/media/users/abc/books/book1/x.jpg" alt="x">'
    );
    assert.equal(sanitizeHtml('<p onmouseover=alert(1)>Hi</p>'), '<p>Hi</p>');
  });

  it('keeps only safe style properties with safe values', () => {
    assert.equal(
      sanitizeHtml('<p style="text-align: center; background: red">Hi</p>'),
      '<p style="text-align: center">Hi</p>'
    );
    assert.equal(sanitizeHtml('<p style="color: url(javascript:alert(1))">Hi</p>'), '<p>Hi</p>');
    assert.equal(sanitizeHtml('<p style="color: expression(alert(1))">Hi</p>'), '<p>Hi</p>');
    assert.equal(
      sanitizeHtml('<p style="font-size: 12px; color: #333">Hi</p>'),
      '<p style="font-size: 12px; color: #333">Hi</p>'
    );
  });
});

describe('sanitizeFilename', () => {
  it('replaces unsafe filename characters', () => {
    assert.equal(sanitizeFilename('My Book: draft?.md'), 'My_Book_draft_.md');
  });
});
