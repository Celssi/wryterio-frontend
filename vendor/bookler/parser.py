from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path


@dataclass
class Chapter:
    title: str
    body: str  # raw markdown body (without the ## heading)
    number: int | None = None  # chapter number if applicable

    @property
    def display_name(self) -> str:
        """The chapter name without the leading number prefix."""
        if self.number is not None:
            return re.sub(r"^\d+\s*[–\-]\s*", "", self.title).strip()
        return self.title


@dataclass
class Book:
    title: str
    author: str
    chapters: list[Chapter] = field(default_factory=list)
    lang: str = "fi"
    source_dir: Path | None = None  # image paths in the markdown are relative to this
    copyright: list[str] | None = None  # custom copyright page paragraphs (None = default text)
    extra_css: str | None = None  # appended to the PDF stylesheet


def parse_markdown(path: Path) -> Book:
    text = path.read_text(encoding="utf-8")
    lines = text.split("\n")

    title = ""
    author = ""
    lang = "fi"
    chapters: list[Chapter] = []

    i = 0
    # Parse title (# ...)
    while i < len(lines):
        line = lines[i].strip()
        if line.startswith("# ") and not line.startswith("## "):
            title = line[2:].strip()
            i += 1
            break
        i += 1

    # Parse author (*By ...*) and optional metadata (### Language, etc.)
    while i < len(lines):
        line = lines[i].strip()
        if not line or line == "---":
            i += 1
            continue
        m = re.match(r"^\*(?:By\s+|Kirjoittanut\s+)?(.+?)\*$", line)
        if m:
            author = m.group(1).strip()
            i += 1
            continue
        if line.startswith("### Language"):
            i += 1
            if i < len(lines) and lines[i].strip() in ("fi", "en"):
                lang = lines[i].strip()
            i += 1
            continue
        break

    # Skip separator
    while i < len(lines) and lines[i].strip() in ("", "---"):
        i += 1

    # Parse chapters (## ...)
    current_title = None
    current_lines: list[str] = []

    def _make_chapter(title: str, lines: list[str]) -> Chapter:
        m = re.match(r"^(\d+)\s*[–\-]", title)
        num = int(m.group(1)) if m else None
        return Chapter(title=title, body="\n".join(lines).strip(), number=num)

    while i < len(lines):
        line = lines[i]
        if line.startswith("## "):
            if current_title is not None:
                chapters.append(_make_chapter(current_title, current_lines))
            current_title = line[3:].strip()
            current_lines = []
        else:
            current_lines.append(line)
        i += 1

    if current_title is not None:
        chapters.append(_make_chapter(current_title, current_lines))

    return Book(title=title, author=author, chapters=chapters, lang=lang, source_dir=path.parent)
