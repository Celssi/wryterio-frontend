#!/usr/bin/env python3
"""Generate Wryterio brand assets."""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "public" / "icons"
PUBLIC = ROOT / "public"

TEAL_950 = (4, 47, 46)
TEAL_900 = (19, 78, 74)
TEAL_800 = (15, 118, 110)
TEAL_700 = (15, 118, 110)
TEAL_600 = (13, 148, 136)
TEAL_500 = (20, 184, 166)
TEAL_400 = (45, 212, 191)
TEAL_200 = (153, 246, 228)
WHITE = (255, 255, 255)
NIB_CUT = (11, 120, 111)

ICON_SIZES = [48, 72, 96, 128, 144, 152, 180, 192, 256, 384, 512]
SPLASH_SIZES = [
    (640, 1136),
    (750, 1334),
    (828, 1792),
    (1125, 2436),
    (1170, 2532),
    (1179, 2556),
    (1242, 2688),
    (1284, 2778),
    (1290, 2796),
    (1536, 2048),
    (1668, 2388),
    (2048, 2732),
]


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def lerp_color(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return tuple(int(lerp(c1[i], c2[i], t)) for i in range(3))



def rounded_rect_mask(size: int, radius: int) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def create_icon_background(size: int) -> Image.Image:
    radius = max(8, round(size * 0.225))
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    pixels = image.load()

    for y in range(size):
        for x in range(size):
            t = (x / max(size - 1, 1) * 0.35) + (y / max(size - 1, 1) * 0.65)
            color = lerp_color(TEAL_500, TEAL_800, min(max(t, 0.0), 1.0))
            if y < size * 0.45:
                color = lerp_color(color, TEAL_400, (1.0 - y / (size * 0.45)) * 0.35)
            pixels[x, y] = (*color, 255)

    image.putalpha(rounded_rect_mask(size, radius))
    return image


def draw_pen_nib(draw: ImageDraw.ImageDraw, size: int) -> None:
    nib_scale = size / 512 * 1.38
    cx = size * 0.5
    cy = size * 0.52

    def p(x: float, y: float) -> tuple[float, float]:
        return (cx + x * nib_scale, cy + y * nib_scale)

    draw.rounded_rectangle(
        [p(-34, -98), p(34, -72)],
        radius=max(1, round(4 * nib_scale / (size / 512))),
        fill=(255, 255, 255, 255),
    )

    draw.polygon(
        [
            p(-34, -72),
            p(34, -72),
            p(52, -10),
            p(26, 58),
            p(0, 98),
            p(-26, 58),
            p(-52, -10),
        ],
        fill=(255, 255, 255, 255),
    )

    hole_r = 7.5 * nib_scale
    hole_cy = cy + (-18 * nib_scale)
    draw.ellipse(
        (cx - hole_r, hole_cy - hole_r, cx + hole_r, hole_cy + hole_r),
        fill=NIB_CUT,
    )

    slit_width = max(2, round(4 * nib_scale / (size / 512)))
    draw.rounded_rectangle(
        (cx - slit_width / 2, hole_cy, cx + slit_width / 2, cy + 98 * nib_scale),
        radius=max(1, round(2 * nib_scale / (size / 512))),
        fill=NIB_CUT,
    )


def create_icon(size: int) -> Image.Image:
    image = create_icon_background(size)
    draw = ImageDraw.Draw(image)
    draw_pen_nib(draw, size)
    return image


def gradient_background(width: int, height: int, top: tuple[int, int, int], bottom: tuple[int, int, int]) -> Image.Image:
    image = Image.new("RGB", (width, height))
    pixels = image.load()
    for y in range(height):
        color = lerp_color(top, bottom, y / max(height - 1, 1))
        for x in range(width):
            pixels[x, y] = color
    return image


def load_font(size: int, bold: bool = False, light: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/System/Library/Fonts/SFNS.ttf",
        "/System/Library/Fonts/Supplemental/Avenir Next.ttc",
        "/System/Library/Fonts/Supplemental/Helvetica Neue Bold.ttf"
        if bold
        else "/System/Library/Fonts/Supplemental/Helvetica Neue.ttf",
        "/System/Library/Fonts/Supplemental/Helvetica.ttc",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
    ]
    for path in candidates:
        font_path = Path(path)
        if font_path.exists():
            try:
                index = 0
                if bold and path.endswith(".ttc"):
                    index = 1
                elif light and path.endswith(".ttc"):
                    index = 0
                return ImageFont.truetype(str(font_path), size=size, index=index)
            except OSError:
                try:
                    return ImageFont.truetype(str(font_path), size=size)
                except OSError:
                    continue
    return ImageFont.load_default()


def draw_brand_text(
    draw: ImageDraw.ImageDraw,
    *,
    center_x: float,
    top_y: float,
    title: str,
    subtitle: str,
    title_font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    subtitle_font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    gap_scale: float = 0.34,
    min_gap: float = 28,
    accent_line: bool = False,
) -> None:
    title_bbox = draw.textbbox((0, 0), title, font=title_font)
    subtitle_bbox = draw.textbbox((0, 0), subtitle, font=subtitle_font)

    title_w = title_bbox[2] - title_bbox[0]
    title_h = title_bbox[3] - title_bbox[1]
    subtitle_w = subtitle_bbox[2] - subtitle_bbox[0]
    subtitle_h = subtitle_bbox[3] - subtitle_bbox[1]

    gap = max(min_gap, title_h * gap_scale)
    title_x = center_x - title_w / 2 - title_bbox[0]
    title_draw_y = top_y - title_bbox[1]
    draw.text((title_x, title_draw_y), title, font=title_font, fill=WHITE)

    subtitle_y = top_y + title_h + gap - subtitle_bbox[1]
    subtitle_x = center_x - subtitle_w / 2 - subtitle_bbox[0]
    draw.text((subtitle_x, subtitle_y), subtitle, font=subtitle_font, fill=TEAL_200)

    if accent_line:
        line_y = subtitle_y + subtitle_h + gap * 0.42
        line_w = min(subtitle_w * 0.72, title_w * 0.55)
        line_x0 = center_x - line_w / 2
        draw.rounded_rectangle(
            (line_x0, line_y, line_x0 + line_w, line_y + max(2, round(title_h * 0.025))),
            radius=1,
            fill=TEAL_400,
        )


def paste_centered(base: Image.Image, overlay: Image.Image, box: tuple[int, int, int, int]) -> None:
    x0, y0, x1, y1 = box
    target_w = x1 - x0
    target_h = y1 - y0
    fitted = overlay.resize((target_w, target_h), Image.Resampling.LANCZOS)
    base.paste(fitted, (x0, y0), fitted)


def create_logo(width: int = 960, height: int = 240) -> Image.Image:
    image = gradient_background(width, height, TEAL_700, TEAL_500).convert("RGBA")
    icon = create_icon(192)
    paste_centered(image, icon, (24, 24, 216, 216))

    draw = ImageDraw.Draw(image)
    title_font = load_font(78, bold=True)
    draw.text((248, 108), "Wryterio", font=title_font, fill=WHITE)
    return image


def create_og_image() -> Image.Image:
    width, height = 1200, 630
    image = Image.new("RGB", (width, height), TEAL_950)
    pixels = image.load()

    glows = [
        (980, 480, 280),
        (120, 80, 180),
    ]

    for y in range(height):
        vertical = lerp_color(TEAL_950, TEAL_500, y / max(height - 1, 1))
        for x in range(width):
            color = vertical
            for gx, gy, radius in glows:
                dist = math.sqrt((x - gx) ** 2 + (y - gy) ** 2)
                if dist < radius:
                    strength = (1.0 - dist / radius) * 0.12
                    color = lerp_color(color, TEAL_400, strength)
            pixels[x, y] = color

    image_rgba = image.convert("RGBA")
    icon = create_icon(240)
    paste_centered(image_rgba, icon, (120, 165, 360, 405))

    draw = ImageDraw.Draw(image_rgba)
    title_font = load_font(84, bold=True)
    subtitle_font = load_font(30, light=True)

    draw_brand_text(
        draw,
        center_x=760,
        top_y=228,
        title="Wryterio",
        subtitle="A writing app for authors",
        title_font=title_font,
        subtitle_font=subtitle_font,
        gap_scale=0.36,
        min_gap=34,
        accent_line=True,
    )
    return image_rgba.convert("RGB")


def create_splash(width: int, height: int) -> Image.Image:
    image = Image.new("RGBA", (width, height), (*TEAL_950, 255))
    pixels = image.load()
    cx, cy = width / 2, height * 0.44

    for y in range(height):
        for x in range(width):
            dx = (x - cx) / max(width, 1)
            dy = (y - cy) / max(height, 1)
            dist = min(1.0, math.sqrt(dx * dx + dy * dy) * 1.6)
            base = lerp_color(TEAL_950, TEAL_800, y / max(height - 1, 1))
            glow = lerp_color(base, TEAL_600, (1.0 - dist) * 0.22)
            pixels[x, y] = (*glow, 255)

    draw = ImageDraw.Draw(image)

    icon_size = round(min(width, height) * 0.26)
    icon = create_icon(icon_size)
    paste_centered(
        image,
        icon,
        (
            round((width - icon_size) / 2),
            round(cy - icon_size / 2),
            round((width + icon_size) / 2),
            round(cy + icon_size / 2),
        ),
    )

    title_font = load_font(max(46, round(width * 0.062)), bold=True)
    subtitle_font = load_font(max(22, round(width * 0.028)), light=True)

    text_top_y = cy + icon_size / 2 + max(width * 0.055, 40)
    draw_brand_text(
        draw,
        center_x=width / 2,
        top_y=text_top_y,
        title="Wryterio",
        subtitle="A writing app for authors",
        title_font=title_font,
        subtitle_font=subtitle_font,
        gap_scale=0.38,
        min_gap=max(24, round(width * 0.022)),
    )
    return image


def save_png(image: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if image.mode != "RGBA":
        image = image.convert("RGBA")
    image.save(path, format="PNG", optimize=True)


def save_ico(image: Image.Image, path: Path) -> None:
    icon = image.resize((32, 32), Image.Resampling.LANCZOS)
    icon.save(path, format="ICO", sizes=[(32, 32), (16, 16)])


def main() -> None:
    master = create_icon(512)
    for size in ICON_SIZES:
        save_png(master.resize((size, size), Image.Resampling.LANCZOS), ICONS / f"icon-{size}x{size}.png")

    save_png(create_logo(), PUBLIC / "logo.png")
    save_png(create_og_image(), ICONS / "og.png")
    save_png(master.resize((180, 180), Image.Resampling.LANCZOS), PUBLIC / "apple-touch-icon.png")
    save_ico(master, PUBLIC / "favicon.ico")

    splash_dir = PUBLIC / "splash"
    for width, height in SPLASH_SIZES:
        save_png(create_splash(width, height), splash_dir / f"splash-{width}x{height}.png")

    print("Generated Wryterio brand assets.")


if __name__ == "__main__":
    main()
