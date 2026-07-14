"""Localized book labels."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class BookLocale:
    lang: str
    toc_title: str
    chapter_label: str  # format with {n}
    cover_title: str
    dedication_title: str


_LOCALES = {
    "fi": BookLocale(
        lang="fi",
        toc_title="Sisällys",
        chapter_label="Luku {n}",
        cover_title="Kansikuva",
        dedication_title="Omistuskirjoitus",
    ),
    "en": BookLocale(
        lang="en",
        toc_title="Contents",
        chapter_label="Chapter {n}",
        cover_title="Cover",
        dedication_title="Dedication",
    ),
}


def get_locale(lang: str) -> BookLocale:
    return _LOCALES.get(lang, _LOCALES["fi"])
