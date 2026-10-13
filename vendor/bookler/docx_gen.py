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
- Sub-chapters (###) as Heading 2, lists, quotes and images (blocks.py)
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
from blocks import IMAGE_RE, parse_blocks, protect_escapes, restore_escapes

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


def _make_body_paragraph(doc: Document, text: str, *, indent: bool = True, book: Book | None = None) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    _add_formatted_runs(p, text, book)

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


def _add_formatted_runs(p, text: str, book: Book | None = None) -> None:
    text = protect_escapes(text)
    first_run = len(p.runs)
    pos = 0
    for m in IMAGE_RE.finditer(text):  # inline images (icons) at line height
        _add_runs(p, text[pos:m.start()])
        path = _image_file(book, m.group(2)) if book else None
        if path is not None:
            p.add_run().add_picture(_picture(path), height=Cm(0.45))
        pos = m.end()
    _add_runs(p, text[pos:])
    for run in p.runs[first_run:]:
        if "\ue000" in run.text:
            run.text = restore_escapes(run.text)


def _add_runs(p, text: str) -> None:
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


def _set_spacing(p) -> None:
    fmt = p.paragraph_format
    fmt.line_spacing = Pt(24)
    fmt.space_after = Pt(0)
    fmt.space_before = Pt(0)


def _style_runs(p, *, bold: bool | None = None, italic: bool | None = None) -> None:
    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(12)
        run.font.color.rgb = RGBColor(0, 0, 0)
        if bold is not None:
            run.font.bold = bold
        if italic:
            run.font.italic = True


def _add_subheading(doc: Document, text: str, level: int) -> None:
    """### -> Heading 2, #### -> Heading 3 … (chapter titles are Heading 1)."""
    p = doc.add_heading("", level=min(level - 1, 9))
    _add_formatted_runs(p, text)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    _set_spacing(p)
    p.paragraph_format.space_before = Pt(12)
    _style_runs(p, bold=level <= 4, italic=level > 4)


def _add_list(doc: Document, items: list[str], *, ordered: bool, start: int, book: Book | None = None) -> None:
    for n, item in enumerate(items, start):
        if ordered:
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = HALF_INCH
            p.paragraph_format.first_line_indent = -Inches(0.3)
            p.add_run(f"{n}.\t")
        else:
            p = doc.add_paragraph(style="List Bullet")
        _add_formatted_runs(p, item, book)
        _set_spacing(p)
        _style_runs(p)


def _image_file(book: Book | None, src: str) -> Path | None:
    if re.match(r"^(https?|data):", src):
        print(f"  Varoitus: DOCX ei tue etäkuvia, ohitetaan: {src[:60]}")
        return None
    path = Path(src)
    if not path.is_absolute() and book and book.source_dir:
        path = book.source_dir / path
    if not path.exists():
        print(f"  Varoitus: kuvaa ei löydy: {src}")
        return None
    return path


def _picture(path: Path):
    """python-docx embeds JPEG, PNG, GIF, BMP and TIFF; convert anything else (WebP) to PNG."""
    if path.suffix.lower() in (".jpg", ".jpeg", ".png", ".gif", ".bmp", ".tif", ".tiff"):
        return str(path)
    import io
    from PIL import Image

    buf = io.BytesIO()
    with Image.open(path) as im:
        im.save(buf, format="PNG")
    buf.seek(0)
    return buf


def _add_images(doc: Document, book: Book, images: list[tuple[str, str]]) -> None:
    from PIL import Image

    # Manuscript text width is 15.9 cm; keep pairs side by side and galleries in rows.
    max_w, max_h = {1: (Cm(12), Cm(16)), 2: (Cm(7.5), Cm(12))}.get(len(images), (Cm(4.5), Cm(8)))
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for _alt, src in images:
        path = _image_file(book, src)
        if path is None:
            continue
        with Image.open(path) as im:
            w, h = im.size
        run = p.add_run()
        if h * max_w > w * max_h:
            run.add_picture(_picture(path), height=max_h)
        else:
            run.add_picture(_picture(path), width=max_w)
        p.add_run(" ")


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
        indent = True
        for block in parse_blocks(chapter.body):
            if block.kind == "scene":
                _add_scene_break(doc)
                indent = True
            elif block.kind == "p":
                _make_body_paragraph(doc, block.text, indent=indent, book=book)
                indent = True
            elif block.kind == "heading":
                _add_subheading(doc, block.text, block.level)
                indent = False
            elif block.kind == "list":
                _add_list(doc, block.items, ordered=block.ordered, start=block.start, book=book)
                indent = False
            elif block.kind == "quote":
                _make_body_paragraph(doc, block.text, indent=False)
                quote = doc.paragraphs[-1]
                quote.paragraph_format.left_indent = HALF_INCH
                quote.paragraph_format.right_indent = HALF_INCH
                for run in quote.runs:
                    run.font.italic = True
                indent = False
            elif block.kind == "images":
                _add_images(doc, book, block.images)
                indent = False

    doc.save(str(output))
