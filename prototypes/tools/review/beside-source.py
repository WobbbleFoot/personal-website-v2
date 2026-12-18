#!/usr/bin/env python3
"""Lay each size of the character beside the picture she was drawn from, for a look by eye.

usage: beside-source.py <picture> <dir with mascot.figure.{360,1440,1920}.png> <out dir>
needs: Pillow
The picture is the owner's and is not in the repo; neither may its path or these sheets be:
they contain the picture. Write them outside the repo. The figure screenshots are the ones
mascot-shots.mjs writes (docs/design/screenshots/mascot/).
"""
import os, sys
if len(sys.argv) != 4:
    sys.exit(__doc__.split("\n\n")[1])
from PIL import Image
src = Image.open(sys.argv[1]).convert("RGB")
BOX = (1580, 60, 3772, 2160)                      # the figure's box in the picture, as gen-mascot.py finds it
for width, rows, full_rows, name in ((1920, 31, 31, "l"), (1440, 16, 19, "m"), (360, 13, 13, "s")):
    art = Image.open(os.path.join(sys.argv[2], f"mascot.figure.{width}.png")).convert("RGB")
    aw, ah = art.size
    crop = src.crop((BOX[0], BOX[1], BOX[2], BOX[1] + int((BOX[3] - BOX[1]) * rows / full_rows))).resize((aw, ah), Image.LANCZOS)
    sheet = Image.new("RGB", (aw * 2 + 40, ah + 40), (14, 14, 13)); sheet.paste(crop, (10, 20)); sheet.paste(art, (aw + 30, 20))
    out = os.path.join(sys.argv[3], f"beside.{name}.png"); sheet.save(out); print(out, sheet.size)
