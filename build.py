#!/usr/bin/env python3
"""Assembles src/index.html from src/index.template.html and the partials in src/components/."""
import re, pathlib
base = pathlib.Path(__file__).parent / "src"
t = (base / "index.template.html").read_text()
while "@include" in t:
    t = re.sub(r"<!-- @include (.+?) -->", lambda m: (base / m.group(1)).read_text().rstrip("\n"), t)
(base / "index.html").write_text(t)
print("wrote src/index.html")

# single-file bundle
html = (base / "index.html").read_text()
html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">\n', lambda m: "<style>\n" + (base / m.group(1)).read_text() + "</style>\n", html)
html = re.sub(r'<script src="(js/[^"]+)"></script>\n', lambda m: "<script>\n" + (base / m.group(1)).read_text() + "</script>\n", html)
(base.parent / "dist" / "symposium-2027.html").write_text(html)
print("wrote dist/symposium-2027.html")
