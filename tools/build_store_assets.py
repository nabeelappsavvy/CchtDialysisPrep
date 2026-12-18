#!/usr/bin/env python3
"""Store assets for CCHT Dialysis Exam Prep (bench build-start, 2026-12-18).

Icon: flat deep-teal field (the app's seed colour family), white
droplet with a clinical cross — clean clinical motif, no flag (US
credential, not a country app), no NNCC mark/logo, per Gary packet.

Frames: selling frames composed from the app's UI renders — bold
headline treatment over a flat field, screenshot card below. No
Pro/paywall/ads in any frame, no question-count or pass claims
([N] placeholder held until SME approval). These are STAGED frames:
the launch set is recaptured on the exact launch build and passes
the Gary/Pixel 100%+ zoom gate before submit (gate still owed).

Outputs under store-assets/:
  icon-1024.png
  screenshots/iphone-6.9/  1320x2868   screenshots/ipad-13/ 2064x2752
  screenshots/play-phone/  1080x1920   screenshots/play-tablet-7/ 1200x1920
  screenshots/play-tablet-10/ 1600x2560
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "store-assets"
RENDERS = ROOT / "renders"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

TEAL = (10, 79, 79)        # deep teal field
TEAL_ICON = (14, 110, 110) # app seed #0E6E6E
WHITE = (255, 255, 255)

FRAMES = [
    ("home-phone.png", "Practice the way\nthe exam is weighted"),
    ("practice-phone.png", "Every answer explained,\nwith its source"),
    ("results-phone.png", "See exactly\nwhere to improve"),
]
TABLET_HOME = "home-tablet.png"


def make_icon() -> Image.Image:
    S = 1024
    img = Image.new("RGB", (S, S), TEAL_ICON)
    mask = Image.new("L", (S, S), 0)
    d = ImageDraw.Draw(mask)
    # Droplet: circle + tapered top, unioned then smoothed.
    d.ellipse([262, 330, 762, 830], fill=255)
    d.polygon([(512, 130), (300, 560), (724, 560)], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(14))
    mask = mask.point(lambda v: 255 if v > 110 else 0)
    white = Image.new("RGB", (S, S), WHITE)
    img.paste(white, (0, 0), mask)
    # Clinical cross cut into the droplet's round body (teal on white).
    d2 = ImageDraw.Draw(img)
    cx, cy, arm, thick = 512, 585, 105, 38
    d2.rectangle([cx - thick // 2, cy - arm, cx + thick // 2, cy + arm],
                 fill=TEAL_ICON)
    d2.rectangle([cx - arm, cy - thick // 2, cx + arm, cy + thick // 2],
                 fill=TEAL_ICON)
    return img


def wrap_headline(draw, text, font, max_w):
    lines = []
    for raw in text.split("\n"):
        words, cur = raw.split(), ""
        for w in words:
            trial = f"{cur} {w}".strip()
            if draw.textlength(trial, font=font) <= max_w or not cur:
                cur = trial
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
    return lines


def compose(render: Image.Image, headline: str, size) -> Image.Image:
    W, H = size
    img = Image.new("RGB", (W, H), TEAL)
    d = ImageDraw.Draw(img)
    margin = int(W * 0.07)
    # Headline block (top ~20%).
    fs = int(W * 0.082)
    font = ImageFont.truetype(FONT_BOLD, fs)
    lines = wrap_headline(d, headline, font, W - 2 * margin)
    lh = int(fs * 1.22)
    y = int(H * 0.045)
    for ln in lines:
        d.text((margin, y), ln, font=font, fill=WHITE)
        y += lh
    # Screenshot card: fit width, top at ~24% height, rounded + border.
    card_w = W - 2 * margin
    top = int(H * 0.24)
    max_h = H - top - int(H * 0.09)
    scale = min(card_w / render.width, max_h / render.height)
    rw, rh = int(render.width * scale), int(render.height * scale)
    shot = render.resize((rw, rh), Image.LANCZOS).convert("RGB")
    x = (W - rw) // 2
    card = Image.new("RGB", (rw + 10, rh + 10), WHITE)
    card.paste(shot, (5, 5))
    img.paste(card, (x - 5, top - 5))
    # Footer brand line.
    ffont = ImageFont.truetype(FONT_REG, int(W * 0.032))
    label = "CCHT EXAM PREP: DIALYSIS"
    tw = d.textlength(label, font=ffont)
    d.text(((W - tw) / 2, H - int(H * 0.055)), label, font=ffont,
           fill=(200, 230, 230))
    return img


def main():
    (OUT / "screenshots").mkdir(parents=True, exist_ok=True)
    make_icon().save(OUT / "icon-1024.png")
    print("icon-1024.png")
    targets = {
        "iphone-6.9": (1320, 2868),
        "ipad-13": (2064, 2752),
        "play-phone": (1080, 1920),
        "play-tablet-7": (1200, 1920),
        "play-tablet-10": (1600, 2560),
    }
    phone = [(Image.open(RENDERS / f), h) for f, h in FRAMES]
    tablet = [(Image.open(RENDERS / TABLET_HOME), FRAMES[0][1])] + phone[1:]
    for name, size in targets.items():
        srcs = tablet if "tablet" in name or name == "ipad-13" else phone
        folder = OUT / "screenshots" / name
        folder.mkdir(parents=True, exist_ok=True)
        for i, (render, headline) in enumerate(srcs, 1):
            out = folder / f"frame-{i}.png"
            compose(render, headline, size).save(out)
            print(out.relative_to(ROOT), size)


if __name__ == "__main__":
    main()
