"""Where are the darkest pixels inside her, and what are they made of (UL-37)?

usage: where-dark.py <dir with the output of mascot-seams.mjs> <part of a screenshot's file name>
needs: Pillow. Prints, for every screenshot whose name holds that text, the pixels inside her
with a grey level under 150, grouped by the layers beside them, and whether each channel is
inside the range of those layers' colours.
"""
import json, os, re, sys
from PIL import Image, ImageDraw, ImageFilter
Q = " ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█"
d, want = sys.argv[1], sys.argv[2]
runs = json.load(open(os.path.join(d, 'mascot-seams.geometry.json'), encoding='utf-8'))
lum = lambda c: (299 * c[0] + 587 * c[1] + 114 * c[2]) // 1000
for r in runs:
    if want not in r['png']: continue
    im = Image.open(os.path.join(d, r['png'])).convert('RGB'); s, cw, lh = r['dpr'], r['cw'], r['lh']
    rows = [l['text'].split('\n') for l in r['layers']]; cols = [tuple(int(v) for v in re.findall(r'\d+', l['colour'])[:3]) for l in r['layers']]; names = [l['name'] for l in r['layers']]
    H, W = len(rows[0]), len(rows[0][0])
    sub = [[None] * (2 * W) for _ in range(2 * H)]          # which layer inks each sub-cell
    for k, layer in enumerate(rows):
        for j in range(H):
            for i in range(W):
                b = Q.index(layer[j][i])
                for bit, (qy, qx) in zip((8, 4, 2, 1), ((0, 0), (0, 1), (1, 0), (1, 1))):
                    if b & bit: sub[2 * j + qy][2 * i + qx] = k
    M = 4; mask = Image.new('L', (im.width + 2 * M, im.height + 2 * M), 0); dr = ImageDraw.Draw(mask)
    for y in range(2 * H):
        for x in range(2 * W):
            if sub[y][x] is not None: dr.rectangle([M + round(x / 2 * cw * s), M + round(y / 2 * lh * s), M + round((x + 1) / 2 * cw * s) - 1, M + round((y + 1) / 2 * lh * s) - 1], fill=255)
    mask = mask.filter(ImageFilter.MinFilter(5)).crop((M, M, M + im.width, M + im.height))
    px, mk = im.load(), mask.load(); dark = []
    for y in range(im.height):
        for x in range(im.width):
            if mk[x, y] and lum(px[x, y]) < 150: dark.append((lum(px[x, y]), x, y))
    dark.sort(); print(r['png'], '| pixels inside with a grey level under 150:', len(dark))
    kinds = {}
    for g, x, y in dark:
        sx, sy = x / s / (cw / 2), y / s / (lh / 2); near = set()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                yy, xx = int(sy) + dy, int(sx) + dx
                if 0 <= yy < 2 * H and 0 <= xx < 2 * W: near.add(sub[yy][xx])
        local = [cols[k] for k in near if k is not None]
        inhull = all(min(c[ch] for c in local) - 12 <= px[x, y][ch] <= max(c[ch] for c in local) + 12 for ch in range(3)) if local else False
        key = ('+'.join(sorted(names[k] if k is not None else 'PAGE' for k in near)), 'inside the range of those colours, channel by channel' if inhull else 'OUTSIDE it')
        kinds.setdefault(key, []).append((g, px[x, y], round(sx % 1, 2)))
    for (who, verdict), v in sorted(kinds.items(), key=lambda kv: -len(kv[1])):
        print(f'   {len(v):6d} px beside {who}: {verdict}; darkest {min(v)[0]}, e.g. rgb{min(v)[1]} at {min(v)[2]} of a sub-cell from its left edge')
