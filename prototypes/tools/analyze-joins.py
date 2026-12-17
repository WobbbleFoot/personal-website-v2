#!/usr/bin/env python3
"""Measure box-drawing joins in the font-test screenshots.

usage: analyze-joins.py <screenshots dir>      (needs Pillow)

Reads font-test.geometry*.json written by font-test.mjs and font-test-webkit.py.
For each lattice it walks every vertical and horizontal line from the centre of the first cell
to the centre of the last and records the darkest pixel across the line at each step. A line
with no gap has the same darkness all the way along, so the score is
    worst step minus typical step, on a 0 to 255 scale.   0 = no gap, 255 = the line is cut.
For each solid block it reports the lightest pixel inside it. 0 = solid, 255 = a full gap.
"""
import glob, json, os, sys
from PIL import Image

d = sys.argv[1]
rows = []
for f in sorted(glob.glob(os.path.join(d, "font-test.geometry*.json"))):
    rows += json.load(open(f))
images = {}
table = {}
for r in rows:
    im = images.setdefault(r["png"], Image.open(os.path.join(d, r["png"])).convert("L"))
    px = im.load(); s = r["dpr"]; cw, lh, x0, y0, nc, nr = r["cw"], r["lh"], r["x"], r["y"], r["cols"], r["rows"]
    key = (r["font"], r["engine"], s)
    if r["test"] == "lattice":
        v, h = [], []
        for c in range(nc):
            xc = (x0 + (c + 0.5) * cw) * s
            for y in range(int((y0 + 0.5 * lh) * s) + 1, int((y0 + (nr - 0.5) * lh) * s) - 1):
                v.append(min(px[x, y] for x in range(int(xc - cw * s * 0.3), int(xc + cw * s * 0.3) + 1)))
        for rr in range(nr):
            yc = (y0 + (rr + 0.5) * lh) * s
            for x in range(int((x0 + 0.5 * cw) * s) + 1, int((x0 + (nc - 0.5) * cw) * s) - 1):
                h.append(min(px[x, y] for y in range(int(yc - lh * s * 0.3), int(yc + lh * s * 0.3) + 1)))
        table.setdefault(key, {})["v"] = max(v) - sorted(v)[len(v) // 2]
        table[key]["h"] = max(h) - sorted(h)[len(h) // 2]
    elif r["test"] == "block":
        X0, X1 = int(x0 * s) + 3, int((x0 + nc * cw) * s) - 3
        Y0, Y1 = int(y0 * s) + 4, int((y0 + nr * lh) * s) - 4
        table.setdefault(key, {})["b"] = max(px[x, y] for y in range(Y0, Y1) for x in range(X0, X1))
    table[key]["cell"] = f"{cw:g}x{lh:g}"
cols = sorted({(e, s) for _, e, s in table})
print("gap in vertical lines / gap in horizontal lines / lightest pixel inside the solid block (0 = none)")
print(f"{'':10s}", " | ".join(f"{e} {s:g}x".center(15) for e, s in cols))
for font in dict.fromkeys(k[0] for k in table):
    cells = []
    for e, s in cols:
        t = table.get((font, e, s))
        cells.append(f"{t['v']:3d} /{t['h']:3d} /{t['b']:3d}".center(15) if t else " " * 15)
    print(f"{font:10s}", " | ".join(cells))
print("measured cell (CSS px):", ", ".join(sorted({f"{k[0]} {k[1]} {v['cell']}" for k, v in table.items()})))
