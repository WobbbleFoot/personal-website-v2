#!/usr/bin/env python3
"""Build one picture that shows block art with and without the seam guard in every test run.

usage: seam-sheet.py <screenshots dir>      (needs Pillow; run after the font-test tools)

Writes seam-proof.png: one row per engine and scale; left the untreated wordmark, right the
treated one. Each crop is the first 30 columns of the wide wordmark, enlarged without smoothing
so that single device pixels can be seen.
"""
import glob, json, os, sys
from PIL import Image, ImageDraw

d = sys.argv[1]
rows = []
for f in sorted(glob.glob(os.path.join(d, "font-test.geometry*.json"))):
    rows += json.load(open(f))
picks = {}
for r in rows:
    if r["test"] == "art" and r["name"] == "wordmark-wide" and r["x"] >= 0:
        picks.setdefault((r["engine"], r.get("label") or f"{r['dpr']:g}x"), {})[r["variant"]] = r
CW, CH = 30 * 10, 6 * 22  # crop size in CSS px
tiles = []
for run in sorted(picks):
    pair = []
    for variant in ("plain", "treated"):
        r = picks[run][variant]; s = r["scale"] * r["cw"] / 10  # device px per CSS px
        im = Image.open(os.path.join(d, r["png"])).convert("RGB")
        x, y = round(r["x"] * r["scale"]), round(r["y"] * r["scale"])
        crop = im.crop((x, y, x + round(CW * s), y + round(CH * s)))
        k = max(1, round(4 / s))  # enlarge so one CSS px is about 4 screen px
        pair.append(crop.resize((crop.width * k, crop.height * k), Image.NEAREST).resize((CW * 4, CH * 4), Image.NEAREST) if crop.width * k != CW * 4 else crop.resize((CW * 4, CH * 4), Image.NEAREST))
    tiles.append((run, pair))
W, H, PAD, LBL = CW * 4, CH * 4, 16, 28
sheet = Image.new("RGB", (PAD * 3 + W * 2, PAD + (H + LBL + PAD) * len(tiles)), "white")
draw = ImageDraw.Draw(sheet)
for i, (run, pair) in enumerate(tiles):
    y = PAD + i * (H + LBL + PAD)
    draw.text((PAD, y), f"{run[0]} {run[1]}:  left untreated, right with the seam guard", fill="black")
    sheet.paste(pair[0], (PAD, y + LBL)); sheet.paste(pair[1], (PAD * 2 + W, y + LBL))
sheet.save(os.path.join(d, "seam-proof.png"), optimize=True)
print("seam-proof.png", sheet.size, len(tiles), "runs")
