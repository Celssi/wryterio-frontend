"""Generate a reading-oriented PDF from a Book using WeasyPrint.

Layout: A5-ish book size (135×210mm), elegant serif typography,
working table of contents with internal links, page numbers.
"""
from __future__ import annotations

import base64
import html
import re
from pathlib import Path

import weasyprint

from cover_utils import normalize_cover_for_pdf
from parser import Book
from dedication import dedication_inline_to_html, dedication_lines
from book_locale import BookLocale, get_locale
from blocks import (image_class, parse_blocks, protect_escapes, restore_escapes,
                    restore_inline_images, slugify, split_inline_images)

CSS = """
@page {
    size: 135mm 210mm;
    margin: 18mm 15mm 20mm 18mm;

    @bottom-center {
        content: counter(page);
        font-family: "Georgia", "Times New Roman", serif;
        font-size: 9pt;
        color: #555;
    }
}

@page :first {
    margin: 0;
    @bottom-center { content: none; }
}

@page cover {
    margin: 0;
    @bottom-center { content: none; }
}

@page titlepage {
    @bottom-center { content: none; }
}

@page dedicationpage {
    @bottom-center { content: none; }
}

@page tocpage {
    @bottom-center { content: none; }
}

body {
    font-family: "Georgia", "Times New Roman", serif;
    font-size: 10pt;
    line-height: 1.6;
    color: #1a1a1a;
    text-align: justify;
    hyphens: auto;
    -webkit-hyphens: auto;
    orphans: 2;
    widows: 2;
    margin: 0;
    padding: 0;
}

/* Cover */
.cover-page {
    page: cover;
    page-break-after: always;
    margin: 0;
    padding: 0;
    width: 135mm;
    height: 210mm;
    overflow: hidden;
}

.cover-page img {
    display: block;
    width: 135mm;
    height: 210mm;
}

/* Title page */
.title-page {
    page: titlepage;
    page-break-after: always;
    text-align: center;
    padding-top: 35%;
}

.title-page h1 {
    font-size: 24pt;
    font-weight: bold;
    margin: 0 0 0.5em 0;
    letter-spacing: 0.05em;
    color: #1a1a1a;
}

.title-page .author {
    font-size: 13pt;
    font-style: italic;
    color: #444;
}

/* Dedication */
.dedication-page {
    page: dedicationpage;
    page-break-after: always;
    text-align: center;
    padding-top: 40%;
}

.dedication-page p {
    margin: 0.5em 1.5em;
    text-indent: 0;
    text-align: center;
    font-size: 11pt;
    line-height: 1.6;
}

/* Table of Contents */
.toc-page {
    page: tocpage;
    page-break-after: always;
}

.toc-page h2 {
    font-size: 14pt;
    text-align: center;
    margin-bottom: 1.5em;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    font-weight: normal;
}

.toc-page ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

.toc-page li {
    margin: 0.4em 0;
    font-size: 10pt;
}

.toc-page a {
    color: #1a1a1a;
    text-decoration: none;
}

.toc-page a:hover {
    color: #555;
}

.toc-page a::after {
    content: target-counter(attr(href), page);
    float: right;
}

.toc-page li .dots {
    border-bottom: 1px dotted #aaa;
    display: block;
    overflow: hidden;
    margin: 0 0.5em;
}

/* Chapters */
.chapter {
    page-break-before: always;
}

.chapter .chapter-label {
    font-size: 10pt;
    text-align: center;
    margin-top: 30%;
    margin-bottom: 0.3em;
    color: #666;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    font-weight: normal;
}

.chapter h2 {
    font-size: 16pt;
    text-align: center;
    margin-top: 0;
    margin-bottom: 1.5em;
    font-weight: bold;
    letter-spacing: 0.05em;
    color: #1a1a1a;
}

.chapter h2.no-label {
    margin-top: 30%;
}

.chapter .separator {
    text-align: center;
    font-size: 12pt;
    color: #888;
    margin-bottom: 2em;
    letter-spacing: 0.5em;
}

.chapter p {
    margin: 0;
    text-indent: 1.25em;
}

.chapter p.first {
    text-indent: 0;
}

.chapter p.first .dropcap {
    font-size: 2.8em;
    line-height: 0.8;
    font-weight: bold;
    color: #333;
    margin-right: 0.08em;
}

.scene-break {
    text-align: center;
    margin: 1.2em 0;
    font-size: 12pt;
    color: #888;
    letter-spacing: 0.5em;
}

/* Sub-chapters, lists, quotes and images (non-fiction) */
.toc-page li.toc-sub {
    margin: 0.15em 0 0.15em 1.2em;
    font-size: 8.5pt;
}

.chapter h3, .chapter h4, .chapter h5, .chapter h6 {
    text-align: left;
    color: #1a1a1a;
    page-break-after: avoid;
    hyphens: none;
}

.chapter h3 {
    font-size: 12.5pt;
    font-weight: bold;
    margin: 1.4em 0 0.6em 0;
}

.chapter h4 {
    font-size: 10.5pt;
    font-weight: bold;
    margin: 1.1em 0 0.4em 0;
}

.chapter h5, .chapter h6 {
    font-size: 10pt;
    font-style: italic;
    font-weight: normal;
    margin: 0.9em 0 0.3em 0;
}

.chapter p.after-heading,
.chapter p.after-block {
    text-indent: 0;
}

.chapter ul, .chapter ol {
    margin: 0.5em 0 0.7em 0;
    padding-left: 1.4em;
}

.chapter li {
    margin: 0.15em 0;
    text-align: left;
}

.chapter blockquote {
    margin: 0.8em 1.5em;
    font-style: italic;
}

.chapter blockquote p {
    text-indent: 0;
}

.chapter .images {
    text-align: center;
    margin: 1em 0;
}

.chapter .images img {
    page-break-inside: avoid;
}

.chapter .images-1 img {
    max-width: 100%;
    max-height: 120mm;
}

.chapter .images-2 img {
    max-width: 46%;
    max-height: 95mm;
    margin: 0 1.5%;
}

.chapter .images-many img {
    width: 30%;
    margin: 0 1% 0.8em 1%;
}

img.inline-image {
    height: 1.1em;
    vertical-align: middle;
}
"""


def _md_inline_to_html(text: str, book: Book | None = None) -> str:
    """Convert markdown inline formatting to HTML. Inline images need the book for their path."""
    text, images = split_inline_images(protect_escapes(text))
    text = html.escape(text)
    text = re.sub(r"\*\*\*(.+?)\*\*\*", r"<strong><em>\1</em></strong>", text)
    text = re.sub(r"___(.+?)___", r"<strong><em>\1</em></strong>", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"__(.+?)__", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    text = re.sub(r"_(.+?)_", r"<em>\1</em>", text)
    text = re.sub(r"&amp;mdash;", "—", text)
    if images:
        text = restore_inline_images(text, images, lambda alt, src: (
            f'<img class="inline-image" src="{html.escape(_image_src(book, src))}" alt="{html.escape(alt)}">'))
    return restore_escapes(text, as_html=True)


def _image_src(book: Book | None, src: str) -> str:
    """Resolve a markdown image path relative to the manuscript."""
    if re.match(r"^(https?|data|file):", src):
        return src
    path = Path(src)
    if not path.is_absolute() and book and book.source_dir:
        path = book.source_dir / path
    if not path.exists():
        print(f"  Varoitus: kuvaa ei löydy: {src}")
    return path.resolve().as_uri()


def _render_blocks(book: Book, body: str, idx: int) -> list[str]:
    """Chapter body as HTML. Prose renders exactly as before blocks existed."""
    out: list[str] = []
    is_first = True
    after: str | None = None  # "heading" or "block": next paragraph gets no indent
    for block in parse_blocks(body):
        if block.kind == "scene":
            out.append('<div class="scene-break">* * *</div>')
            is_first = True
            after = None
        elif block.kind == "p":
            joined = " ".join(line.strip() for line in block.text.split("\n"))
            content = _md_inline_to_html(joined, book)
            if after:
                out.append(f'<p class="after-{after}">{content}</p>')
            elif is_first and content:
                # Drop cap on the first visible character, not inside a leading tag or entity.
                m = re.match(r"((?:<[^>]+>)*)(&[#\w]+;|.)", content, re.S)
                lead, first = m.group(1), m.group(2)
                rest = content[m.end():]
                out.append(f'<p class="first">{lead}<span class="dropcap">{first}</span>{rest}</p>')
            else:
                out.append(f"<p>{content}</p>")
            is_first = False
            after = None
        elif block.kind == "heading":
            level = block.level
            out.append(
                f'<h{level} id="{_chapter_id(idx)}-{block.anchor}" class="h-{block.anchor}">'
                f"{_md_inline_to_html(block.text, book)}</h{level}>"
            )
            is_first = False
            after = "heading"
        elif block.kind == "list":
            tag = "ol" if block.ordered else "ul"
            start = f' start="{block.start}"' if block.ordered and block.start != 1 else ""
            items = "".join(f"<li>{_md_inline_to_html(item, book)}</li>" for item in block.items)
            out.append(f"<{tag}{start}>{items}</{tag}>")
            is_first = False
            after = "block"
        elif block.kind == "quote":
            out.append(f"<blockquote><p>{_md_inline_to_html(block.text, book)}</p></blockquote>")
            is_first = False
            after = "block"
        elif block.kind == "images":
            imgs = "".join(
                f'<img src="{html.escape(_image_src(book, src))}" alt="{html.escape(alt)}">'
                for alt, src in block.images
            )
            out.append(f'<div class="{image_class(len(block.images))}">{imgs}</div>')
            is_first = False
            after = "block"
    return out


def _chapter_id(idx: int) -> str:
    return f"ch-{idx}"


def _build_html(book: Book, cover_image: Path | None = None, dedication: str | None = None, locale: BookLocale | None = None) -> str:
    loc = locale or get_locale(book.lang)
    parts: list[str] = [
        "<!DOCTYPE html>",
        f'<html lang="{loc.lang}">',
        "<head><meta charset=\"utf-8\"></head>",
        "<body>",
    ]

    # Cover
    if cover_image and cover_image.exists():
        cover_b64 = base64.b64encode(normalize_cover_for_pdf(cover_image)).decode("ascii")
        cover_uri = f"data:image/jpeg;base64,{cover_b64}"
        parts.append(f'<div class="cover-page"><img src="{cover_uri}" alt="{html.escape(loc.cover_title)}"></div>')

    # Title page
    parts.append('<div class="title-page">')
    parts.append(f"<h1>{html.escape(book.title)}</h1>")
    parts.append(f'<div class="author">{html.escape(book.author)}</div>')
    parts.append("</div>")

    if dedication:
        parts.append('<div class="dedication-page">')
        for line in dedication_lines(dedication):
            parts.append(f"<p>{dedication_inline_to_html(line)}</p>")
        parts.append("</div>")

    # TOC
    parts.append('<div class="toc-page">')
    parts.append(f"<h2>{html.escape(loc.toc_title)}</h2>")
    parts.append("<ul>")
    for idx, ch in enumerate(book.chapters):
        toc_label = ch.display_name if ch.number is not None else ch.title
        parts.append(
            f'<li><a href="#{_chapter_id(idx)}">'
            f'{html.escape(toc_label)}'
            f"</a></li>"
        )
        for b in parse_blocks(ch.body):
            if b.kind == "heading" and b.level == 3:
                parts.append(
                    f'<li class="toc-sub"><a href="#{_chapter_id(idx)}-{b.anchor}">'
                    f"{_md_inline_to_html(b.text)}</a></li>"
                )
    parts.append("</ul>")
    parts.append("</div>")

    # Chapters
    for idx, ch in enumerate(book.chapters):
        parts.append(f'<div class="chapter chapter-{slugify(ch.display_name)}" id="{_chapter_id(idx)}">')
        if ch.number is not None:
            parts.append(f'<div class="chapter-label">{html.escape(loc.chapter_label.format(n=ch.number))}</div>')
            parts.append(f"<h2>{html.escape(ch.display_name)}</h2>")
        else:
            parts.append(f'<h2 class="no-label">{html.escape(ch.title)}</h2>')
        parts.append('<div class="separator">* * *</div>')

        parts.extend(_render_blocks(book, ch.body, idx))

        parts.append("</div>")

    parts.append("</body></html>")
    return "\n".join(parts)


def generate_pdf(book: Book, output: Path, *, cover_image: Path | None = None, dedication: str | None = None, locale: BookLocale | None = None) -> None:
    html_content = _build_html(book, cover_image, dedication, locale)
    stylesheets = [weasyprint.CSS(string=CSS)]
    if book.extra_css:
        stylesheets.append(weasyprint.CSS(string=book.extra_css))
    base_url = str(book.source_dir) + "/" if book.source_dir else None
    doc = weasyprint.HTML(string=html_content, base_url=base_url).write_pdf(
        stylesheets=stylesheets,
    )
    output.write_bytes(doc)
