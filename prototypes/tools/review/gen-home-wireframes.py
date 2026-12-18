#!/usr/bin/env python3
"""Compose the home page wireframes of spec 7.1, with the character's band, as text.

usage: gen-home-wireframes.py <columns: 146, 80 or 34> [<art dir>]      (run from the repo root)
No dependency. The art dir defaults to prototypes/art; after the prototype freeze ended (P13)
src/art is the authority, so pass that. Prints the wireframe; the row count goes to stderr.
The figure is drawn as the outline of her nine layers together: one quarter-block character a
cell. Paste the output into the fenced block of spec 7.1 for that width.
"""
import sys
ART = sys.argv[2].rstrip('/') + '/' if len(sys.argv) > 2 else 'prototypes/art/'
Q = " ▗▖▄▝▐▞▟▘▚▌▙▀▜▛█"
TONES = ['shade', 'deep', 'suit', 'mouth', 'hair', 'pale', 'yellow', 'blue', 'line']
def art(name): return open(ART + name, encoding='utf-8').read().rstrip('\n').split('\n')
def figure(form):
    layers = [art(f'mascot-{form}-{t}.txt') for t in TONES]
    rows = []
    for r in range(len(layers[0])):
        line = ''
        for c in range(len(layers[0][0])):
            bits = 0
            for l in layers: bits |= Q.index(l[r][c])
            line += Q[bits]
        rows.append(line)
    return rows
def nav(W, two=False):
    links = ' about  projects  blog  contact '
    if two:
        return ['┌' + '─' * (W - 2) + '┐', '│ WobbbleFoot'.ljust(W - 1) + '│', '├' + '─' * (W - 2) + '┤', ('│' + links).ljust(W - 1) + '│', '└' + '─' * (W - 2) + '┘']
    return ['┌' + '─' * (W - 2) + '┐', '│' + ' WobbbleFoot'.ljust(W - 2 - len(links)) + links + '│', '└' + '─' * (W - 2) + '┘']
def rule(title, w): return ('── ' + title + ' ').ljust(w, '─')
def box(title, lines, w): return [('┌─ ' + title + ' ').ljust(w - 1, '─') + '┐'] + ['│ ' + l.ljust(w - 4) + ' │' for l in lines] + ['└' + '─' * (w - 2) + '┘']
def btn(label): return ['┌' + '─' * (len(label) + 2) + '┐', '│ ' + label + ' │', '└' + '─' * (len(label) + 2) + '┘']
def over(row, at, text):
    row = row.ljust(at + len(text)); assert row[at:at + len(text)].strip() == '', ('text over the figure', row, text)
    return row[:at] + text + row[at + len(text):]
Q4 = ['I chose to program', 'not because it was easy,', 'but because I thought', 'it was easy.', '', '— Me']
Q2 = ['I chose to program not because it was easy,', 'but because I thought it was easy.', '', '— Me']
def band(W):
    if W == 146:                      # the quote in the left column, 14 rows down; she in the right column
        fig = [' ' * 74 + r for r in figure('l')]
        for k, q in enumerate(Q2): fig[14 + k] = over(fig[14 + k], 0, ('│ ' + q).rstrip())
        return fig + ['─' * W]
    if W >= 73:                       # the quote at the left, five rows down; she at the right
        fig = [' ' * (W - 44) + r for r in figure('m')]
        for k, q in enumerate(Q4): fig[5 + k] = over(fig[5 + k], 0, ('│ ' + q).rstrip())
        return fig + ['─' * W]
    return figure('m' if W >= 50 else 's') + ['─' * W, ''] + [('│ ' + q).rstrip() for q in Q4]
CREDIT = 'Drawing after a picture by the artist who signs "vb.o".'
def wrap(s, w):
    out, line = [], ''
    for word in s.split(' '):
        if line and len(line) + 1 + len(word) > w: out.append(line); line = word
        else: line = (line + ' ' + word).strip()
    return out + [line]
def page(W):
    if W == 146:
        C = 72
        two = lambda l, r: (l.ljust(C + 2) + r).rstrip()
        def cols(a, b):
            n = max(len(a), len(b)); a += [''] * (n - len(a)); b += [''] * (n - len(b)); return [two(x, y) for x, y in zip(a, b)]
        rows = ['', ''] + nav(W) + [''] + art('wordmark-xl.txt') + ['', 'Personal site, set on a grid.█', ''] + band(W) + ['', '']
        rows += cols([rule('About', C), '', 'Hello. This is where my projects and notes will live. More soon.', ''] + btn('More about me'),
                     [rule('Projects', C), ''] + box('Project one', ['One line on what it is and why it exists.'], C) + [''] + box('Project two', ['One line on what it is and why it exists.'], C))
        rows += ['', ''] + cols([rule('Writing', C), '', '2026-12-16  Notes on a character grid'], [rule('Contact', C), '', 'Ways to reach me are coming soon.'])
    else:
        narrow = W < 50
        rows = ['', ''] + nav(W, two=narrow) + ['']
        rows += ([''] + art('wordmark-narrow.txt') if narrow else art('wordmark-wide.txt')) + ['', 'Personal site, set on a grid.█', '']
        rows += band(W)
        rows += ['', '', rule('About', W), ''] + wrap('Hello. This is where my projects and notes will live. More soon.', W) + [''] + btn('More about me')
        rows += ['', '', rule('Projects', W), ''] + box('Project one', wrap('One line on what it is and why it exists.', W - 4), W) + [''] + box('Project two', wrap('One line on what it is and why it exists.', W - 4), W)
        t = wrap('Notes on a character grid', W - 12)
        rows += ['', '', rule('Writing', W), '', '2026-12-16  ' + t[0]] + [' ' * 12 + x for x in t[1:]]
        rows += ['', '', rule('Contact', W), ''] + wrap('Ways to reach me are coming soon.', W)
    rows += ['', '─' * W, '© 2026 WobbbleFoot'] + wrap(CREDIT, min(W, 72)) + ['']
    for r in rows: assert len(r) <= W, (len(r), r)
    return [r.rstrip() for r in rows]
if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in ('146', '80', '34'): sys.exit(__doc__.split('\n\n')[1])
    W = int(sys.argv[1]); rows = page(W); print('\n'.join(rows)); print(len(rows), 'rows', file=sys.stderr)
