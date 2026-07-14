#!/usr/bin/env python3
"""Bookler export entrypoint for Wryterio server-side calls."""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from book_locale import get_locale
from dedication import load_dedication
from parser import parse_markdown


def main() -> None:
    parser = argparse.ArgumentParser(description="Export markdown book to DOCX, PDF, or EPUB")
    parser.add_argument("--markdown", type=Path, required=True, help="Source markdown file")
    parser.add_argument(
        "--format",
        choices=["docx", "pdf", "epub"],
        required=True,
        help="Output format",
    )
    parser.add_argument("--output", type=Path, required=True, help="Output file path")
    parser.add_argument("--cover", type=Path, default=None, help="Optional cover image")
    parser.add_argument("--dedication", type=Path, default=None, help="Optional dedication text file")
    parser.add_argument("--lang", choices=["fi", "en"], default=None, help="Book language labels")
    args = parser.parse_args()

    if not args.markdown.exists():
        print(f"Markdown file not found: {args.markdown}", file=sys.stderr)
        sys.exit(1)

    book = parse_markdown(args.markdown)
    if args.lang:
        book.lang = args.lang

    locale = get_locale(book.lang)
    dedication = load_dedication(args.dedication) if args.dedication else None
    cover = args.cover if args.cover and args.cover.exists() else None

    args.output.parent.mkdir(parents=True, exist_ok=True)

    if args.format == "docx":
        from docx_gen import generate_docx

        generate_docx(book, args.output, cover_image=cover, dedication=dedication, locale=locale)
    elif args.format == "pdf":
        from pdf_gen import generate_pdf

        generate_pdf(book, args.output, cover_image=cover, dedication=dedication, locale=locale)
    elif args.format == "epub":
        from epub_gen import generate_epub

        generate_epub(book, args.output, cover_image=cover, dedication=dedication, locale=locale)


if __name__ == "__main__":
    main()
