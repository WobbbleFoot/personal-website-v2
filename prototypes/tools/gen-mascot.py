#!/usr/bin/env python3
"""Draw the owner's character in quarter blocks, in three sizes, one text file for each tone.

usage: gen-mascot.py <picture> <out-dir>
needs: Pillow and numpy  (python -m pip install -r prototypes/tools/requirements-mascot.txt)

The picture is the owner's and is not in this repo: it is another artist's signed drawing of a
character someone else owns. What this tool writes is what the site shows. The artist's mark,
bottom left in the picture, is left out, and so is the picture's black field: the figure is cut
out along its own outline (black that reaches the picture's edge is the page; black shut inside
the figure is the rims of the eyes and the brows).

How a form is made:
  1. Every pixel is given the nearest of the picture's fifteen flat colours.
  2. The figure's box is laid out as sub-cells, 2 x 2 to a character cell (5 x 11 px on the
     site). A sub-cell belongs to the figure when a third of it does, and takes the class that
     covers most of it, small features counting for more.
  3. What no vote can keep is drawn by hand from the picture's own coordinates, with one plan
     for each size: the eyes and their rims, the brows, the vertical lines over the face, the
     thin strand at the left. Two things are drawn plainer than the picture has them, because
     fresh viewers could not read them (UL-31's recognition test): the two hair cubes are
     whole blocks in front of the pale strand that crosses them in the picture, and the gaps
     in the fringe lose their tips where those are one sub-cell wide. In the small form the
     eyes keep the picture's proportion and a sliver of face between two locks is left out
     (UL-33).
  4. Each class belongs to one of nine layers (TONES). One file is written for each layer:
     the quarter-block character of every cell's sub-cells of that layer, spaces elsewhere.
     Stacked, the files of a form make the figure; no quarter of a cell is inked twice.

Writes mascot-{l,m,s}-{shade,deep,suit,mouth,hair,pale,yellow,blue,line}.txt: 72 x 31, 44 x 16
and 30 x 13 characters.
The middle form is drawn 19 rows tall and its lowest three rows are left off: on the site a
rule cuts the figure in any case, and beside the About section 16 rows leave less space empty.
"""
import os
import sys
from collections import deque

USAGE = __doc__.split("\n\n")[1]

PALETTE = {
    "bg": (0, 0, 0), "hair": (244, 132, 148), "hair_hi": (250, 218, 218), "hair_dark": (206, 99, 120),
    "shade": (193, 174, 164), "face": (242, 230, 221), "mouth": (229, 176, 159), "eye": (254, 247, 249),
    "suit": (245, 181, 185), "suit_dark": (226, 144, 152), "stripe": (230, 229, 229), "stripe_dark": (186, 180, 183),
    "clip_y": (238, 211, 108), "clip_b": (163, 217, 224), "line": (62, 187, 238),
}
NAMES = list(PALETTE) + ["ink"]          # ink: black shut inside the figure
# how much a class counts when a sub-cell is shared
WEIGHT = {"eye": 2.2, "ink": 1.6, "clip_y": 2.0, "clip_b": 2.0, "hair_hi": 1.25, "stripe": 1.5, "line": 0.0}
# The layer each class is drawn in. None: nothing is drawn and the page shows through.
# Nine layers, named for what they hold; the stylesheet gives each its colour, so one set of
# files serves every colouring that was tried (her own colours, the site's coral, greys).
TONES = {
    "hair": "hair", "hair_hi": "pale", "hair_dark": "deep", "shade": "shade", "face": "pale", "mouth": "mouth",
    "eye": "pale", "suit": "suit", "suit_dark": "deep", "stripe": "pale", "stripe_dark": "shade",
    "clip_y": "yellow", "clip_b": "blue", "line": "line", "ink": None, "bg": None,
}
ORDER = ["shade", "deep", "suit", "mouth", "hair", "pale", "yellow", "blue", "line"]  # bottom to top
QUARTERS = " ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█"             # a cell's quarters as bits: upper left 8, upper right 4, lower left 2, lower right 1
MARK = 400                                # the artist's mark lies left of this x

# in picture px: the nine vertical lines over the face (x, top, bottom) and the thin strand
LINES = [(2362, 1055, 1347), (2420, 1076, 1287), (2469, 1125, 1262), (2532, 1036, 1325), (2593, 1064, 1275),
         (2656, 1025, 1314), (2711, 977, 1325), (2773, 1020, 1309), (2843, 1073, 1287)]
STRAND = [(1850, 655), (1712, 860), (1585, 985)]
# the two hair cubes, as boxes in picture px (left, top, right, bottom): the upper is blue, the lower yellow
CUBES = [("clip_b", 1800, 885, 1900, 1120), ("clip_y", 1812, 1124, 1942, 1386)]


def eye(top, rows):
    """An eye in sub-cells: rows of white, (first, last) column each, and a rim one sub-cell thick round it."""
    ops = [(top - 1, rows[0][0], rows[0][1], "ink")]
    for k, (first, last) in enumerate(rows):
        ops += [(top + k, first - 1, first - 1, "ink"), (top + k, first, last, "eye"), (top + k, last + 1, last + 1, "ink")]
    return ops + [(top + len(rows), rows[-1][0], rows[-1][1], "ink")]


# one plan for each width in characters: (sub-row, first sub-column, last sub-column, class)
FORMS = {
    "l": {"cols": 72, "lines": 1,
          "ops": eye(34, [(40, 44), (39, 45), (40, 44)]) + eye(31, [(90, 96), (89, 97), (90, 96)])
                 + [(32, 36, 41, "ink"), (31, 41, 46, "ink"), (30, 46, 50, "ink")]       # the left brow rises to the right
                 + [(29, 83, 91, "ink"), (30, 97, 99, "ink")]},                           # the right brow falls to the right
    "m": {"cols": 44, "lines": 2, "keep": 16,
          "ops": eye(21, [(24, 27), (24, 27)]) + eye(19, [(54, 59), (54, 59)])
                 + [(19, 22, 26, "ink"), (18, 26, 30, "ink")]
                 + [(17, 50, 56, "ink"), (18, 60, 61, "ink")]},
    # The small form's eyes are in the picture's own proportion: the white is three sub-cells by
    # one, with the rim round it. Drawn four by two, as the vote would have them, they were two
    # white blocks in a face of 30 columns, and the owner called them horrifying (Q31).
    "s": {"cols": 30, "lines": 2,
          "ops": eye(14, [(16, 18)]) + eye(13, [(37, 39)])
                 + [(13, 19, 19, "ink"), (12, 19, 21, "ink")]                             # the left brow rises to the right
                 + [(12, 36, 36, "ink"), (12, 40, 41, "ink"), (11, 34, 36, "ink")]        # the right brow falls to the right
                 + [(14, 49, 49, "hair"), (15, 49, 49, "hair")]},                         # a sliver of face between two locks: one sub-cell wide here, a stray bar
}


def load(picture, scale=2):
    """Classes of the picture at half size, with the mark removed and inner black told from the page."""
    import numpy as np
    from PIL import Image
    im = Image.open(picture).convert("RGB")
    small = im.resize((im.width // scale, im.height // scale), Image.LANCZOS)
    a = np.asarray(small).astype(np.int32)
    pal = np.array(list(PALETTE.values()), dtype=np.int32)
    cls = ((a[:, :, None, :] - pal[None, None, :, :]) ** 2).sum(3).argmin(2).astype(np.uint8)
    cls[:, : MARK // scale] = 0
    h, w = cls.shape
    page = np.zeros((h, w), dtype=bool)
    queue = deque()
    for x in range(w):
        for y in (0, h - 1):
            if cls[y, x] == 0 and not page[y, x]:
                page[y, x] = True
                queue.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if cls[y, x] == 0 and not page[y, x]:
                page[y, x] = True
                queue.append((y, x))
    while queue:
        y, x = queue.popleft()
        for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= yy < h and 0 <= xx < w and cls[yy, xx] == 0 and not page[yy, xx]:
                page[yy, xx] = True
                queue.append((yy, xx))
    cls[(cls == 0) & ~page] = NAMES.index("ink")
    return cls, scale


def grid_of(cls, scale, form):
    """The figure as a grid of classes, 2 x 2 sub-cells to a character."""
    import numpy as np
    ys, xs = np.where(cls != 0)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    part = cls[y0:y1, x0:x1]
    h, w = part.shape
    cols = form["cols"]
    rows = round(cols * 10 * h / w / 22)
    sw, sh = cols * 2, rows * 2
    weights = np.array([WEIGHT.get(n, 1.0) for n in NAMES])
    grid = [[0] * sw for _ in range(sh)]
    for j in range(sh):
        ya, yb = int(j * h / sh), max(int((j + 1) * h / sh), int(j * h / sh) + 1)
        for i in range(sw):
            xa, xb = int(i * w / sw), max(int((i + 1) * w / sw), int(i * w / sw) + 1)
            counts = np.bincount(part[ya:yb, xa:xb].ravel(), minlength=len(NAMES)).astype(float)
            if 1 - counts[0] / counts.sum() < 0.34:
                continue
            counts[0] = 0
            grid[j][i] = int((counts * weights).argmax())
    # by hand: the features of this size
    idx = {n: i for i, n in enumerate(NAMES)}
    bx0, by0 = x0 * scale, y0 * scale
    sx, sy = sw / ((x1 - x0) * scale), sh / ((y1 - y0) * scale)        # sub-cells to a picture px
    for j in range(sh):
        for i in range(sw):
            if grid[j][i] in (idx["eye"], idx["ink"], idx["line"]):
                grid[j][i] = idx["shade"]
    # the gaps in the fringe: a tip one sub-cell wide, with hair on both sides, goes back to hair
    for j in range(sh):
        for i in range(1, sw - 1):
            if grid[j][i] == idx["shade"] and grid[j][i - 1] == idx["hair"] and grid[j][i + 1] == idx["hair"]:
                grid[j][i] = idx["hair"]
    # the hair cubes: whole blocks, from their left edge to where the hair itself begins
    for name, left, top, right, bottom in CUBES:
        for j in range(sh):
            y = by0 + (j + 0.5) / sy
            if not top <= y <= bottom:
                continue
            for i in range(sw):
                x = bx0 + (i + 0.5) / sx
                if x < left:
                    continue
                # the cube ends where the hair proper begins: three sub-cells of hair in a row
                if x > right or all(i + k < sw and grid[j][i + k] == idx["hair"] for k in range(3)):
                    break
                grid[j][i] = idx[name]
    for row, first, last, name in form["ops"]:
        for i in range(first, last + 1):
            grid[row][i] = idx[name]
    feature = (idx["eye"], idx["ink"])

    def beside_a_feature(j, i):
        return any(0 <= jj < sh and 0 <= ii < sw and grid[jj][ii] in feature for jj in (j - 1, j, j + 1) for ii in range(i - 2, i + 3))

    for k, (x, top, bottom) in enumerate(LINES):
        if k % form["lines"]:
            continue
        i = int((x - bx0) * sx)
        for j in range(sh):
            a, b = by0 + j / sy, by0 + (j + 1) / sy
            if min(b, bottom) - max(a, top) >= 0.5 * (b - a) and grid[j][i] in (idx["shade"], idx["hair"]) and not beside_a_feature(j, i):
                grid[j][i] = idx["line"]
    for (ax, ay), (bx, by) in zip(STRAND, STRAND[1:]):
        steps = int(max(abs(bx - ax) * sx, abs(by - ay) * sy) * 3) + 1
        for k in range(steps + 1):
            x, y = ax + (bx - ax) * k / steps, ay + (by - ay) * k / steps
            i, j = int((x - bx0) * sx), int((y - by0) * sy)
            if 0 <= i < sw and 0 <= j < sh and grid[j][i] == 0:
                grid[j][i] = idx["hair_hi"]
    # no sub-cell of the figure stands alone: one that touches nothing by an edge is a stray
    for j in range(sh):
        for i in range(sw):
            if grid[j][i] and not any(0 <= jj < sh and 0 <= ii < sw and grid[jj][ii] for jj, ii in ((j - 1, i), (j + 1, i), (j, i - 1), (j, i + 1))):
                grid[j][i] = 0
    return grid


def layers(grid, tones=TONES):
    """{tone: rows of text}. A cell's character in a layer has the quarters that are of that tone."""
    out = {}
    for tone in sorted({t for t in tones.values() if t}):
        rows = []
        for r in range(0, len(grid), 2):
            line = ""
            for c in range(0, len(grid[0]), 2):
                bits = 0
                for bit, (dy, dx) in zip((8, 4, 2, 1), ((0, 0), (0, 1), (1, 0), (1, 1))):
                    if tones.get(NAMES[grid[r + dy][c + dx]]) == tone:
                        bits |= bit
                line += QUARTERS[bits]
            rows.append(line)
        out[tone] = rows
    return out


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: " + USAGE.replace("usage: ", ""))
    try:
        import numpy  # noqa: F401
        from PIL import Image  # noqa: F401
    except ImportError:
        sys.exit("gen-mascot.py needs Pillow and numpy: python -m pip install -r prototypes/tools/requirements-mascot.txt")
    cls, scale = load(sys.argv[1])
    for name, form in FORMS.items():
        grid = grid_of(cls, scale, form)
        if "keep" in form:
            grid = grid[: 2 * form["keep"]]
        lay = layers(grid)
        for tone in ORDER:
            with open(os.path.join(sys.argv[2], f"mascot-{name}-{tone}.txt"), "w", encoding="utf-8") as f:
                f.write("\n".join(lay[tone]) + "\n")
        inked = sum(1 for r in range(0, len(grid), 2) for c in range(0, len(grid[0]), 2)
                    if any(TONES.get(NAMES[grid[r + dy][c + dx]]) for dy in (0, 1) for dx in (0, 1)))
        print(f"mascot-{name}: {form['cols']} columns x {len(grid) // 2} rows, {inked} cells inked, {len(ORDER)} layers")
