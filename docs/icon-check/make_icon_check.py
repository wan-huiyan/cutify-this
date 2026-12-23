#!/usr/bin/env python3
"""Rebuild icon-check.svg and output.txt from pale.svg, fixed.svg and the real checker.

    python3 docs/icon-check/make_icon_check.py

Standard library only. The tab colours come from check-favicon.py itself, the
icons drawn are the files it checked, and every line in the terminal boxes is
taken from its output. Fails if the pale icon passes or the fixed one does not.
"""
import importlib.util
import re
import subprocess
import sys
import textwrap
from pathlib import Path
from xml.sax.saxutils import escape

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
CHECKER = ROOT / "plugins/cutify-that-tab/skills/cutify-that-tab/scripts/check-favicon.py"
WIDTH = 830  # about the width of a README column, so the 16px icons show at tab size


def checker_module():
    spec = importlib.util.spec_from_file_location("check_favicon", CHECKER)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def run(name, want_code):
    done = subprocess.run([sys.executable, str(CHECKER), str(HERE / name)], capture_output=True, text=True)
    if done.returncode != want_code:
        sys.exit("%s: expected exit %d, got %d\n%s%s" % (name, want_code, done.returncode, done.stdout, done.stderr))
    return done.stdout


def icon(name, x, y, size):
    """The checked file's own shapes, placed at (x, y) and drawn size x size."""
    body = re.search(r"<svg[^>]*>(.*)</svg>", (HERE / name).read_text(), re.S).group(1)
    body = re.sub(r"\s*<!--.*?-->", "", body, flags=re.S).strip()
    return ('<svg x="%d" y="%d" width="%d" height="%d" viewBox="0 0 16 16" '
            'shape-rendering="crispEdges">%s</svg>' % (x, y, size, size, body))


def text(x, y, content, size=13, fill="#1f2328", family="system-ui, sans-serif", extra=""):
    return '<text x="%d" y="%d" font-size="%d" fill="%s" font-family="%s"%s>%s</text>' % (
        x, y, size, fill, family, extra, escape(content))


def tab_strip(name, y, inactive, active):
    """A light browser tab bar: two background tabs around the selected one, icons at 16px."""
    parts = ['<rect x="0" y="%d" width="%d" height="40" rx="8" fill="%s"/>' % (y, 560, inactive)]
    parts.append('<path d="M192 %d v-24 q0 -8 8 -8 h168 q8 0 8 8 v24 z" fill="%s"/>' % (y + 40, active))
    for x, title in ((16, "My side project"), (204, "My side project"), (392, "Docs")):
        parts.append(icon(name, x, y + 16, 16))
        parts.append(text(x + 24, y + 29, title, 12))
    parts.append('<rect x="640" y="%d" width="96" height="96" rx="8" fill="%s"/>' % (y - 28, inactive))
    parts.append(icon(name, 640, y - 28, 96))
    parts.append(text(744, y + 25, "6x", 12, "#656d76"))
    return parts


def terminal(name, output, y):
    """The command, the contrast lines and the summary, wrapped to fit."""
    plain, red, green = "#c9d1d9", "#ff7b72", "#7ee787"
    lines = [("$ check-favicon.py %s" % name, plain)]
    for line in output.splitlines():
        line = line.strip()
        if line.startswith("SUMMARY") or "contrast-light" in line:
            colour = red if line.startswith("FAIL") or "exit 1" in line else green
            lines += [(part, colour) for part in
                      textwrap.wrap(re.sub(r"\s+", " ", line), 100, subsequent_indent="    ")]
    height = 20 + 19 * len(lines)
    parts = ['<rect x="0" y="%d" width="%d" height="%d" rx="8" fill="#0d1117"/>' % (y, WIDTH, height)]
    for i, (line, colour) in enumerate(lines):
        parts.append(text(16, y + 25 + 19 * i, line, 13, colour, "ui-monospace, Menlo, Consolas, monospace",
                          ' xml:space="preserve"'))
    return parts, y + height


def main():
    checker = checker_module()
    active, inactive = (dict(checker.TABS_LIGHT)[k] for k in ("light active", "light inactive"))
    pale, fixed = run("pale.svg", 1), run("fixed.svg", 0)
    (HERE / "output.txt").write_text(
        "$ check-favicon.py pale.svg\n%s\n$ check-favicon.py fixed.svg\n%s" % (pale, fixed))

    parts = []
    y = 0
    for heading, name, output in (("Before: a pale icon fades into the grey tab", "pale.svg", pale),
                                  ("After: same ghost, stronger colour", "fixed.svg", fixed)):
        parts.append(text(0, y + 20, heading, 17, "#8b949e", extra=' font-weight="bold"'))
        parts += tab_strip(name, y + 60, inactive, active)
        box, y = terminal(name, output, y + 140)
        parts += box
        y += 28
    height = y - 28
    (HERE / "icon-check.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">\n%s\n</svg>\n'
        % (WIDTH, height, WIDTH, height, "\n".join(parts)))
    print("wrote icon-check.svg (%dx%d) and output.txt" % (WIDTH, height))


if __name__ == "__main__":
    main()
