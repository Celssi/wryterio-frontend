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
"""


def _md_inline_to_html(text: str) -> str:
    """Convert markdown inline formatting to HTML."""
    text = html.escape(text)
    text = re.sub(r"\*\*\*(.+?)\*\*\*", r"<strong><em>\1</em></strong>", text)
    text = re.sub(r"___(.+?)___", r"<strong><em>\1</em></strong>", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"__(.+?)__", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    text = re.sub(r"_(.+?)_", r"<em>\1</em>", text)
    text = re.sub(r"&amp;mdash;", "—", text)
    return text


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
    parts.append("</ul>")
    parts.append("</div>")

    # Chapters
    for idx, ch in enumerate(book.chapters):
        parts.append(f'<div class="chapter" id="{_chapter_id(idx)}">')
        if ch.number is not None:
            parts.append(f'<div class="chapter-label">{html.escape(loc.chapter_label.format(n=ch.number))}</div>')
            parts.append(f"<h2>{html.escape(ch.display_name)}</h2>")
        else:
            parts.append(f'<h2 class="no-label">{html.escape(ch.title)}</h2>')
        parts.append('<div class="separator">* * *</div>')

        paragraphs = ch.body.split("\n\n")
        is_first = True
        for para in paragraphs:
            para = para.strip()
            if not para:
                continue

            # Scene break
            if para in ("---", "***", "* * *"):
                parts.append('<div class="scene-break">* * *</div>')
                is_first = True
                continue

            # Join lines within paragraph
            joined = " ".join(line.strip() for line in para.split("\n"))
            content = _md_inline_to_html(joined)
            if is_first and content:
                first_char = content[0]
                rest = content[1:]
                parts.append(f'<p class="first"><span class="dropcap">{first_char}</span>{rest}</p>')
            else:
                parts.append(f"<p>{content}</p>")
            is_first = False

        parts.append("</div>")

    parts.append("</body></html>")
    return "\n".join(parts)


def generate_pdf(book: Book, output: Path, *, cover_image: Path | None = None, dedication: str | None = None, locale: BookLocale | None = None) -> None:
    html_content = _build_html(book, cover_image, dedication, locale)
    doc = weasyprint.HTML(string=html_content).write_pdf(
        stylesheets=[weasyprint.CSS(string=CSS)],
    )
    output.write_bytes(doc)
