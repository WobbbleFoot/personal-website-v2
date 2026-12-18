#!/usr/bin/env python3
"""Generate the double-size wordmark for the wide-screen prototypes (UL-26, direction C).

usage: gen-wordmark-xl.py <out-dir>

It reads the bold pixel map of gen-wordmark.py and draws each pixel as two full blocks on one
row: 2ch wide and one line tall, 20 x 22 px at the spec's cell. No half blocks are used, so every
edge is a cell edge. One row of headroom lets a letter hop one pixel up without changing the box.

Writes wordmark-xl.txt and wordmark-xl-hop.txt, 142 columns x 11 rows (146 before UL-32 moved the
o under the F's arm). It uses the letters and the kerning of gen-wordmark.py as they are.
"""
import importlib.util
import os
import sys

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("gen_wordmark", os.path.join(here, "gen-wordmark.py"))
gw = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gw)


def xl(hop=()):
    rows = gw.pixels("WobbbleFoot", gw.BOLD, 10, 1, hop, gw.KERN_BOLD)
    return ["".join("██" if px == "#" else "  " for px in row) for row in rows]


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: gen-wordmark-xl.py <out-dir>")
    for name, lines in {"wordmark-xl.txt": xl(), "wordmark-xl-hop.txt": xl(hop=(2, 3, 4))}.items():
        with open(os.path.join(sys.argv[1], name), "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        print(f"{name}: {len(lines[0])} columns x {len(lines)} rows")
