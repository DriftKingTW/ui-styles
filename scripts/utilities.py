"""Writes styles/<style>/utilities.css from the @utility blocks of styles/<style>/tailwind.css.

Plain classes for apps without Tailwind 4: a nested `&…` rule becomes `.name…`, a nested at-rule
wraps the class. Run after changing a utility: python3 scripts/utilities.py <style>
"""
import re
import sys
from pathlib import Path

style = sys.argv[1] if len(sys.argv) > 1 else "glass"
root = Path(__file__).resolve().parent.parent
src = (root / "styles" / style / "tailwind.css").read_text()

out = [
    f"/* {style.capitalize()} style utilities as plain classes, for apps without Tailwind 4 (Tailwind 3, Sass,\n"
    "   plain CSS). Import tokens.css and base.css first. Generated from the @utility blocks of\n"
    "   tailwind.css by scripts/utilities.py; a test keeps the two equal. Don't edit by hand. */\n"
]
for m in re.finditer(r"((?:/\*(?:(?!\*/).)*\*/\n)?)@utility ([a-z0-9-]+) \{\n(.*?)\n\}\n", src, re.S):
    comment, name, body = m.groups()
    top, nested, cur = [], [], None
    for line in body.split("\n"):
        t = line.strip()
        if not t:
            continue
        if t.endswith("{"):
            cur = [t[:-1].strip(), []]
            continue
        if t == "}" and cur:
            nested.append(cur)
            cur = None
            continue
        (cur[1] if cur else top).append(t)
    block = [f"\n{comment}"]
    if top:
        block.append(f".{name} {{\n" + "".join(f"  {d}\n" for d in top) + "}\n")
    for head, decls in nested:
        if head.startswith("&"):
            block.append(f".{name}{head[1:]} {{\n" + "".join(f"  {d}\n" for d in decls) + "}\n")
        else:
            block.append(f"{head} {{\n  .{name} {{\n" + "".join(f"    {d}\n" for d in decls) + "  }\n}\n")
    out.append("".join(block))
(root / "styles" / style / "utilities.css").write_text("".join(out))
