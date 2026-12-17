#!/usr/bin/env python3
"""WCAG 2.x contrast ratios for the palette in docs/design/spec.md section 3 (one dark theme).
usage: contrast.py            prints every pair the spec quotes
"""

def lum(hexv):
    hexv = hexv.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(hexv[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * out[0] + 0.7152 * out[1] + 0.0722 * out[2]


def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


BG = "#0e0e0d"
PALETTE = {
    "--fg": "#e9e7e0",
    "--dim": "#a09e96",
    "--faint": "#6e6c66",
    "--accent (coral)": "#ff7f6e",
}

if __name__ == "__main__":
    print(f"on --bg {BG}")
    for name, colour in PALETTE.items():
        print(f"  {name:18s} {colour}  {ratio(colour, BG):5.2f}:1")
    print(f"  --accent against --fg text  {ratio(PALETTE['--accent (coral)'], PALETTE['--fg']):5.2f}:1")
    print(f"  --accent against --dim      {ratio(PALETTE['--accent (coral)'], PALETTE['--dim']):5.2f}:1")
