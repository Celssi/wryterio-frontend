"""Normalize cover images to target aspect ratios for EPUB and PDF."""
from __future__ import annotations

import io
from pathlib import Path

from PIL import Image

EPUB_COVER_RATIO = 2 / 3
EPUB_COVER_WIDTH = 1600

PDF_PAGE_WIDTH_MM = 135
PDF_PAGE_HEIGHT_MM = 210
PDF_COVER_RATIO = PDF_PAGE_WIDTH_MM / PDF_PAGE_HEIGHT_MM
PDF_COVER_WIDTH = 1350


def normalize_cover(cover_image: Path, *, ratio: float, width: int) -> bytes:
    """Center-crop to ratio and resize. Returns JPEG bytes."""
    target_height = int(width / ratio)

    with Image.open(cover_image) as img:
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")

        img_width, img_height = img.size
        current_ratio = img_width / img_height

        if current_ratio > ratio:
            new_width = int(img_height * ratio)
            left = (img_width - new_width) // 2
            img = img.crop((left, 0, left + new_width, img_height))
        elif current_ratio < ratio:
            new_height = int(img_width / ratio)
            top = (img_height - new_height) // 2
            img = img.crop((0, top, img_width, top + new_height))

        img = img.resize((width, target_height), Image.LANCZOS)

        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=90)
        return buf.getvalue()


def normalize_cover_for_epub(cover_image: Path) -> bytes:
    return normalize_cover(cover_image, ratio=EPUB_COVER_RATIO, width=EPUB_COVER_WIDTH)


def normalize_cover_for_pdf(cover_image: Path) -> bytes:
    return normalize_cover(cover_image, ratio=PDF_COVER_RATIO, width=PDF_COVER_WIDTH)
