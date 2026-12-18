#!/usr/bin/env python3
"""Look for seams in the character (spec 6.9): hairlines of the page's colour where two
cells, or two layers of different colours, meet inside the figure.

usage: mascot-seams.py <dir with the output of mascot-seams.mjs>
needs: Pillow  (python -m pip install -r prototypes/tools/requirements.txt)

Reads every mascot-seams.geometry*.json in the directory, so the runs of several engines, each
written by its own call of mascot-seams.mjs, are judged together. For each screenshot it builds the shape the figure should cover from the layers' own text (a
quarter of a cell is inked if any layer inks it), shrinks it by 2 device pixels on every side
so that the outline and the eyes' rims do not count, and reports the darkest pixel inside and
how many pixels inside are darker than every colour the figure uses. A seam is the page showing
through, so it is dark: the page is about 14 of 255 and the figure's darkest colour far above.

Limit: with the seam guard no pixel inside may be darker than the figure's darkest colour
less 25, at any ratio. (Two of her colours may blend by a level or two where a quarter block
ends on half a pixel, as at the 15 x 33 px cell; that is not the page showing through, which
reads 14 to about 100.) The runs without the guard are printed for comparison and never fail.
exit 0 inside the limits, 1 a seam, 2 wrong usage or Pillow missing.
"""
import json, os, re, sys

USAGE = "usage: mascot-seams.py <dir with the output of mascot-seams.mjs>\nneeds: Pillow  (python -m pip install -r prototypes/tools/requirements.txt)"
import glob
GEOMETRY = sorted(glob.glob(os.path.join(sys.argv[1], "mascot-seams.geometry*.json"))) if len(sys.argv) == 2 else []
if not GEOMETRY:
    print(USAGE, file=sys.stderr); sys.exit(2)
try:
    from PIL import Image, ImageChops, ImageDraw, ImageFilter
except ImportError:
    print("Pillow is not installed.\n" + USAGE, file=sys.stderr); sys.exit(2)

Q = " ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█"
d = sys.argv[1]
runs = [r for g in GEOMETRY for r in json.load(open(g, encoding="utf-8"))]   # every engine's file: a WebKit run writes its own
lum = lambda c: (299 * c[0] + 587 * c[1] + 114 * c[2]) // 1000
failures, table = [], {}
for r in runs:
    im = Image.open(os.path.join(d, r["png"])).convert("L")
    s, cw, lh = r["dpr"], r["cw"], r["lh"]
    rows = [layer["text"].split("\n") for layer in r["layers"]]
    darkest = min(lum([int(v) for v in re.findall(r"\d+", layer["colour"])[:3]]) for layer in r["layers"])
    M = 4
    mask = Image.new("L", (im.width + 2 * M, im.height + 2 * M), 0); dr = ImageDraw.Draw(mask)
    for j in range(len(rows[0])):
        for i in range(len(rows[0][0])):
            bits = 0
            for layer in rows:
                bits |= Q.index(layer[j][i])
            for bit, (qy, qx) in zip((8, 4, 2, 1), ((0, 0), (0, 1), (1, 0), (1, 1))):
                if bits & bit:
                    x0, y0 = (i + qx / 2) * cw * s, (j + qy / 2) * lh * s
                    x1, y1 = (i + (qx + 1) / 2) * cw * s, (j + (qy + 1) / 2) * lh * s
                    dr.rectangle([M + round(x0), M + round(y0), M + round(x1) - 1, M + round(y1) - 1], fill=255)
    mask = mask.filter(ImageFilter.MinFilter(5)).crop((M, M, M + im.width, M + im.height))
    inside = ImageChops.lighter(im, ImageChops.invert(mask))      # the page where the mask is clear becomes white
    lo = inside.getextrema()[0]
    below = sum(inside.histogram()[: max(darkest - 25, 0)])
    key = (r["engine"], r["width"], r.get("height", 900), r["form"].replace("mascot-", ""), r["lh"], r["dpr"])
    table.setdefault(key, {})[r["variant"]] = (lo, below, darkest)
    if r["variant"] == "guard":
        limit = darkest - 25
        if lo < limit:
            failures.append(f"{r['engine']} {r['width']} x {r.get('height', 900)} at {s:g}x: darkest pixel inside {lo}, the figure's darkest colour is {darkest}, limit {limit}")
print("SEAMS IN THE CHARACTER  darkest pixel inside the figure (the page is about 14); in brackets, pixels darker than her darkest colour less 25")
print(f"  {'engine':17s} {'window':>11s} {'size':>4s} {'row':>4s} {'ratio':>6s}   {'no guard':>14s}   {'with the guard':>16s}   her darkest colour")
for key in sorted(table):
    p, g = table[key].get("plain", ("-", "-", 0)), table[key]["guard"]
    print(f"  {key[0]:17s} {str(key[1]) + ' x ' + str(key[2]):>11s} {key[3]:>4s} {key[4]:3g}px {key[5]:5g}x   {str(p[0]):>6s} [{p[1]}]".ljust(72) + f"{g[0]:>6d} [{g[1]}]".ljust(22) + f"{g[2]}")
print()
if failures:
    print(f"FAIL  {len(failures)} over the limit")
    for line in failures: print("  " + line)
    sys.exit(1)
print(f"PASS  {len(table)} runs with the guard, none with the page showing through inside the figure")
