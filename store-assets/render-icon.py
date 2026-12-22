#!/usr/bin/env python3
"""Icon renderer — CCHT Dialysis Exam Prep (AppSavvy).

The designed master already exists as store-assets/icon-1024.png
(white droplet + medical cross on the app's teal #0E6E6E — droplet
for dialysis fluid/blood, cross for clinical; drawn for this app,
md5 e8049ace…). It was never rendered into the platform sets, so
the tree kept shipping the flutter-create stock set (Asset Guard
CONTAMINATION, flagged since 2026-12-19). This script follows the
tattoo-stencil pattern: the 1024 master is the single source and
EVERY size — iOS appiconset incl. @1x files, Android mipmaps — is
rendered from it, plus a zoom-check sheet for the Pixel gate.
"""
import glob, os, re
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..")          # ccht-dialysis/
APP = os.path.join(ROOT, "app")                               # flutter root
MASTER = os.path.join(ROOT, "store-assets", "icon-1024.png")


def main():
    icon = Image.open(MASTER).convert("RGBA")
    assert icon.size == (1024, 1024), icon.size
    ios_dir = os.path.join(APP, "ios", "Runner", "Assets.xcassets", "AppIcon.appiconset")
    sizes = {
        "Icon-App-20x20@2x.png": 40, "Icon-App-20x20@3x.png": 60,
        "Icon-App-29x29@2x.png": 58, "Icon-App-29x29@3x.png": 87,
        "Icon-App-40x40@2x.png": 80, "Icon-App-40x40@3x.png": 120,
        "Icon-App-60x60@2x.png": 120, "Icon-App-60x60@3x.png": 180,
        "Icon-App-76x76@2x.png": 152, "Icon-App-76x76@3x.png": 228,
        "Icon-App-83.5x83.5@2x.png": 167, "Icon-App-1024x1024@1x.png": 1024,
    }
    for name, px in sizes.items():
        icon.resize((px, px), Image.LANCZOS).convert("RGB").save(os.path.join(ios_dir, name))
    # EVERY file in the appiconset gets the mark — the @1x sizes are
    # not in the table above, and leaving flutter-create defaults in
    # them is exactly the defect this run fixes (tattoo-stencil rule).
    for path in glob.glob(os.path.join(ios_dir, "*.png")):
        m = re.search(r"-(\d+(?:\.\d+)?)x\d+(?:\.\d+)?@(\d+)x\.png$", path)
        if m:
            px = int(float(m.group(1)) * int(m.group(2)))
            icon.resize((px, px), Image.LANCZOS).convert("RGB").save(path)
    for folder, px in [("mipmap-mdpi", 48), ("mipmap-hdpi", 72), ("mipmap-xhdpi", 96),
                       ("mipmap-xxhdpi", 144), ("mipmap-xxxhdpi", 192)]:
        icon.resize((px, px), Image.LANCZOS).convert("RGB").save(
            os.path.join(APP, "android", "app", "src", "main", "res", folder, "ic_launcher.png"))
    sheet = Image.new("RGB", (1024, 300), (255, 255, 255))
    dark = Image.new("RGB", (1024, 300), (24, 24, 24))
    for canvas in (sheet, dark):
        x = 10
        for px in (180, 120, 87, 60, 48, 32, 16):
            canvas.paste(icon.resize((px, px), Image.LANCZOS).convert("RGB"), (x, 10))
            x += px + 14
    both = Image.new("RGB", (1024, 600))
    both.paste(sheet, (0, 0)); both.paste(dark, (0, 300))
    both.save(os.path.join(ROOT, "store-assets", "icon-zoom-check.png"))
    print("ccht icon rendered from designed master: iOS + Android + zoom sheet")


if __name__ == "__main__":
    main()
