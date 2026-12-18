#!/usr/bin/env python3
"""Count the ink inside the pointer's radius in the screenshots of pointer-test.mjs (UL-23).

usage: pointer-ink.py <dir with pointer-test.*.png and pointer-test.geometry.json>

For each screenshot and each of the five blocks it prints the share of pixels, inside a circle of
radius 70px round the pointer, that are nearer the text colour than the page colour. The same
circle is used for every block, so the shares compare. Spec 6.5 holds when, at every ratio, the
quarter blocks as first built (UL-23) leave less ink than rest, and the subtler effect (UL-30)
leaves less than rest and more than the effect as first built.
Exits 1 if not, 2 on wrong usage or a missing Pillow (pip install -r prototypes/tools/requirements.txt).
"""
import json
import os
import sys

try:
    from PIL import Image
except ImportError:
    print("pointer-ink.py needs Pillow: pip install -r prototypes/tools/requirements.txt", file=sys.stderr)
    sys.exit(2)

if len(sys.argv) != 2 or not os.path.isfile(os.path.join(sys.argv[1], "pointer-test.geometry.json")):
    print("usage: pointer-ink.py <dir with pointer-test.*.png and pointer-test.geometry.json>", file=sys.stderr)
    sys.exit(2)

BG, FG = (14, 14, 13), (233, 231, 224)
CX, CY, R = 36.5 * 10, 3.5 * 22, 70  # the pointer of pointer-test.html, in CSS px from the block's corner
bad = 0
with open(os.path.join(sys.argv[1], "pointer-test.geometry.json"), encoding="utf-8") as f:
    geometry = json.load(f)
for name, g in geometry.items():
    px = Image.open(os.path.join(sys.argv[1], name + ".png")).convert("RGB").load()
    dpr, shares = g["dpr"], {}
    for b in g["blocks"]:
        cx, cy, r = (b["x"] + CX) * dpr, (b["y"] + CY) * dpr, R * dpr
        ink = total = 0
        for y in range(int(cy - r), int(cy + r) + 1):
            for x in range(int(cx - r), int(cx + r) + 1):
                if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r:
                    p = px[x, y]
                    total += 1
                    ink += sum(abs(a - c) for a, c in zip(p, FG)) < sum(abs(a - c) for a, c in zip(p, BG))
        shares[b["draw"]] = 100 * ink / total
    ok = shares["quarters"] < shares["subtle"] < shares["rest"]
    bad += not ok
    print(f"{name}: " + "; ".join(f"{k} {v:.1f}%" for k, v in shares.items()) + ("" if ok else "   FAIL expected quarters < subtle < rest"))
print("FAIL" if bad else "PASS  at every ratio the subtler effect leaves less ink than rest and more than the effect as first built")
sys.exit(1 if bad else 0)
