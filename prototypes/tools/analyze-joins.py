#!/usr/bin/env python3
"""Measure box-drawing joins and block-art seams in the font-test screenshots, and fail when a
measurement is over the limits of docs/design/spec.md 2.3 and 6.1.

usage: analyze-joins.py <screenshots dir>
needs: Pillow  (python -m pip install -r prototypes/tools/requirements.txt)

exit 0  every run is inside the limits
exit 1  a limit is broken; one line per failure names the engine, ratio, art and value
exit 2  nothing could be measured: no argument, Pillow missing, or no usable input

Reads font-test.geometry*.json written by font-test.mjs and font-test-webkit.py. The test page
is dark ink on a light page (a run whose recorded ink colour is light is inverted first), so 0
is solid ink and 255 is bare page.

Lattice: walks every vertical and horizontal line from the centre of the first cell to the
centre of the last and records the darkest pixel across the line at each step. A line with no
gap is equally dark all the way, so the score is worst step minus typical step. 0 = no gap.

Block art: builds the shape the art should have from its characters (a full cell for a full
block, the upper or lower half for a half block), shrinks it by 2 device pixels so the outer
edge does not count, and reports the lightest pixel inside. 0 = solid, no seam.
"""
import glob, json, os, re, sys

USAGE = ("usage: analyze-joins.py <screenshots dir>\n"
         "needs: Pillow  (python -m pip install -r prototypes/tools/requirements.txt)")

# Limits (spec 6.1). Seams in the treated art, lightest pixel inside, 0 to 255:
SEAM_LIMIT_WHOLE = 0        # device pixel ratio is a whole number
SEAM_LIMIT_FRACTIONAL = 25  # any other ratio
# Joins (spec 2.3): a line that is cut scores near 255, a ripple in a continuous line under 30.
JOIN_LIMIT = 64
TREATED = "treated"         # data-variant of the section that carries the seam guard

if len(sys.argv) != 2 or sys.argv[1] in ("-h", "--help"):
    print(USAGE, file=sys.stderr); sys.exit(2)
try:
    from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
except ImportError:
    print("Pillow is not installed.\n" + USAGE, file=sys.stderr); sys.exit(2)

d = sys.argv[1]
rows = []
for f in sorted(glob.glob(os.path.join(d, "font-test.geometry*.json"))):
    with open(f, encoding="utf-8") as fh:
        rows += json.load(fh)
if not rows:
    print(f"no font-test.geometry*.json in {d}: run font-test.mjs first.\n" + USAGE, file=sys.stderr); sys.exit(2)


def ratio_of(r):
    """The device pixel ratio a run stands for: its real ratio, or the zoom of a zoomed run."""
    return float(r["label"].split("x")[0]) if r.get("label") else float(r["dpr"])


images, lat, art, ratios = {}, {}, {}, {}
for r in rows:
    if r["png"] not in images:
        p = os.path.join(d, r["png"])
        if not os.path.exists(p):
            print(f"missing screenshot {p}: run font-test.mjs again.", file=sys.stderr); sys.exit(2)
        im = Image.open(p).convert("L")
        ink = [int(v) for v in re.findall(r"\d+", r.get("ink", ""))[:3]]  # the art's computed colour, if recorded
        if ink and sum(ink) / 3 > 127:  # light ink on a dark page (a forced-colours palette): measure it inverted
            im = ImageOps.invert(im)
        images[r["png"]] = im
    im = images[r["png"]]; px = im.load(); s = r["scale"]; cw, lh, x0, y0 = r["cw"], r["lh"], r["x"], r["y"]
    run = (r["engine"], r.get("label") or f"{r['dpr']:g}x")
    ratios[run] = ratio_of(r)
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
        k = s / ratio_of(r)  # 1 for a real ratio; for a zoomed run, CSS px back to unzoomed px
        lat[run] = (max(v) - sorted(v)[len(v) // 2], max(h) - sorted(h)[len(h) // 2], f"{cw * k:g} x {lh * k:g}")
    else:
        lines = r["text"].split("\n"); w = max(len(l) for l in lines)
        W, H = int(round(w * cw * s)) + 2, int(round(len(lines) * lh * s)) + 2
        # The shape is drawn in whole device pixels from the art's real position, which can be a
        # fraction of a pixel (20px at 2.625x is 52.5). Neighbouring cells share their edge, so
        # the shape has no holes where cells meet: those are the seams being measured. The
        # margin is there because the filter does not shrink a shape that touches the edge of
        # its image.
        M = 4; bx, by = int(x0 * s), int(y0 * s)
        mask = Image.new("L", (W + 2 * M, H + 2 * M), 0); dr = ImageDraw.Draw(mask)
        for j, line in enumerate(lines):
            for i, ch in enumerate(line):
                if ch not in "█▀▄": continue
                top = j * lh * s + (lh * s / 2 if ch == "▄" else 0); bot = (j + 1) * lh * s - (lh * s / 2 if ch == "▀" else 0)
                dr.rectangle([M + round(x0 * s + i * cw * s) - bx, M + round(y0 * s + top) - by,
                              M + round(x0 * s + (i + 1) * cw * s) - 1 - bx, M + round(y0 * s + bot) - 1 - by], fill=255)
        mask = mask.filter(ImageFilter.MinFilter(5)).crop((M, M, M + W, M + H))  # shrink by 2 px on every side
        ox, oy = int(x0 * s), int(y0 * s)
        # keep only the part of the art that is inside this screenshot
        bx0, by0, bx1, by1 = max(ox, 0), max(oy, 0), min(ox + W, im.width), min(oy + H, im.height)
        if bx1 <= bx0 or by1 <= by0: continue
        crop = im.crop((bx0, by0, bx1, by1)); part = mask.crop((bx0 - ox, by0 - oy, bx1 - ox, by1 - oy))
        inside = ImageChops.darker(crop, part)  # page pixels where the mask is set, 0 elsewhere
        hist = part.histogram()
        cell = art.setdefault(r["variant"], {}).setdefault(r["name"], {}).setdefault(run, [0, 0, 0])
        cell[0] = max(cell[0], inside.getextrema()[1]); cell[1] += sum(inside.histogram()[13:]); cell[2] += hist[255]

runs = sorted(ratios, key=lambda run: (run[0], ratios[run], run[1]))
failures = []
print("BOX-DRAWING JOINS  gap in vertical lines / gap in horizontal lines (0 = none), and the measured cell in CSS px")
for run in runs:
    if run not in lat: continue
    print(f"  {run[0]:16s} {run[1]:10s} {lat[run][0]:3d} / {lat[run][1]:3d}    cell {lat[run][2]}")
    for axis, value in (("vertical", lat[run][0]), ("horizontal", lat[run][1])):
        if value > JOIN_LIMIT:
            failures.append(f"{run[0]} at {run[1]}: lattice, {axis} lines: gap {value}, limit {JOIN_LIMIT}")
print()
print("BLOCK-ART SEAMS  lightest pixel inside the art (0 = solid, 255 = a full gap); in brackets, pixels lighter than 12")
for variant, names in art.items():
    print(f"  treatment: {variant}")
    for engine in sorted({run[0] for run in runs}):
        eruns = [run for run in runs if run[0] == engine and any(run in cells for cells in names.values())]
        if not eruns: continue
        print(f"    {engine:24s}" + " ".join(l.rjust(11) for _, l in eruns))
        for name, cells in names.items():
            print(f"      {name:22s}" + " ".join((f"{cells[run][0]:3d} [{cells[run][1]}]" if run in cells else "-").rjust(11) for run in eruns))
    worst = max(c[0] for cells in names.values() for c in cells.values())
    print(f"    worst over all art and runs: {worst}")
    if variant != TREATED: continue
    for name, cells in names.items():
        for run in runs:
            if run not in cells: continue
            whole = abs(ratios[run] - round(ratios[run])) < 1e-9
            limit = SEAM_LIMIT_WHOLE if whole else SEAM_LIMIT_FRACTIONAL
            if cells[run][0] > limit:
                failures.append(f"{run[0]} at {run[1]}: {name}: lightest pixel {cells[run][0]}, limit {limit} "
                                f"({'whole-number' if whole else 'fractional'} ratio)")
if TREATED not in art:
    print(f'no art with data-variant="{TREATED}" was measured.', file=sys.stderr); sys.exit(2)
print()
print(f"LIMITS  treated art: {SEAM_LIMIT_WHOLE} at whole-number ratios, {SEAM_LIMIT_FRACTIONAL} at fractional ratios; joins: {JOIN_LIMIT}")
if failures:
    print(f"FAIL  {len(failures)} over the limit")
    for line in failures:
        print("  " + line)
    sys.exit(1)
print(f"PASS  {len(runs)} runs, all inside the limits")
