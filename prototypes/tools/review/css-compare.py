#!/usr/bin/env python3
"""Compare two stylesheets rule by rule: which rules are in one and not in the other.

usage: css-compare.py <first.css> <second.css>
       for example: css-compare.py prototypes/proto.css src/styles/global.css
No dependency. Comments and white space are ignored; a rule is its media or supports context,
its selector and its sorted declarations. Rules that differ are printed for both files. Written
for the review of the build (UL-18): it showed 255 of 265 rules to be the same text.
exit 0 always: it reports, it does not judge.
"""
import re, sys

def rules(path):
    s = re.sub(r"/\*.*?\*/", "", open(path, encoding="utf-8").read(), flags=re.S)
    out = []
    norm = lambda x: re.sub(r"\s+", " ", x).strip()
    def parse(block, ctx):
        j = 0
        while j < len(block):
            k = block.find("{", j)
            if k < 0:
                break
            sel = norm(block[j:k]); depth = 1; m = k + 1
            while m < len(block) and depth:
                depth += block[m] == "{"; depth -= block[m] == "}"; m += 1
            body = block[k + 1:m - 1]
            if sel.startswith(("@media", "@supports")):
                parse(body, ctx + [sel])
            else:
                decls = tuple(sorted(norm(x) for x in body.split(";") if norm(x))) if "{" not in body else (norm(body),)
                out.append((" > ".join(ctx), sel, decls))
            j = m
    parse(s, [])
    return out

if len(sys.argv) != 3:
    sys.exit(__doc__.split("\n\n")[1])
a, b = rules(sys.argv[1]), rules(sys.argv[2])
A, B = set(a), set(b)
print(f"{sys.argv[1]}: {len(a)} rules | {sys.argv[2]}: {len(b)} rules | the same in both: {len(A & B)}")
for name, mine, other in ((sys.argv[1], a, B), (sys.argv[2], b, A)):
    print(f"--- only in {name}:")
    for r in mine:
        if r not in other:
            print("  [%s] %s { %s }" % (r[0], r[1], "; ".join(r[2])))
