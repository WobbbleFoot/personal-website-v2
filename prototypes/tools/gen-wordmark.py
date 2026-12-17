#!/usr/bin/env python3
"""Generate the WobbbleFoot wordmark as half-block ASCII from pixel maps.

usage: gen-wordmark.py <out-dir>

One character cell holds two pixels, stacked: upper half and lower half.
  both set -> █   upper only -> ▀   lower only -> ▄   neither -> space
So a pixel is 1ch wide and half a line tall: 10 x 11 px at the spec's 10 x 22 px cell.

Writes:
  wordmark-wide.txt     73 columns x 6 rows   bold face, one line
  wordmark-wide-hop.txt same size, with the three b's raised one pixel (idle wobble frames)
  wordmark-narrow.txt   32 columns x 9 rows   light face, "Wobbble" over "Foot"
  wordmark-narrow-hop.txt
  404.txt               20 columns x 5 rows   bold face digits, no headroom
  favicon.svg           the bold W, 8 x 10 square pixels of 3 units on a 32 x 32 dark tile
Row 0 of every form is headroom so a letter can hop one pixel up without changing the box.
"""
import os
import sys

BOLD = {  # 10 px tall; lowercase x-height is the lower 6 px
    "W": ["##.##.##"] * 8 + ["########", ".##..##."],
    "o": ["......"] * 4 + [".####.", "##..##", "##..##", "##..##", "##..##", ".####."],
    "b": ["##....", "##....", "##....", "##....", "#####.", "##..##", "##..##", "##..##", "##..##", "#####."],
    "l": ["##"] * 10,
    "e": ["......"] * 4 + [".####.", "##..##", "######", "##....", "##..##", ".####."],
    "F": ["######", "##....", "##....", "##....", "#####.", "##....", "##....", "##....", "##....", "##...."],
    "t": [".....", ".....", ".##..", ".##..", "#####", ".##..", ".##..", ".##..", ".##..", "..###"],
    "4": ["##..##"] * 5 + ["######"] + ["....##"] * 4,
    "0": [".####."] + ["##..##"] * 8 + [".####."],
}
LIGHT = {  # 7 px tall; lowercase x-height is the lower 5 px
    "W": ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
    "o": ["....", "....", ".##.", "#..#", "#..#", "#..#", ".##."],
    "b": ["#...", "#...", "###.", "#..#", "#..#", "#..#", "###."],
    "l": ["#"] * 7,
    "e": ["....", "....", ".##.", "#..#", "####", "#...", ".###"],
    "F": ["####", "#...", "#...", "###.", "#...", "#...", "#..."],
    "t": ["...", ".#.", "###", ".#.", ".#.", ".#.", ".##"],
}


def pixels(word, face, height, headroom, hop=()):
    """Return rows of pixels for one line of text. hop lists letter indexes raised by one pixel."""
    rows = [""] * (height + headroom)
    for i, ch in enumerate(word):
        g = face[ch]
        w = len(g[0])
        col = ["." * w] * headroom + g
        if i in hop:
            col = col[1:] + ["." * w]
        gap = "." if i < len(word) - 1 else ""
        rows = [r + c + gap for r, c in zip(rows, col)]
    return rows


def halfblocks(rows):
    if len(rows) % 2:
        rows = rows + ["." * len(rows[0])]
    out = []
    for y in range(0, len(rows), 2):
        line = ""
        for top, bottom in zip(rows[y], rows[y + 1]):
            t, b = top == "#", bottom == "#"
            line += "█" if t and b else "▀" if t else "▄" if b else " "
        out.append(line)
    return out


def wide(hop=()):
    return halfblocks(pixels("WobbbleFoot", BOLD, 10, 2, hop))


def narrow(hop=()):
    top = halfblocks(pixels("Wobbble", LIGHT, 7, 1, hop))
    bottom = halfblocks(pixels("Foot", LIGHT, 7, 1))
    width = len(top[0])
    return top + [" " * width] + [b.ljust(width) for b in bottom]


def favicon():
    rects = "".join(
        f'<rect x="{4 + 3 * x}" y="{1 + 3 * y}" width="3" height="3"/>'
        for y, row in enumerate(BOLD["W"]) for x, px in enumerate(row) if px == "#"
    )
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">'
            f'<rect width="32" height="32" fill="#0e0e0d"/><g fill="#e9e7e0">{rects}</g></svg>\n')


if __name__ == "__main__":
    out = sys.argv[1]
    with open(os.path.join(out, "favicon.svg"), "w", encoding="utf-8") as f:
        f.write(favicon())
    forms = {
        "wordmark-wide.txt": wide(),
        "wordmark-wide-hop.txt": wide(hop=(2, 3, 4)),
        "wordmark-narrow.txt": narrow(),
        "wordmark-narrow-hop.txt": narrow(hop=(2, 3, 4)),
        "404.txt": halfblocks(pixels("404", BOLD, 10, 0)),
    }
    for name, lines in forms.items():
        with open(os.path.join(out, name), "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        print(f"{name}: {len(lines[0])} columns x {len(lines)} rows")
        for line in lines:
            print("|" + line + "|")
