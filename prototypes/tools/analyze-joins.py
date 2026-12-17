#!/usr/bin/env python3
"""Measure box-drawing joins and block-art seams in the font-test screenshots.

usage: analyze-joins.py <screenshots dir>      (needs Pillow)

Reads font-test.geometry*.json written by font-test.mjs and font-test-webkit.py. The test page
is black on white, so 0 is solid ink and 255 is bare page.

Lattice: walks every vertical and horizontal line from the centre of the first cell to the
centre of the last and records the darkest pixel across the line at each step. A line with no
gap is equally dark all the way, so the score is worst step minus typical step. 0 = no gap.

Block art: builds the shape the art should have from its characters (a full cell for a full
block, the upper or lower half for a half block), shrinks it by 2 device pixels so the outer
edge does not count, and reports the lightest pixel inside. 0 = solid, no seam.
"""
import glob, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

d = sys.argv[1]
rows = []
for f in sorted(glob.glob(os.path.join(d, "font-test.geometry*.json"))):
    rows += json.load(open(f))
images, lat, art = {}, {}, {}
for r in rows:
    if r["png"] not in images:
        images[r["png"]] = Image.open(os.path.join(d, r["png"])).convert("L")
    im = images[r["png"]]; px = im.load(); s = r["scale"]; cw, lh, x0, y0 = r["cw"], r["lh"], r["x"], r["y"]
    run = (r["engine"], r.get("label") or f"{r['dpr']:g}x")
    if r["test"] == "lattice":
        nc, nr, v, h = r["cols"], r["rows"], [], []
        for c in range(nc):
            xc = (x0 + (c + 0.5) * cw) * s
            for y in range(int((y0 + 0.5 * lh) * s) + 1, int((y0 + (nr - 0.5) * lh) * s) - 1):
                v.append(min(px[x, y] for x in range(int(xc - cw * s * 0.3), int(xc + cw * s * 0.3) + 1)))
        for rr in range(nr):
            yc = (y0 + (rr + 0.5) * lh) * s
            for x in range(int((x0 + 0.5 * cw) * s) + 1, int((x0 + (nc - 0.5) * cw) * s) - 1):
                h.append(min(px[x, y] for y in range(int(yc - lh * s * 0.3), int(yc + lh * s * 0.3) + 1)))
        lat[run] = (max(v) - sorted(v)[len(v) // 2], max(h) - sorted(h)[len(h) // 2], f"{cw * s / (r['dpr'] if not r.get('label') else float(r['label'].split('x')[0])):g} x {lh * s / (r['dpr'] if not r.get('label') else float(r['label'].split('x')[0])):g}")
    else:
        lines = r["text"].split("\n"); w = max(len(l) for l in lines)
        W, H = int(round(w * cw * s)) + 2, int(round(len(lines) * lh * s)) + 2
        mask = Image.new("L", (W, H), 0); dr = ImageDraw.Draw(mask)
        for j, line in enumerate(lines):
            for i, ch in enumerate(line):
                if ch not in "█▀▄": continue
                top = j * lh * s + (lh * s / 2 if ch == "▄" else 0); bot = (j + 1) * lh * s - (lh * s / 2 if ch == "▀" else 0)
                dr.rectangle([round(i * cw * s), round(top), round((i + 1) * cw * s) - 1, round(bot) - 1], fill=255)
        mask = mask.filter(ImageFilter.MinFilter(5))  # shrink by 2 px
        ox, oy = int(round(x0 * s)), int(round(y0 * s))
        # keep only the part of the art that is inside this screenshot
        bx0, by0, bx1, by1 = max(ox, 0), max(oy, 0), min(ox + W, im.width), min(oy + H, im.height)
        if bx1 <= bx0 or by1 <= by0: continue
        crop = im.crop((bx0, by0, bx1, by1)); part = mask.crop((bx0 - ox, by0 - oy, bx1 - ox, by1 - oy))
        inside = ImageChops.darker(crop, part)  # page pixels where the mask is set, 0 elsewhere
        hist = part.histogram()
        cell = art.setdefault(r["variant"], {}).setdefault(r["name"], {}).setdefault(run, [0, 0, 0])
        cell[0] = max(cell[0], inside.getextrema()[1]); cell[1] += sum(inside.histogram()[13:]); cell[2] += hist[255]

runs = sorted(lat)
print("BOX-DRAWING JOINS  gap in vertical lines / gap in horizontal lines (0 = none), and the measured cell in CSS px")
for run in runs:
    print(f"  {run[0]:9s} {run[1]:10s} {lat[run][0]:3d} / {lat[run][1]:3d}    cell {lat[run][2]}")
print()
print("BLOCK-ART SEAMS  lightest pixel inside the art (0 = solid, 255 = a full gap); in brackets, pixels lighter than 12")
head = "  " + " " * 28 + " ".join(f"{e[:2]} {l}".rjust(13) for e, l in runs)
for variant, names in art.items():
    print(f"  treatment: {variant}"); print(head)
    for name, cells in names.items():
        print(f"    {name:24s}  " + " ".join((f"{cells[run][0]:3d} [{cells[run][1]}]" if run in cells else "-").rjust(13) for run in runs))
    worst = max(c[0] for cells in names.values() for c in cells.values())
    print(f"    worst over all art and runs: {worst}")
