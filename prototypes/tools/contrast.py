#!/usr/bin/env python3
"""WCAG 2.x contrast ratios for the palette in docs/design/spec.md section 3.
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


THEMES = {
    "dark": {"bg": "#0e0e0d", "fg": "#e9e7e0", "dim": "#a09e96", "faint": "#6e6c66"},
    "light": {"bg": "#f4f3ee", "fg": "#151513", "dim": "#5b5a54", "faint": "#8a8880"},
}
ACCENTS = {
    "amber": {"dark": "#f2a93b", "light": "#8f5200"},
    "cobalt": {"dark": "#7ea6ff", "light": "#1d4fd0"},
    "coral": {"dark": "#ff7f6e", "light": "#b8321f"},
}

if __name__ == "__main__":
    for name, t in THEMES.items():
        print(f"{name}: bg {t['bg']}")
        for k in ("fg", "dim", "faint"):
            print(f"  {k:6s} {t[k]}  on bg {ratio(t[k], t['bg']):5.2f}:1")
        for an, a in ACCENTS.items():
            c = a[name]
            print(f"  {an:6s} {c}  on bg {ratio(c, t['bg']):5.2f}:1   bg text on accent block {ratio(t['bg'], c):5.2f}:1   "
                  f"against fg {ratio(c, t['fg']):5.2f}:1")
