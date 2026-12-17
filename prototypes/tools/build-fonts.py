#!/usr/bin/env python3
"""Build the subset woff2 files in prototypes/fonts/ from the upstream variable fonts.

usage: build-fonts.py <source-dir> <out-dir>

Needs fonttools and brotli (pip install fonttools brotli).

Sources, all SIL OFL 1.1. Download into <source-dir> under these names:
  Inconsolata-VF.ttf        v3.001  https://github.com/google/fonts/tree/main/ofl/inconsolata
  JetBrainsMono-VF.ttf      v2.304  https://github.com/JetBrains/JetBrainsMono/releases/tag/v2.304  (fonts/variable)
  JetBrainsMono-Italic-VF.ttf       same archive
  IntelOneMono-VF.ttf       v1.006  https://github.com/google/fonts/tree/main/ofl/intelonemono
  IntelOneMono-Italic.ttf           same directory

What it does to each font:
  1. pins or narrows the variation axes (weight 400 to 700 is kept as an axis),
  2. keeps only the characters in UNICODES,
  3. drops hinting and OpenType layout features (the site turns ligatures off anyway),
  4. writes woff2.

Inconsolata gets two extra steps so that one character is exactly 8px wide at 17.5px:
  - the em is rescaled from 1000 to 1120 units,
  - width is pinned at 89.2857 (between SemiCondensed 87.5 and Normal 100), which gives an advance
    of 512/1120 em. 512/1120 * 17.5px = 8px.

Intel One Mono's licence reserves the name "Intel" for the unmodified font, so its subset is
renamed "One Mono WF".
"""
import io
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.varLib import instancer


def ranges(*pairs):
    out = []
    for a, b in pairs:
        out += list(range(a, b + 1))
    return out


UNICODES = sorted(set(
    ranges(
        (0x0020, 0x007E),  # Basic Latin
        (0x00A0, 0x00FF),  # Latin-1 Supplement
        (0x2010, 0x2015),  # hyphens and dashes
        (0x2018, 0x201F),  # quotation marks
        (0x2020, 0x2022),  # dagger, double dagger, bullet
        (0x2026, 0x2026),  # ellipsis
        (0x2030, 0x2030),  # per mille
        (0x2032, 0x2033),  # prime, double prime
        (0x2039, 0x203A),  # single angle quotes
        (0x20AC, 0x20AC),  # euro
        (0x2122, 0x2122),  # trade mark
        (0x2190, 0x2199),  # arrows
        (0x2212, 0x2212),  # minus
        (0x2260, 0x2260),  # not equal
        (0x2264, 0x2265),  # less/greater or equal
        (0x2500, 0x257F),  # Box Drawing
        (0x2580, 0x259F),  # Block Elements
        (0x25A0, 0x25A1),  # squares
        (0x25AA, 0x25AB),  # small squares
        (0x25B2, 0x25B2), (0x25B6, 0x25B6), (0x25BC, 0x25BC), (0x25C0, 0x25C0),  # triangles
        (0x25C6, 0x25C7),  # diamonds
        (0x25CB, 0x25CB), (0x25CF, 0x25CF),  # circles
        (0x2713, 0x2713), (0x2717, 0x2717),  # check, cross
    )
))

JOBS = [
    # out name, source, axis limits, new upem, rename
    ("inconsolata-wf.woff2", "Inconsolata-VF.ttf", {"wdth": 89.2857, "wght": (400, 700)}, 1120, None),
    ("jetbrains-mono-wf.woff2", "JetBrainsMono-VF.ttf", {"wght": (400, 700)}, None, None),
    ("jetbrains-mono-italic-wf.woff2", "JetBrainsMono-Italic-VF.ttf", {"wght": (400, 700)}, None, None),
    ("one-mono-wf.woff2", "IntelOneMono-VF.ttf", {"wght": (400, 700)}, None, "One Mono WF"),
    ("one-mono-italic-wf.woff2", "IntelOneMono-Italic.ttf", {"wght": (400, 700)}, None, "One Mono WF"),
]


def rename(font, family):
    for rec in font["name"].names:
        if rec.nameID in (1, 4, 16):
            rec.string = family
        elif rec.nameID == 6:
            rec.string = family.replace(" ", "")
        elif rec.nameID == 3:
            rec.string = family + " (subset)"


def build(src_dir, out_dir, out_name, src_name, limits, upem, new_family):
    font = TTFont(os.path.join(src_dir, src_name))
    if upem:
        scale_upem(font, upem)
    font = instancer.instantiateVariableFont(font, limits)
    if new_family:
        rename(font, new_family)
    # Round-trip through bytes so the subsetter sees fully compiled tables.
    buf = io.BytesIO()
    font.save(buf)
    buf.seek(0)
    font = TTFont(buf)

    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = []
    opts.hinting = False
    opts.notdef_outline = True
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17]
    opts.drop_tables += ["DSIG", "STAT"] if "fvar" not in font else ["DSIG"]
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=UNICODES)
    sub.subset(font)

    path = os.path.join(out_dir, out_name)
    font.flavor = "woff2"
    font.save(path)

    check = TTFont(path)
    cmap = check.getBestCmap()
    upm = check["head"].unitsPerEm
    adv = check["hmtx"][cmap[ord("0")]][0]
    box = sum(1 for c in range(0x2500, 0x2580) if c in cmap)
    blk = sum(1 for c in range(0x2580, 0x25A0) if c in cmap)
    missing = [f"U+{c:04X}" for c in UNICODES if c not in cmap]
    axes = [(a.axisTag, a.minValue, a.maxValue) for a in check["fvar"].axes] if "fvar" in check else []
    hh = check["hhea"]
    print(f"{out_name}: {os.path.getsize(path)} bytes, {len(cmap)} characters, advance {adv}/{upm}, "
          f"hhea {hh.ascent}/{hh.descent}/{hh.lineGap}, box {box}/128, block {blk}/32, axes {axes}")
    if missing:
        print("  not in this font:", " ".join(missing))


if __name__ == "__main__":
    src_dir, out_dir = sys.argv[1], sys.argv[2]
    for job in JOBS:
        build(src_dir, out_dir, *job)
