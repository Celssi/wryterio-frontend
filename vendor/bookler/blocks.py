"""Block-level markdown for chapter bodies.

A novel needs only paragraphs and scene breaks. A guidebook also needs
sub-chapters, lists, quotes and images. The generators (PDF, EPUB, DOCX)
render the same list of blocks, so they stay in step.

Supported inside a chapter (``##``):

- ``### Subchapter`` … ``###### Heading`` — headings; ``###`` also goes to the TOC
- ``- item`` / ``* item`` / ``1. item`` — lists (must start a paragraph)
- ``> text`` — block quote
- ``![alt](path)`` — a paragraph of only images: one image, a pair, or a gallery;
  inside text or a list item the image is an inline icon (line height)
- ``---`` / ``***`` / ``* * *`` — scene break

Image paths are relative to the markdown file.
"""
from __future__ import annotations

import html
import re
from dataclasses import dataclass, field

SCENE_BREAKS = {"---", "***", "* * *"}

_HEADING_RE = re.compile(r"^(#{3,6})\s+(.+?)\s*#*\s*$")
_BULLET_RE = re.compile(r"^[-*+]\s+(.*)$")
# An ordered item must not start with a lowercase letter: Finnish dates such as
# "6. joulukuuta" at the start of a paragraph stay prose.
_ORDERED_RE = re.compile(r"^(\d+)[.)]\s+(?![a-zåäö])(.*)$")
_QUOTE_RE = re.compile(r"^>\s?(.*)$")
IMAGE_RE = re.compile(r"!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+\"[^\"]*\")?\s*\)")
_ESCAPE_RE = re.compile(r"\\([\\`*_{}\[\]()#+\-.!>|~])")
_ESCAPED_RE = re.compile("\ue000(\\d+)\ue001")


@dataclass
class Block:
    kind: str  # "p", "scene", "heading", "list", "quote", "images"
    text: str = ""
    level: int = 0
    ordered: bool = False
    start: int = 1
    items: list[str] = field(default_factory=list)
    images: list[tuple[str, str]] = field(default_factory=list)  # (alt, src)
    anchor: str = ""


def protect_escapes(text: str) -> str:
    """Hide markdown backslash escapes (``14\\.``, ``\\*``) from inline parsing."""
    return _ESCAPE_RE.sub(lambda m: f"\ue000{ord(m.group(1))}\ue001", text)


def restore_escapes(text: str, *, as_html: bool = False) -> str:
    def repl(m: re.Match) -> str:
        ch = chr(int(m.group(1)))
        return html.escape(ch) if as_html else ch
    return _ESCAPED_RE.sub(repl, text)


def split_inline_images(text: str) -> tuple[str, list[tuple[str, str]]]:
    """Replace inline image tokens with placeholders; returns (text, [(alt, src)])."""
    found: list[tuple[str, str]] = []

    def repl(m: re.Match) -> str:
        found.append((m.group(1).strip(), m.group(2)))
        return f"\ue002{len(found) - 1}\ue003"

    return IMAGE_RE.sub(repl, text), found


def restore_inline_images(text: str, images: list[tuple[str, str]], render) -> str:
    """Put rendered images back where split_inline_images left placeholders."""
    return re.sub("\ue002(\\d+)\ue003", lambda m: render(*images[int(m.group(1))]), text)


def all_images(body: str) -> list[tuple[str, str]]:
    """Every image a chapter body references, block or inline, in order."""
    return [(alt.strip(), src) for alt, src in IMAGE_RE.findall(body)]


def slugify(text: str) -> str:
    text = re.sub(r"[*_`]", "", text.lower())
    text = re.sub(r"[^\w]+", "-", text, flags=re.UNICODE).strip("-")
    return text or "x"


def _join(lines: list[str]) -> str:
    return " ".join(line.strip() for line in lines)


def _images_only(text: str) -> list[tuple[str, str]] | None:
    found = IMAGE_RE.findall(text)
    if not found or IMAGE_RE.sub("", text).strip():
        return None
    return [(alt.strip(), src) for alt, src in found]


def _parse_list(lines: list[str]) -> Block:
    first_ordered = _ORDERED_RE.match(lines[0].strip())
    ordered = first_ordered is not None
    block = Block(kind="list", ordered=ordered, start=int(first_ordered.group(1)) if ordered else 1)
    for line in lines:
        s = line.strip()
        m = _ORDERED_RE.match(s) if ordered else _BULLET_RE.match(s)
        if m:
            block.items.append(m.group(2) if ordered else m.group(1))
        elif block.items:
            block.items[-1] += " " + s
    block.items = [item.strip() for item in block.items]
    return block


def _is_list_start(line: str) -> bool:
    s = line.strip()
    if s in SCENE_BREAKS:
        return False
    return bool(_BULLET_RE.match(s) or _ORDERED_RE.match(s))


def parse_blocks(body: str) -> list[Block]:
    """Split a chapter body into blocks. Plain prose yields only "p" and "scene"."""
    blocks: list[Block] = []
    for para in body.split("\n\n"):
        para = para.strip()
        if not para:
            continue
        if para in SCENE_BREAKS:
            blocks.append(Block(kind="scene"))
            continue

        lines = para.split("\n")
        while lines:
            m = _HEADING_RE.match(lines[0].strip())
            if m:
                blocks.append(Block(kind="heading", level=len(m.group(1)), text=m.group(2)))
                lines = lines[1:]
                continue
            break
        if not lines:
            continue

        if _is_list_start(lines[0]):
            blocks.append(_parse_list(lines))
            continue

        if all(_QUOTE_RE.match(line.strip()) for line in lines):
            blocks.append(Block(kind="quote", text=_join([_QUOTE_RE.match(l.strip()).group(1) for l in lines])))
            continue

        images = _images_only(_join(lines))
        if images:
            blocks.append(Block(kind="images", images=images))
            continue

        blocks.append(Block(kind="p", text="\n".join(lines)))

    _assign_anchors(blocks)
    return blocks


def _assign_anchors(blocks: list[Block]) -> None:
    used: set[str] = set()
    for b in blocks:
        if b.kind != "heading":
            continue
        base = slugify(b.text)
        anchor = base
        n = 2
        while anchor in used:
            anchor = f"{base}-{n}"
            n += 1
        used.add(anchor)
        b.anchor = anchor


def subchapters(body: str) -> list[tuple[str, str]]:
    """(title, anchor) of the ``###`` headings in a chapter body, for the TOC."""
    return [(b.text, b.anchor) for b in parse_blocks(body) if b.kind == "heading" and b.level == 3]


def image_class(count: int) -> str:
    if count == 1:
        return "images images-1"
    if count == 2:
        return "images images-2"
    return "images images-many"
