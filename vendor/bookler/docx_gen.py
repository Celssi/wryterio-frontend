"""Generate Standard Manuscript Format DOCX from a Book.

Rules:
- A4 paper
- Times New Roman 12pt, black
- Double-spaced throughout
- 1-inch margins on all sides
- Justified alignment
- 0.5-inch first-line indent
- Page break before each chapter
- Header: Last Name / TITLE / page number (right-aligned)
- Chapter titles with Heading 1 style
- Scene breaks: centered ***
"""
from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor

from parser import Book
from dedication import dedication_lines
from book_locale import BookLocale, get_locale

INCH = Inches(1)
HALF_INCH = Inches(0.5)


def _set_header(section, last_name: str, title: str) -> None:
    header = section.header
    header.is_linked_to_previous = False
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT

    text = f"{last_name} / {title.upper()} / "
    run = p.add_run(text)
    run.font.name = "Times New Roman"
    run.font.size = Pt(12)

    # Page number field
    run2 = p.add_run()
    fld_begin = run2._r.makeelement(qn("w:fldChar"), {qn("w:fldCharType"): "begin"})
    run2._r.append(fld_begin)

    run3 = p.add_run()
    instr = run3._r.makeelement(qn("w:instrText"), {})
    instr.text = " PAGE "
    instr.set(qn("xml:space"), "preserve")
    run3._r.append(instr)

    run4 = p.add_run()
    fld_end = run4._r.makeelement(qn("w:fldChar"), {qn("w:fldCharType"): "end"})
    run4._r.append(fld_end)

    for r in (run2, run3, run4):
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)


def _set_section_layout(section) -> None:
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.top_margin = INCH
    section.bottom_margin = INCH
    section.left_margin = INCH
    section.right_margin = INCH
    section.orientation = WD_ORIENT.PORTRAIT


def _make_body_paragraph(doc: Document, text: str, *, indent: bool = True) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    _add_formatted_runs(p, text)

    fmt = p.paragraph_format
    fmt.line_spacing = Pt(24)  # double-spaced for 12pt
    fmt.space_after = Pt(0)
    fmt.space_before = Pt(0)
    if indent:
        fmt.first_line_indent = HALF_INCH
    else:
        fmt.first_line_indent = Pt(0)

    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(12)


def _add_formatted_runs(p, text: str) -> None:
    parts = re.split(
        r"(\*\*\*.*?\*\*\*|___.*?___|\*\*.*?\*\*|__.*?__|\*.*?\*|_.*?_)",
        text,
        flags=re.DOTALL,
    )
    for part in parts:
        if part.startswith("***") and part.endswith("***"):
            run = p.add_run(part[3:-3])
            run.bold = True
            run.italic = True
        elif part.startswith("___") and part.endswith("___"):
            run = p.add_run(part[3:-3])
            run.bold = True
            run.italic = True
        elif part.startswith("**") and part.endswith("**"):
            run = p.add_run(part[2:-2])
            run.bold = True
        elif part.startswith("__") and part.endswith("__"):
            run = p.add_run(part[2:-2])
            run.bold = True
        elif part.startswith("*") and part.endswith("*"):
            run = p.add_run(part[1:-1])
            run.italic = True
        elif part.startswith("_") and part.endswith("_"):
            run = p.add_run(part[1:-1])
            run.italic = True
        else:
            lines = part.split("\n")
            for i, line in enumerate(lines):
                if i > 0:
                    p.add_run(" ")
                p.add_run(line)


def _add_scene_break(doc: Document) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("***")
    run.font.name = "Times New Roman"
    run.font.size = Pt(12)
    fmt = p.paragraph_format
    fmt.line_spacing = Pt(24)
    fmt.space_after = Pt(0)
    fmt.space_before = Pt(0)


def _add_dedication_page(doc: Document, dedication: str) -> None:
    for _ in range(12):
        spacer = doc.add_paragraph()
        spacer.paragraph_format.line_spacing = Pt(24)
        spacer.paragraph_format.space_after = Pt(0)
        spacer.paragraph_format.space_before = Pt(0)

    for line in dedication_lines(dedication):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        _add_formatted_runs(p, line)
        p.paragraph_format.line_spacing = Pt(24)
        p.paragraph_format.space_after = Pt(12)
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.first_line_indent = Pt(0)
        for run in p.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(12)


def generate_docx(book: Book, output: Path, *, cover_image: Path | None = None, dedication: str | None = None, locale: BookLocale | None = None) -> None:
    loc = locale or get_locale(book.lang)
    doc = Document()

    last_name = book.author.split()[-1] if book.author else ""

    # --- Cover image page (if provided) ---
    section = doc.sections[0]
    _set_section_layout(section)

    if cover_image and cover_image.exists():
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run()
        run.add_picture(str(cover_image), width=Cm(15))
        doc.add_page_break()

    # --- Title page ---
    for _ in range(8):
        spacer = doc.add_paragraph()
        spacer.paragraph_format.line_spacing = Pt(24)
        spacer.paragraph_format.space_after = Pt(0)
        spacer.paragraph_format.space_before = Pt(0)

    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title_p.add_run(book.title)
    run.font.name = "Times New Roman"
    run.font.size = Pt(28)
    run.bold = True
    title_p.paragraph_format.line_spacing = Pt(24)
    title_p.paragraph_format.space_after = Pt(0)

    doc.add_paragraph()

    author_p = doc.add_paragraph()
    author_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = author_p.add_run(book.author)
    run.font.name = "Times New Roman"
    run.font.size = Pt(16)
    author_p.paragraph_format.line_spacing = Pt(24)
    author_p.paragraph_format.space_after = Pt(0)

    doc.add_page_break()

    if dedication:
        _add_dedication_page(doc, dedication)

    # --- Content section with header ---
    content_section = doc.add_section()
    _set_section_layout(content_section)

    sectPr = content_section._sectPr
    pgNumType = sectPr.makeelement(qn("w:pgNumType"), {qn("w:start"): "1"})
    sectPr.append(pgNumType)

    _set_header(content_section, last_name, book.title)

    # --- Chapters ---
    for ch_idx, chapter in enumerate(book.chapters):
        if ch_idx > 0:
            doc.add_page_break()

        # ~1/3 down the page
        for _ in range(4):
            spacer = doc.add_paragraph()
            spacer.paragraph_format.line_spacing = Pt(24)
            spacer.paragraph_format.space_after = Pt(0)
            spacer.paragraph_format.space_before = Pt(0)

        # Chapter label ("Luku N") for numbered chapters
        if chapter.number is not None:
            label_p = doc.add_paragraph()
            label_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            label_p.paragraph_format.line_spacing = Pt(24)
            label_p.paragraph_format.space_after = Pt(0)
            run = label_p.add_run(loc.chapter_label.format(n=chapter.number))
            run.font.name = "Times New Roman"
            run.font.size = Pt(12)

        # Chapter title using Heading 1 style
        heading_p = doc.add_heading(chapter.display_name, level=1)
        heading_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        heading_p.paragraph_format.line_spacing = Pt(24)
        heading_p.paragraph_format.space_after = Pt(0)
        heading_p.paragraph_format.space_before = Pt(0)
        for run in heading_p.runs:
            run.font.name = "Times New Roman"
            run.font.size = Pt(12)
            run.font.bold = True
            run.font.color.rgb = RGBColor(0, 0, 0)

        # Blank line after heading
        spacer = doc.add_paragraph()
        spacer.paragraph_format.line_spacing = Pt(24)
        spacer.paragraph_format.space_after = Pt(0)
        spacer.paragraph_format.space_before = Pt(0)

        # Body text
        paragraphs = chapter.body.split("\n\n")
        for para_text in paragraphs:
            para_text = para_text.strip()
            if not para_text:
                continue

            if para_text in ("---", "***", "* * *"):
                _add_scene_break(doc)
                continue

            _make_body_paragraph(doc, para_text, indent=True)

    doc.save(str(output))
