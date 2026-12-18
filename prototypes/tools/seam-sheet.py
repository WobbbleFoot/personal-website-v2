#!/usr/bin/env python3
"""Build one picture that shows block art with and without the seam guard in every test run.

usage: seam-sheet.py <screenshots dir>      (run after the font-test tools)
needs: Pillow  (python -m pip install -r prototypes/tools/requirements.txt)

Writes seam-proof.png: one row per engine and ratio; left the untreated wordmark, right the
treated one. Each crop is the first 24 columns of the wide wordmark at 100 %: one screenshot
pixel is one pixel of the picture, so a seam that shows here shows on a screen of that ratio.
Writes seam-proof-xl.png the same way from the runs of `font-test.mjs --wide`: the first 17
columns of the double-size wordmark (its W), rows 6 to 10, at both cells.

A run that lacks the untreated or the treated wordmark is named and left out of its picture.
exit 0  every run is in its picture
exit 1  the pictures were written, but at least one run was left out
exit 2  wrong usage, Pillow missing, or no run with both wordmarks
"""
import glob, json, os, sys

USAGE = ("usage: seam-sheet.py <screenshots dir>\n"
         "needs: Pillow  (python -m pip install -r prototypes/tools/requirements.txt)")
if len(sys.argv) != 2:
    print(USAGE, file=sys.stderr); sys.exit(2)
try:
    from PIL import Image, ImageDraw
except ImportError:
    print("Pillow is not installed.\n" + USAGE, file=sys.stderr); sys.exit(2)

d = sys.argv[1]
rows = []
for f in sorted(glob.glob(os.path.join(d, "font-test.geometry*.json"))):
    with open(f, encoding="utf-8") as fh:
        rows += json.load(fh)

PAD, LBL = 16, 20


def sheet_for(name, out, cols, row0, nrows):
    """One picture for one piece of art. Returns (runs in the picture, lines about runs left out)."""
    picks = {}
    for r in rows:
        if r["test"] == "art" and r["name"] == name and r["x"] >= 0:
            ratio = float(r["label"].split("x")[0]) if r.get("label") else float(r["dpr"])
            picks.setdefault((r["engine"], ratio, r.get("label") or f"{r['dpr']:g}x"), {})[r["variant"]] = r
    tiles, left_out = [], []
    for run in sorted(picks):
        missing = [v for v in ("plain", "treated") if v not in picks[run]]
        if missing:
            left_out.append(f"{run[0]} at {run[2]}: no {' or '.join(missing)} {name} in the geometry file")
            continue
        pair = []
        for variant in ("plain", "treated"):
            r = picks[run][variant]; s = r["scale"]
            im = Image.open(os.path.join(d, r["png"])).convert("RGB")
            x, y = int(r["x"] * s), int((r["y"] + row0 * r["lh"]) * s)
            pair.append(im.crop((x, y, min(im.width, x + round(cols * r["cw"] * s)), min(im.height, y + round(nrows * r["lh"] * s)))))
        tiles.append((run, pair))
    if not tiles:
        return 0, left_out
    width = PAD * 3 + 2 * max(p.width for _, pair in tiles for p in pair)
    height = PAD + sum(LBL + max(p.height for p in pair) + PAD for _, pair in tiles)
    sheet = Image.new("RGB", (width, height), "white")
    draw = ImageDraw.Draw(sheet)
    y = PAD
    for run, pair in tiles:
        draw.text((PAD, y), f"{run[0]} {run[2]}:  left untreated, right with the seam guard (100 %)", fill="black")
        sheet.paste(pair[0], (PAD, y + LBL)); sheet.paste(pair[1], (PAD * 2 + pair[0].width, y + LBL))
        y += LBL + max(p.height for p in pair) + PAD
    sheet.save(os.path.join(d, out), optimize=True)
    print(out, sheet.size, len(tiles), "runs" + (f", {len(left_out)} left out" if left_out else ""))
    return len(tiles), left_out


# art name, picture, columns, first row, rows of the crop
SHEETS = [("wordmark-wide", "seam-proof.png", 24, 0, 6), ("wordmark-xl", "seam-proof-xl.png", 17, 6, 5)]
made, left_out = 0, []
for sheet in SHEETS:
    n, out = sheet_for(*sheet)
    made += n; left_out += out
for line in left_out:
    print("left out  " + line, file=sys.stderr)
if not made:
    print(f"no run in {d} has both the untreated and the treated wordmark: run font-test.mjs first.\n" + USAGE, file=sys.stderr); sys.exit(2)
sys.exit(1 if left_out else 0)
