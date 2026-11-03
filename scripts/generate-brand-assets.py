#!/usr/bin/env python3
"""Generate every Wryterio brand asset from the hedgehog source artwork.

Source: assets/brand/wryterio-hedgehog-source.jpg (1024x1024 cream rounded square
on white). Run with `npm run generate:brand` (needs Pillow).

Outputs
- public/icons/icon-{size}.png        "any" icons, transparent rounded corners
- public/icons/maskable-{size}.png    full-bleed cream, art inside an 80% safe zone
- public/apple-touch-icon.png         180px, opaque cream (iOS adds its own mask)
- public/favicon.ico, src/app/favicon.ico, public/icons/favicon-32x32.png
- public/brand/wryterio-mark-{64,128,256}.png  in-app mark
- public/logo.png, public/icons/og.png, public/splash/*.png
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets" / "brand" / "wryterio-hedgehog-source.jpg"
FONT = ROOT / "assets" / "brand" / "Literata.ttf"
PUBLIC = ROOT / "public"
ICONS = PUBLIC / "icons"
BRAND = PUBLIC / "brand"

ICON_CREAM = (247, 230, 211)  # cream inside the source artwork
PAPER = (251, 246, 236)  # #FBF6EC, app surface / manifest background
PETROL = (15, 95, 110)  # #0F5F6E
INK = (27, 42, 49)  # #1B2A31
MUTED = (74, 89, 96)  # #4A5960

CORNER_RADIUS = 0.218  # of the source width, measured from the artwork
ICON_SIZES = [48, 72, 96, 128, 144, 152, 180, 192, 256, 384, 512]
MASKABLE_SIZES = [192, 512]
MARK_SIZES = [64, 128, 256]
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


def load_source() -> Image.Image:
    return Image.open(SOURCE).convert("RGB")


def rounded_mask(size: int, radius: int, inset: int = 0, scale: int = 4) -> Image.Image:
    big = Image.new("L", (size * scale, size * scale), 0)
    ImageDraw.Draw(big).rounded_rectangle(
        (inset * scale, inset * scale, (size - inset) * scale - 1, (size - inset) * scale - 1),
        radius=radius * scale,
        fill=255,
    )
    return big.resize((size, size), Image.Resampling.LANCZOS)


def any_icon(source: Image.Image) -> Image.Image:
    """Source artwork with the white outside the rounded square made transparent."""
    size = source.width
    icon = source.convert("RGBA")
    icon.putalpha(rounded_mask(size, int(size * CORNER_RADIUS), inset=3))
    return icon


def opaque_icon(source: Image.Image) -> Image.Image:
    """Square, full-bleed cream version (white corners filled with cream)."""
    base = Image.new("RGBA", source.size, ICON_CREAM + (255,))
    base.alpha_composite(any_icon(source))
    return base


def maskable_icon(source: Image.Image, size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), ICON_CREAM + (255,))
    art_size = int(size * 0.8)
    art = opaque_icon(source).resize((art_size, art_size), Image.Resampling.LANCZOS)
    offset = (size - art_size) // 2
    canvas.alpha_composite(art, (offset, offset))
    return canvas


def font(size: int, weight: int = 600) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(FONT), size=size)
    try:
        f.set_variation_by_axes([min(max(size / 4, 12), 72), weight])
    except (OSError, ValueError):
        pass
    return f


def resized(icon: Image.Image, size: int) -> Image.Image:
    return icon.resize((size, size), Image.Resampling.LANCZOS)


def create_logo(icon: Image.Image) -> Image.Image:
    width, height = 960, 240
    logo = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    mark = resized(icon, 200)
    logo.alpha_composite(mark, (20, 20))
    draw = ImageDraw.Draw(logo)
    title = font(124, 650)
    draw.text((250, height / 2), "Wryterio", font=title, fill=PETROL + (255,), anchor="lm")
    return logo


def create_og(icon: Image.Image) -> Image.Image:
    width, height = 1200, 630
    og = Image.new("RGBA", (width, height), PAPER + (255,))
    draw = ImageDraw.Draw(og)
    draw.rectangle((0, height - 14, width, height), fill=PETROL + (255,))
    og.alpha_composite(resized(icon, 400), (90, 105))
    draw.text((560, 250), "Wryterio", font=font(118, 650), fill=PETROL + (255,), anchor="ls")
    draw.text((562, 330), "A cosy writing desk", font=font(46, 450), fill=INK + (255,), anchor="ls")
    draw.text((562, 392), "for your books", font=font(46, 450), fill=INK + (255,), anchor="ls")
    draw.text((562, 470), "wryterio.com", font=font(32, 500), fill=MUTED + (255,), anchor="ls")
    return og


def create_splash(icon: Image.Image, width: int, height: int) -> Image.Image:
    splash = Image.new("RGB", (width, height), PAPER)
    icon_size = int(min(width, height) * 0.38)
    mark = resized(icon, icon_size)
    top = int(height * 0.5 - icon_size * 0.68)
    splash.paste(mark, ((width - icon_size) // 2, top), mark)
    draw = ImageDraw.Draw(splash)
    draw.text(
        (width / 2, top + icon_size + icon_size * 0.2),
        "Wryterio",
        font=font(int(icon_size * 0.24), 650),
        fill=PETROL,
        anchor="mt",
    )
    return splash


def save(image: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG", optimize=True)


def save_ico(icon: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    resized(icon, 256).save(path, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])


def main() -> None:
    source = load_source()
    icon = any_icon(source)
    opaque = opaque_icon(source)

    for size in ICON_SIZES:
        save(resized(icon, size), ICONS / f"icon-{size}x{size}.png")
    for size in MASKABLE_SIZES:
        save(maskable_icon(source, size), ICONS / f"maskable-{size}x{size}.png")
    for size in MARK_SIZES:
        save(resized(icon, size), BRAND / f"wryterio-mark-{size}.png")

    save(resized(icon, 32), ICONS / "favicon-32x32.png")
    save(resized(opaque, 180).convert("RGB"), PUBLIC / "apple-touch-icon.png")
    save_ico(icon, PUBLIC / "favicon.ico")
    save_ico(icon, ROOT / "src" / "app" / "favicon.ico")

    save(create_logo(icon), PUBLIC / "logo.png")
    save(create_og(icon).convert("RGB"), ICONS / "og.png")
    for width, height in SPLASH_SIZES:
        save(create_splash(icon, width, height), PUBLIC / "splash" / f"splash-{width}x{height}.png")

    print("Generated Wryterio hedgehog brand assets.")


if __name__ == "__main__":
    main()
