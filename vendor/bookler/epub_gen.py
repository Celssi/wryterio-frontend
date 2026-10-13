"""Generate a reflowable EPUB from a Book using ebooklib.

Working TOC/NCX navigation, cover image support, clean CSS.
Chapter bodies may contain sub-chapters, lists, quotes and images (blocks.py);
images are packaged into the EPUB and sub-chapters nest under their chapter.
"""
from __future__ import annotations

import html
import mimetypes
import re
import uuid
from pathlib import Path

from ebooklib import epub

from cover_utils import normalize_cover_for_epub
from dedication import dedication_inline_to_html, dedication_lines
from book_locale import BookLocale, get_locale
from parser import Book
from blocks import (Block, all_images, image_class, parse_blocks, protect_escapes, restore_escapes,
                    restore_inline_images, split_inline_images)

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

h3, h4, h5, h6 {
    text-align: left;
    margin: 1.2em 0 0.4em 0;
}

h3 { font-size: 1.25em; }
h4 { font-size: 1.05em; }
h5, h6 { font-size: 1em; font-style: italic; font-weight: normal; }

p.after-heading, p.after-block {
    text-indent: 0;
}

ul, ol {
    margin: 0.5em 0 0.7em 0;
    padding-left: 1.4em;
}

li {
    margin: 0.15em 0;
}

blockquote {
    margin: 0.8em 1.5em;
    font-style: italic;
}

blockquote p {
    text-indent: 0;
}

.images {
    text-align: center;
    margin: 1em 0;
}

.images-1 img { max-width: 100%; }
.images-2 img { max-width: 46%; margin: 0 1.5%; }
.images-many img { width: 30%; margin: 0 1% 0.6em 1%; }
img.inline-image { height: 1.1em; vertical-align: middle; }
"""


def _md_inline_to_html(text: str, image_map: dict[str, str] | None = None) -> str:
    text, images = split_inline_images(protect_escapes(text))
    text = html.escape(text)
    text = re.sub(r"\*\*\*(.+?)\*\*\*", r"<strong><em>\1</em></strong>", text)
    text = re.sub(r"___(.+?)___", r"<strong><em>\1</em></strong>", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"__(.+?)__", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    text = re.sub(r"_(.+?)_", r"<em>\1</em>", text)
    if images:
        image_map = image_map or {}
        text = restore_inline_images(text, images, lambda alt, src: (
            f'<img class="inline-image" src="{html.escape(image_map[src])}" alt="{html.escape(alt)}"/>'
            if src in image_map else html.escape(alt)))
    return restore_escapes(text, as_html=True)


def _image_path(book: Book, src: str) -> Path | None:
    if re.match(r"^(https?|data):", src):
        print(f"  Varoitus: EPUB ei tue etäkuvia, ohitetaan: {src[:60]}")
        return None
    path = Path(src)
    if not path.is_absolute() and book.source_dir:
        path = book.source_dir / path
    if not path.exists():
        print(f"  Varoitus: kuvaa ei löydy: {src}")
        return None
    return path


def _add_images(eb: epub.EpubBook, book: Book) -> dict[str, str]:
    """Package every image the chapters reference. Returns src -> EPUB file name."""
    image_map: dict[str, str] = {}
    for ch in book.chapters:
        for _alt, src in all_images(ch.body):
            if src in image_map:
                continue
            path = _image_path(book, src)
            if path is None:
                continue
            n = len(image_map)
            safe = re.sub(r"[^A-Za-z0-9._-]+", "_", path.name)
            file_name = f"images/{n:03d}_{safe}"
            media_type = mimetypes.guess_type(path.name)[0] or "image/jpeg"
            eb.add_item(epub.EpubItem(uid=f"img_{n}", file_name=file_name,
                                      media_type=media_type, content=path.read_bytes()))
            image_map[src] = file_name
    return image_map


def _blocks_to_html(blocks: list[Block], image_map: dict[str, str]) -> list[str]:
    """Chapter body as XHTML. Prose renders exactly as before blocks existed."""
    parts: list[str] = []
    is_first = True
    after: str | None = None
    for block in blocks:
        if block.kind == "scene":
            parts.append('<div class="scene-break">* * *</div>')
            is_first = True
            after = None
        elif block.kind == "p":
            joined = " ".join(line.strip() for line in block.text.split("\n"))
            cls = f' class="after-{after}"' if after else (' class="first"' if is_first else "")
            parts.append(f"<p{cls}>{_md_inline_to_html(joined, image_map)}</p>")
            is_first = False
            after = None
        elif block.kind == "heading":
            parts.append(f'<h{block.level} id="s-{block.anchor}">{_md_inline_to_html(block.text, image_map)}</h{block.level}>')
            is_first = False
            after = "heading"
        elif block.kind == "list":
            tag = "ol" if block.ordered else "ul"
            start = f' start="{block.start}"' if block.ordered and block.start != 1 else ""
            items = "".join(f"<li>{_md_inline_to_html(item, image_map)}</li>" for item in block.items)
            parts.append(f"<{tag}{start}>{items}</{tag}>")
            is_first = False
            after = "block"
        elif block.kind == "quote":
            parts.append(f"<blockquote><p>{_md_inline_to_html(block.text, image_map)}</p></blockquote>")
            is_first = False
            after = "block"
        elif block.kind == "images":
            imgs = "".join(
                f'<img src="{html.escape(image_map[src])}" alt="{html.escape(alt)}"/>'
                for alt, src in block.images if src in image_map
            )
            if imgs:
                parts.append(f'<div class="{image_class(len(block.images))}">{imgs}</div>')
            is_first = False
            after = "block"
    return parts


def _chapter_to_html(title: str, body: str, *, number: int | None = None, locale: BookLocale,
                     image_map: dict[str, str] | None = None) -> str:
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

    parts.extend(_blocks_to_html(parse_blocks(body), image_map or {}))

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
    toc: list = []
    chapter_items: list[epub.EpubHtml] = []
    image_map = _add_images(eb, book)

    for idx, ch in enumerate(book.chapters):
        file_name = f"chapter_{idx:03d}.xhtml"
        ch_html = _chapter_to_html(ch.title, ch.body, number=ch.number, locale=loc, image_map=image_map)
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
        subs = [b for b in parse_blocks(ch.body) if b.kind == "heading" and b.level == 3]
        if subs:
            toc.append((
                epub.Section(toc_title, file_name),
                [epub.Link(f"{file_name}#s-{b.anchor}", re.sub(r"[*_]", "", b.text), f"ch_{idx}_{b.anchor}") for b in subs],
            ))
        else:
            toc.append(epub.Link(file_name, toc_title, f"ch_{idx}"))

    eb.toc = toc
    eb.spine = spine

    eb.add_item(epub.EpubNcx())
    eb.add_item(epub.EpubNav())

    epub.write_epub(str(output), eb, {})
