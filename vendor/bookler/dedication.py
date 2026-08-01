"""Parse and render omistuskirjoitus text."""
from __future__ import annotations

import html
import re


def load_dedication(path) -> str | None:
    text = path.read_text(encoding="utf-8").strip()
    return text or None


def dedication_lines(text: str) -> list[str]:
    return [line.strip() for line in text.strip().split("\n") if line.strip()]


def dedication_inline_to_html(text: str) -> str:
    text = html.escape(text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    text = re.sub(r"_(.+?)_", r"<em>\1</em>", text)
    return text
