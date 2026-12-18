#!/usr/bin/env python3
"""Look for seams in the character (spec 6.9): hairlines of the page's colour where two
cells, or two layers of different colours, meet inside the figure.

usage: mascot-seams.py <dir with the output of mascot-seams.mjs> [--margin <grey levels>]
needs: Pillow  (python -m pip install -r prototypes/tools/requirements.txt)

Reads every mascot-seams.geometry*.json in the directory, so the runs of several engines, each
written by its own call of mascot-seams.mjs, are judged together.

For each screenshot it builds the shape the figure should cover from the layers' own text (a
quarter of a cell is inked if a layer inks it), shrinks it by 2 device pixels on every side so
that the outline and the eyes' rims do not count, and looks at every pixel inside.

What a seam is. A seam is the page in a pixel that should be all figure. The page is about
rgb(14, 14, 13), so it pulls all three channels of that pixel down, and it does so wherever two
cells meet, between two cells of one colour too.

What a seam is not. Where two of her colours meet, a pixel on the edge may hold some of each.
A system that draws text with subpixel rendering (Windows; Linux when it is switched on) mixes
them channel by channel: at an edge of a blue line (62, 187, 238) over the pink hair
(244, 132, 148) a pixel can be rgb(79, 164, 167). Its grey level, 138, is below both colours,
and there is no page in it. Read as a grey level alone it looks like a faint seam.

So a pixel is judged in two steps:
  1. Is it darker than the limit: the grey level of the figure's darkest colour, less the
     margin (25)? If not, it is fine.
  2. If so: is each of its channels inside the range of the colours that can reach it, give
     or take 16? The colours that can reach a pixel are those of the quarter cells within one
     CSS pixel (the seam guard) and one and a half device pixels (the renderer's own filter) of
     it. If yes it is a mix of her own colours. If no, the page is in it: a seam.
In the middle of a block of one colour step 2 allows that colour only, so there the check is
stricter than a grey level was.

With the seam guard no pixel inside may be a seam, at any ratio. The runs without the guard
are printed for comparison and never fail; at fractional ratios they do show seams, which is
how one can see that the check still finds them.
exit 0 no seam, 1 a seam, 2 wrong usage or Pillow missing.
"""
import glob, json, os, re, sys

USAGE = "usage: mascot-seams.py <dir with the output of mascot-seams.mjs> [--margin <grey levels>]\nneeds: Pillow  (python -m pip install -r prototypes/tools/requirements.txt)"
args = sys.argv[1:]
MARGIN = 25
if "--margin" in args:
    at = args.index("--margin")
    try:
        MARGIN = int(args[at + 1])
    except (IndexError, ValueError):
        print(USAGE, file=sys.stderr); sys.exit(2)
    del args[at:at + 2]
GEOMETRY = sorted(glob.glob(os.path.join(args[0], "mascot-seams.geometry*.json"))) if len(args) == 1 else []
if not GEOMETRY:
    print(USAGE, file=sys.stderr); sys.exit(2)
try:
    from PIL import Image, ImageChops, ImageDraw, ImageFilter
except ImportError:
    print("Pillow is not installed.\n" + USAGE, file=sys.stderr); sys.exit(2)

Q = " ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█"
TOLERANCE = 16                 # how far outside the range of her colours a channel may be and still be a mix of them
d = args[0]
runs = [r for g in GEOMETRY for r in json.load(open(g, encoding="utf-8"))]   # every engine's file: a WebKit run writes its own
lum = lambda c: (299 * c[0] + 587 * c[1] + 114 * c[2]) // 1000
failures, table, mixed = [], {}, []
for r in runs:
    rgb = Image.open(os.path.join(d, r["png"])).convert("RGB")
    im = rgb.convert("L")
    s, cw, lh = r["dpr"], r["cw"], r["lh"]
    rows = [layer["text"].split("\n") for layer in r["layers"]]
    colours = [tuple(int(v) for v in re.findall(r"\d+", layer["colour"])[:3]) for layer in r["layers"]]
    darkest = min(lum(c) for c in colours)
    limit = max(darkest - MARGIN, 0)
    H, W = len(rows[0]), len(rows[0][0])
    sub = [[None] * (2 * W) for _ in range(2 * H)]             # the layer that inks each quarter cell
    for k, layer in enumerate(rows):
        for j in range(H):
            for i in range(W):
                bits = Q.index(layer[j][i])
                for bit, (qy, qx) in zip((8, 4, 2, 1), ((0, 0), (0, 1), (1, 0), (1, 1))):
                    if bits & bit:
                        sub[2 * j + qy][2 * i + qx] = k
    M = 4
    mask = Image.new("L", (im.width + 2 * M, im.height + 2 * M), 0); dr = ImageDraw.Draw(mask)
    qw, qh = cw * s / 2, lh * s / 2                             # a quarter cell in device pixels
    for y in range(2 * H):
        for x in range(2 * W):
            if sub[y][x] is not None:
                dr.rectangle([M + round(x * qw), M + round(y * qh), M + round((x + 1) * qw) - 1, M + round((y + 1) * qh) - 1], fill=255)
    mask = mask.filter(ImageFilter.MinFilter(5)).crop((M, M, M + im.width, M + im.height))
    inside = ImageChops.lighter(im, ImageChops.invert(mask))      # the page where the mask is clear becomes white
    lo = inside.getextrema()[0]
    below = sum(inside.histogram()[:limit])
    # step 2, for the pixels under the limit: her own colours mixed, or the page?
    page = 0
    if below:
        px = rgb.load()
        reach = s + 1.5                                          # the seam guard is 1 CSS px; the renderer's filter a device pixel more
        width = im.width
        for n, v in enumerate(inside.tobytes()):
            if v >= limit:
                continue
            y, x = divmod(n, width)
            near = set()
            for yy in range(max(int((y + 0.5 - reach) // qh), 0), min(int((y + 0.5 + reach) // qh), 2 * H - 1) + 1):
                for xx in range(max(int((x + 0.5 - reach) // qw), 0), min(int((x + 0.5 + reach) // qw), 2 * W - 1) + 1):
                    if sub[yy][xx] is not None:
                        near.add(colours[sub[yy][xx]])
            p = px[x, y]
            if not near or any(not (min(c[ch] for c in near) - TOLERANCE <= p[ch] <= max(c[ch] for c in near) + TOLERANCE) for ch in range(3)):
                page += 1
    key = (r["engine"], r["width"], r.get("height", 900), r["form"].replace("mascot-", ""), r["lh"], r["dpr"])
    table.setdefault(key, {})[r["variant"]] = (lo, below, page, darkest)
    if r["variant"] == "guard":
        where = f"{r['engine']} {r['width']} x {r.get('height', 900)} at {s:g}x"
        if page:
            failures.append(f"{where}: {page} pixels inside have the page in them; the darkest pixel inside is {lo}, the figure's darkest colour {darkest}, the limit {limit}")
        elif below:
            mixed.append(f"{where}: {below} pixels inside are under the limit of {limit} (the darkest {lo}); each is a mix of her own colours at an edge between two of them, and none has the page in it")
print("SEAMS IN THE CHARACTER  the darkest pixel inside the figure (the page is about 14)")
print("in brackets: pixels inside under the limit (her darkest colour less %d), and how many of those have the page in them" % MARGIN)
print(f"  {'engine':17s} {'window':>11s} {'size':>4s} {'row':>4s} {'ratio':>6s}   {'no guard':>20s}   {'with the guard':>20s}   her darkest colour")
for key in sorted(table):
    p, g = table[key].get("plain"), table[key]["guard"]
    cell = lambda v: f"{v[0]:>6d} [{v[1]}, {v[2]}]" if v else "     -"
    print(f"  {key[0]:17s} {str(key[1]) + ' x ' + str(key[2]):>11s} {key[3]:>4s} {key[4]:3g}px {key[5]:5g}x   {cell(p):<22s} {cell(g):<22s} {g[3]}")
print()
for line in mixed:
    print("note  " + line)
if mixed:
    print()
if failures:
    print(f"FAIL  {len(failures)} runs with the page showing through inside the figure")
    for line in failures: print("  " + line)
    sys.exit(1)
print(f"PASS  {len(table)} runs with the guard, none with the page showing through inside the figure")
