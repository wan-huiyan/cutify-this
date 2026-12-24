#!/usr/bin/env python3
"""The small film in the README's pop-that-readme section: writes docs/readme/pop-film.svg, an animated SVG that plays in an <img>.

    uv run --with fonttools --with brotli python docs/readme/scenes/pop_film.py

Copy this file and the fonts/ folder beside it to make your own: set OUT, then change CAPTIONS and the drawings. Every time below is in seconds of one loop, and
at() turns seconds into keyframes, so moving a shot is one number. It refuses to write a film whose captions leave too fast
to read. The characters come from adopt-that-buddy; the font is Outfit (OFL), cut down to the letters used."""
import base64, html, io, pathlib, re, subprocess, sys
from fontTools import subset, ttLib
ROOT = pathlib.Path(__file__).resolve().parents[min(3, len(pathlib.Path(__file__).resolve().parents) - 1)]
OUT = ROOT / 'docs/readme/pop-film.svg'
BUDDY = ROOT / 'plugins/adopt-that-buddy/skills/adopt-that-buddy/scripts/still.mjs'
FONTS = pathlib.Path(__file__).with_name('fonts')
T, STILL = 40.0, 38.0                       # length of the loop; the second shown to people who asked for less motion
INK, SOFT, PAGE, PINK, GOLD, GREEN, GREY = '#2b201b', '#6d5d55', '#fffdf9', '#f7a8c4', '#f8c95f', '#4f9d78', '#ddd3ca'
CAPTIONS = [(0.2, 4.9, 'A visitor gives your page one look.'), (4.9, 9.5, 'It’s a wall of text, so they leave.'), (9.5, 14.1, 'You ask Claude for a glow-up.'),
            (14.1, 23.1, 'It works out what visitors need to see and picks one opening.'), (23.1, 28.0, 'The picture goes first, with one promise under it.'),
            (28.0, 32.6, 'The long parts fold away.'), (32.6, 39.4, 'Then it checks the page, before anyone visits.')]
css, words = [], []


def at(kind, *points, ease='cubic-bezier(.23,1,.32,1)'):
    """A class that animates one property through (second, value) points and holds in between."""
    f = {'opacity': 'opacity:{}', 'move': 'transform:translate({})', 'scale': 'transform:scale({})', 'turn': 'transform:rotate({})'}[kind].format
    pts = sorted(p for p in points if p[0] <= T); n = f'a{len(css)}'
    if pts[0][0] > 0: pts.insert(0, (0, pts[0][1]))
    if pts[-1][0] < T: pts.append((T, pts[-1][1]))
    css.append(f'@keyframes {n}{{' + ''.join(f'{100 * t / T:.3f}%{{{f(v)};animation-timing-function:{ease}}}' for t, v in pts) + f'}}.{n}{{animation:{n} {T}s linear infinite}}')
    return n
def g(body, *classes, x=None, y=None):
    for c in reversed(classes): body = f'<g class="{c}">{body}</g>'
    return body if x is None else f'<g transform="translate({x} {y})">{body}</g>'
def seen(t0, t1, fade=.35):
    return at('opacity', (0, 0), (t0, 0), (t0 + fade, 1), (t1 - .25, 1), (t1, 0), ease='linear') if t0 > 0 else at('opacity', (0, 1), (t1 - .25, 1), (t1, 0), ease='linear')
def pop(t): return at('scale', (t, '.8'), (t + .5, '1'), ease='cubic-bezier(.22,1.4,.36,1)')
def text(x, y, s, size=24, weight=400, fill=INK, anchor='start'):
    words.append(s); return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}">{html.escape(s)}</text>'
def box(x, y, w, h, fill=PAGE, r=14, stroke=INK, sw=3): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def buddy(name, mood, size, extra=()):
    if not BUDDY.is_file(): sys.exit(f'no such file: {BUDDY}\nPoint BUDDY at adopt-that-buddy\'s scripts/still.mjs, or return your own drawing from buddy().')
    s = subprocess.run(['node', str(BUDDY), name, '--mood', mood, *extra], capture_output=True, text=True, check=True).stdout.strip()
    return re.sub(r'<svg [^>]*viewBox="([^"]+)"[^>]*>', lambda m: f'<svg viewBox="{m.group(1)}" x="{-size / 2}" y="{-size}" width="{size}" height="{size}" overflow="visible">', s, count=1)
def bars(rows, x, y, gap, fill=GREY): return ''.join(f'<rect x="{x}" y="{y + i * gap}" width="{w}" height="9" rx="4.5" fill="{fill}"/>' for i, w in enumerate(rows))


# --- the page: first a wall of text, later the rebuilt one ------------------------------------------------------------------
PW, PH = 500, 372
frame = box(0, 0, PW, PH) + f'<path d="M0 34H{PW}" stroke="{INK}" stroke-width="3"/>' + ''.join(f'<circle cx="{20 + 18 * i}" cy="17" r="5" fill="{c}" stroke="{INK}" stroke-width="2"/>' for i, c in enumerate((PINK, GOLD, '#a9d8bd')))
wall = text(28, 76, 'crumbly', 30, 700) + bars([440, 428, 444, 410, 436, 442, 380, 440, 425, 444, 432, 300, 438, 420, 442, 210], 28, 96, 16.6)

# the dough story inside the rebuilt page: it rises, then the bell rings
bowl = f'<path d="M-58 0H58Q54 44 26 46H-26Q-54 44 -58 0Z" fill="#a9d8ef" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
dough = f'<path d="M-50 2Q-52 -40 0 -42Q52 -40 50 2Z" fill="#fbe3b4" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-17 -16v3M17 -16v3" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><path d="M-6 -11q6 6 12 0" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
bell = f'<path d="M-20 14Q-15 8 -15 -4Q-15 -20 0 -20Q15 -20 15 -4Q15 8 20 14Z" fill="{GOLD}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-6 15a6 6 0 0 0 12 0" fill="{INK}"/><path d="M0 -20v-5" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
rise = at('scale', (24.4, '1 .45'), (27.4, '1 1.12'), (27.8, '1 1'), ease='cubic-bezier(.45,0,.3,1)')
ring = at('turn', *[(27.6 + i * .16, f'{a}deg') for i, a in enumerate((0, 18, -16, 13, -10, 6, 0))], ease='ease-in-out')
picture = box(0, 0, 444, 128, '#ffe9d6', 12) + g(g(dough, rise) + bowl, x=140, y=72) + g(g(g(bell, ring) + text(34, 9, 'Ready!', 26, 700), seen(27.4, 41), pop(27.4)), x=262, y=62)
install = box(0, 0, 444, 46, INK, 10) + f'<path d="M18 16l8 7-8 7" fill="none" stroke="{GOLD}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' + text(38, 31, 'install crumbly', 22, 400, '#fff6ec')
arrow = f'<path d="M4 -7l9 7-9 7Z" fill="{INK}"/>'
fold = lambda s: arrow + text(24, 8, s, 22)
long_part = bars([420, 436, 400], 0, 0, 16.6)
shrink = at('scale', (28.7, '1 1'), (29.6, '1 .01'), ease='cubic-bezier(.77,0,.175,1)')
rebuilt = (g(text(28, 72, 'crumbly', 30, 700), seen(23.2, 41, .1)) + g(g(picture, seen(23.5, 41), pop(23.5)), x=28, y=86) + g(g(text(0, 0, 'Texts you when your dough is ready.', 25, 700), seen(24.6, 41)), x=28, y=246)
           + g(g(install, seen(25.5, 41), pop(25.5)), x=28, y=262) + g(g(g(long_part, shrink), at('opacity', (0, 0), (23.4, 0), (23.6, 1), (29.3, 1), (29.6, 0), ease='linear')), x=28, y=322)
           + g(g(fold('Every setting'), seen(29.6, 41)), x=28, y=338) + g(g(fold('What it can’t do'), seen(30.2, 41)), x=250, y=338))
page = g(frame + g(rebuilt, at('opacity', (0, 0), (23, 0), (23.1, 1), (39.4, 1), (39.8, 0), ease='linear')) + g(wall, at('opacity', (0, 1), (22.9, 1), (23.2, 0), (39.6, 0), (T, 1), ease='linear')),
         at('move', (0, '56px,54px'), (9.4, '56px,54px'), (10.2, '56px,54px'), (14.0, '56px,54px'), (14.8, '-620px,54px'), (22.6, '-620px,54px'), (23.4, '230px,54px'), (32.2, '230px,54px'), (33.0, '56px,54px')))

# --- the visitor -----------------------------------------------------------------------------------------------------------
def mood(m, t0, t1): return g(buddy('cat', m, 190), at('opacity', *([(0, 1)] if not t0 else [(0, 0), (t0, 0), (t0 + .01, 1)]), (t1, 1), (t1 + .01, 0), ease='step-end'))
walk = at('move', (0, '760px,440px'), (7.4, '760px,440px'), (9.3, '1120px,440px'), (34.9, '1120px,440px'), (36.6, '800px,440px'), (39.6, '800px,440px'), (T, '760px,440px'), ease='cubic-bezier(.45,0,.3,1)')
hop = at('move', *[(t + d, v) for t in (7.4, 7.9, 8.4, 8.9, 35.0, 35.5, 36.0) for d, v in ((0, '0,0'), (.25, '0,-14px'), (.49, '0,0'))], (T, '0,0'), ease='ease-in-out')
cat = g(mood('happy', 0, 2.4) + mood('worried', 2.4, 5.3) + mood('sleepy', 5.3, 9.6) + mood('wow', 34.0, 36.9) + mood('love', 36.9, 39.7) + mood('happy', 39.7, 41), walk, hop)

# --- you ask ---------------------------------------------------------------------------------------------------------------
ask = 'give my README a glow-up'
bubble = f'<path d="M14 0H336Q350 0 350 14V68Q350 82 336 82H60L34 108L36 82H14Q0 82 0 68V14Q0 0 14 0Z" fill="{PINK}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
typed = f'<clipPath id="type"><rect class="{at("scale", (10.1, "0 1"), (12.0, "1 1"), ease="steps(24)")}" width="320" height="60"/></clipPath><g transform="translate(20 0)"><g clip-path="url(#type)">{text(0, 50, ask, 24.5, 700)}</g></g>'
chat = g(g(bubble + typed, seen(9.7, 14.0), pop(9.7)), x=570, y=170)

# --- three openings --------------------------------------------------------------------------------------------------------
def card(i, title, sub, art, chosen=False):
    t = 14.3 + i * 1.6
    lift = at('move', (0, '0,0'), (20.2, '0,0'), (20.8, '0,-12px')) if chosen else at('opacity', (20.2, 1), (20.8, .38), (23, .38), (23.1, 1), ease='linear')
    halo = g(box(-7, -7, 270, 274, 'none', 22, '#d94f86', 6), seen(20.3, 23.0)) if chosen else ''
    return g(g(box(0, 0, 256, 260, PAGE, 18) + g(art, x=128, y=82) + text(128, 190, title, 28, 700, anchor='middle') + text(128, 224, sub, 22, 400, SOFT, 'middle') + halo, seen(t, 22.9), pop(t), lift), x=64 + i * 288, y=106)
spin = at('move', *[(15 + i * .8, '-30px,0' if i % 2 else '30px,0') for i in range(11)], ease='ease-in-out')
looks = box(-76, -52, 152, 104, '#ffe9d6', 12) + g(f'<circle r="20" fill="{GOLD}" stroke="{INK}" stroke-width="3"/><path d="M-6 -3v3M6 -3v3" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>', spin)
does = ''.join(box(-88 + i * 62, -36, 52, 72, c, 9) for i, c in enumerate(('#a9d8ef', '#fbe3b4', '#a9d8bd'))) + f'<path d="M-74 0h24M-62 -12v24M-12 8q12 -28 24 0ZM50 2l9 10 16 -20" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
works = box(-88, -40, 80, 80, '#eee7e0', 10) + box(8, -40, 80, 80, '#ffd9e6', 10) + f'<path d="M-62 -14l28 28M-34 -14l-28 28" stroke="#a59a91" stroke-width="6" stroke-linecap="round"/><path d="M32 2l12 13 22 -28" fill="none" stroke="{GREEN}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
cards = card(0, 'How it looks', 'film it moving', looks) + card(1, 'What it does', 'tell a short story', does, True) + card(2, 'That it works', 'before and after', works)

# --- the checks ------------------------------------------------------------------------------------------------------------
def tick(i, s):
    t = 33.0 + i * .7
    mark = f'<circle r="17" fill="{GREEN}" stroke="{INK}" stroke-width="3"/><path d="M-7 0l5 6 9 -11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    return g(g(g(mark, pop(t)) + text(30, 8, s, 25, 700), seen(t, 39.7)), x=606, y=84 + i * 50)
checks = tick(0, 'Every picture loads') + tick(1, 'Its own links work') + tick(2, 'No code is cut off')

caption = ''
for t0, t1, s in CAPTIONS:
    need = max(4.5, len(s.split()) / 3 + 1.5)
    if t1 - t0 < need: sys.exit(f'"{s}" is on screen for {t1 - t0:.1f} s and needs {need:.1f} s to be read')
    caption += g(text(56, 498, s, 31, 700), seen(t0, t1))

body = (f'<rect width="960" height="540" rx="22" fill="#fff1e2"/><path d="M0 446H960V518Q960 540 938 540H22Q0 540 0 518Z" fill="#ffe0c7"/>' + page + cards + chat + checks + cat + caption
        + text(932, 30, 'crumbly is made up', 18, 400, SOFT, 'end'))
alt = 'A small film. A cat visits the README of crumbly, a made-up app: a wall of grey text. It gets sleepy and walks off. Someone types: give my README a glow-up. Three openings appear, how it looks, what it does, that it works, and the middle one, a short story, is picked. The page comes back with a picture of dough rising until a bell says Ready, one promise, an install line, and the long parts folded away. Three checks are ticked, and the cat comes back and loves it.'


def font(weight, letters):
    f = ttLib.TTFont(FONTS / f'Outfit-{weight}.ttf', recalcTimestamp=False); s = subset.Subsetter(subset.Options(layout_features=['kern'], flavor='woff2')); s.populate(text=letters); s.subset(f)
    f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); return base64.b64encode(b.getvalue()).decode()
letters = ''.join(sorted(set(''.join(words))))
faces = ''.join(f"@font-face{{font-family:Outfit;font-weight:{w};src:url(data:font/woff2;base64,{font(n, letters)}) format('woff2')}}" for w, n in ((400, 'Regular'), (700, 'Bold')))
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540" role="img" aria-label="{html.escape(alt)}"><title>What pop-that-readme does</title><style>{faces}text{{font-family:Outfit,system-ui,sans-serif}}'
       + ''.join(css) + f'@media (prefers-reduced-motion:reduce){{*{{animation-delay:-{STILL}s!important;animation-play-state:paused!important}}}}</style><clipPath id="edge"><rect width="960" height="540" rx="22"/></clipPath><g clip-path="url(#edge)">{body}</g></svg>')
OUT.write_text(svg, encoding='utf-8'); print(f'{OUT.name}: {len(svg) // 1000} KB, {T:.0f} s, {len(css)} moves'); print(alt)
