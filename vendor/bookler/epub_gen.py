"""Generate a reflowable EPUB from a Book using ebooklib.

Working TOC/NCX navigation, cover image support, clean CSS.
"""
from __future__ import annotations

import html
import re
import uuid
from pathlib import Path

from ebooklib import epub

from cover_utils import normalize_cover_for_epub
from dedication import dedication_inline_to_html, dedication_lines
from book_locale import BookLocale, get_locale
from parser import Book

EPUB_COVER_CSS = (
    b"html, body { margin: 0; padding: 0; width: 100%; height: 100%; }\n"
    b"body { overflow: hidden; }\n"
    b"img { display: block; width: 100%; height: 100vh; object-fit: cover; }\n"
)

EPUB_CSS = """
body {
    font-family: Georgia, "Times New Roman", serif;
    line-height: 1.6;
    color: #1a1a1a;
    margin: 1em;
}

h1.book-title {
    font-size: 2em;
    text-align: center;
    margin-top: 40%;
    margin-bottom: 0.3em;
    letter-spacing: 0.05em;
}

p.book-author {
    text-align: center;
    font-style: italic;
    font-size: 1.1em;
    color: #444;
}

h2 {
    font-size: 1.5em;
    text-align: center;
    margin-top: 30%;
    margin-bottom: 0.5em;
    letter-spacing: 0.05em;
    page-break-before: always;
}

.separator {
    text-align: center;
    color: #888;
    letter-spacing: 0.5em;
    margin-bottom: 1.5em;
    font-size: 0.9em;
}

p {
    margin: 0;
    text-indent: 1.25em;
    text-align: justify;
}

p.first {
    text-indent: 0;
}

p.first::first-letter {
    font-size: 2.8em;
    float: left;
    line-height: 1;
    margin: 0 0.05em 0 0;
    padding-right: 0.05em;
    font-weight: bold;
}

.scene-break {
    text-align: center;
    margin: 1em 0;
    color: #888;
    letter-spacing: 0.5em;
}

.chapter-label {
    font-size: 0.85em;
    text-align: center;
    margin-top: 30%;
    margin-bottom: 0.3em;
    color: #666;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    font-weight: normal;
}

h2.has-label {
    margin-top: 0;
}

.dedication-page {
    text-align: center;
    margin-top: 40%;
}

.dedication-page p {
    margin: 0.5em 1.5em;
    text-indent: 0;
    text-align: center;
}
"""


def _md_inline_to_html(text: str) -> str:
    text = html.escape(text)
    text = re.sub(r"\*\*\*(.+?)\*\*\*", r"<strong><em>\1</em></strong>", text)
    text = re.sub(r"___(.+?)___", r"<strong><em>\1</em></strong>", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"__(.+?)__", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    text = re.sub(r"_(.+?)_", r"<em>\1</em>", text)
    return text


def _chapter_to_html(title: str, body: str, *, number: int | None = None, locale: BookLocale) -> str:
    display_name = title
    if number is not None:
        display_name = re.sub(r"^\d+\s*[–\-]\s*", "", title).strip()

    parts: list[str] = [
        '<?xml version="1.0" encoding="utf-8"?>',
        '<!DOCTYPE html>',
        f'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="{locale.lang}">',
        '<head><meta charset="utf-8"/>'
        '<link rel="stylesheet" type="text/css" href="style/book.css"/>'
        '</head>',
        '<body>',
    ]
    if number is not None:
        parts.append(f'<div class="chapter-label">{locale.chapter_label.format(n=number)}</div>')
        parts.append(f'<h2 class="has-label">{html.escape(display_name)}</h2>')
    else:
        parts.append(f'<h2>{html.escape(display_name)}</h2>')
    parts.append('<div class="separator">* * *</div>')

    paragraphs = body.split("\n\n")
    is_first = True
    for para in paragraphs:
        para = para.strip()
        if not para:
            continue

        if para in ("---", "***", "* * *"):
            parts.append('<div class="scene-break">* * *</div>')
            is_first = True
            continue

        joined = " ".join(line.strip() for line in para.split("\n"))
        cls = ' class="first"' if is_first else ""
        parts.append(f"<p{cls}>{_md_inline_to_html(joined)}</p>")
        is_first = False

    parts.append("</body></html>")
    return "\n".join(parts)


def generate_epub(book: Book, output: Path, *, cover_image: Path | None = None, dedication: str | None = None, locale: BookLocale | None = None) -> None:
    loc = locale or get_locale(book.lang)
    eb = epub.EpubBook()

    uid = str(uuid.uuid4())
    eb.set_identifier(uid)
    eb.set_title(book.title)
    eb.set_language(loc.lang)
    eb.add_author(book.author)

    # CSS
    css = epub.EpubItem(
        uid="style",
        file_name="style/book.css",
        media_type="text/css",
        content=EPUB_CSS.encode("utf-8"),
    )
    eb.add_item(css)

    # Cover image
    cover_page: epub.EpubCoverHtml | None = None
    if cover_image and cover_image.exists():
        cover_data = normalize_cover_for_epub(cover_image)

        eb.set_cover("cover.jpg", cover_data)
        cover_page = eb.get_item_with_id("cover")

        cover_style = epub.EpubItem(
            uid="cover_style",
            file_name="style/cover.css",
            media_type="text/css",
            content=EPUB_COVER_CSS,
        )
        eb.add_item(cover_style)
        if cover_page:
            cover_page.add_item(cover_style)
            eb.guide.append({
                "type": "cover",
                "title": loc.cover_title,
                "href": cover_page.file_name,
            })

    # Title page
    title_html = (
        '<?xml version="1.0" encoding="utf-8"?>'
        '<!DOCTYPE html>'
        f'<html xmlns="http://www.w3.org/1999/xhtml" lang="{loc.lang}">'
        '<head><meta charset="utf-8"/>'
        '<link rel="stylesheet" type="text/css" href="style/book.css"/>'
        '</head><body>'
        f'<h1 class="book-title">{html.escape(book.title)}</h1>'
        f'<p class="book-author">{html.escape(book.author)}</p>'
        '</body></html>'
    )
    title_page = epub.EpubHtml(
        title=book.title,
        file_name="title.xhtml",
        lang=loc.lang,
        content=title_html.encode("utf-8"),
    )
    title_page.add_item(css)
    eb.add_item(title_page)

    dedication_page: epub.EpubHtml | None = None
    if dedication:
        dedication_html = (
            '<?xml version="1.0" encoding="utf-8"?>'
            '<!DOCTYPE html>'
            f'<html xmlns="http://www.w3.org/1999/xhtml" lang="{loc.lang}">'
            '<head><meta charset="utf-8"/>'
            '<link rel="stylesheet" type="text/css" href="style/book.css"/>'
            '</head><body class="dedication-page">'
        )
        for line in dedication_lines(dedication):
            dedication_html += f"<p>{dedication_inline_to_html(line)}</p>"
        dedication_html += "</body></html>"

        dedication_page = epub.EpubHtml(
            title=loc.dedication_title,
            file_name="dedication.xhtml",
            lang=loc.lang,
            content=dedication_html.encode("utf-8"),
        )
        dedication_page.add_item(css)
        eb.add_item(dedication_page)

    # Chapters — cover must be in spine for e-readers to display it
    spine: list = ["nav"]
    if cover_page:
        spine.append(cover_page)
    spine.append(title_page)
    if dedication_page:
        spine.append(dedication_page)
    toc: list[epub.Link] = []
    chapter_items: list[epub.EpubHtml] = []

    for idx, ch in enumerate(book.chapters):
        file_name = f"chapter_{idx:03d}.xhtml"
        ch_html = _chapter_to_html(ch.title, ch.body, number=ch.number, locale=loc)
        toc_title = ch.display_name if ch.number is not None else ch.title

        item = epub.EpubHtml(
            title=toc_title,
            file_name=file_name,
            lang=loc.lang,
            content=ch_html.encode("utf-8"),
        )
        item.add_item(css)
        eb.add_item(item)
        chapter_items.append(item)
        spine.append(item)
        toc.append(epub.Link(file_name, toc_title, f"ch_{idx}"))

    eb.toc = toc
    eb.spine = spine

    eb.add_item(epub.EpubNcx())
    eb.add_item(epub.EpubNav())

    epub.write_epub(str(output), eb, {})
