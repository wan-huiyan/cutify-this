#!/usr/bin/env python3
"""check_readme.py - catch the README slips that a quick look misses.

    python check_readme.py README.md                     the file: needs nothing, or ffmpeg for the first-frame check
    uv run --with playwright python check_readme.py --live https://github.com/OWNER/REPO/tree/BRANCH --shots shots/
    python check_readme.py --self-test

The file check
    FAIL  a picture that is missing or empty, a GIF over 4 MB, a picture with no alt text, a #link to no heading,
          a <PLACEHOLDER> left over from the template
    WARN  GIFs over 10 MB together, a GIF whose first frame is one flat colour (it looks broken while it loads), the same
          picture used twice, a code line too long to read without scrolling sideways, a table that lists its sections in
          another order than the page does
The live check, on the page GitHub really shows (push the branch first)
    FAIL  a picture that did not load
    WARN  a code block that scrolls sideways
    and it saves pictures of the whole page: look at them. Old pictures in the folder are removed first, so you
    never judge last week's page.
Exit 0 = no FAIL (read the WARNs), 1 = at least one FAIL, 2 = could not run."""
import argparse, pathlib, re, shutil, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import record_gif as rec

GIF_MB, PAGE_MB, CODE_COLS = 4.0, 10.0, 90   # GitHub's README column shows about 90 characters of code on a laptop


def slug(heading):
    """The #name GitHub gives a heading: lower case, spaces to dashes, punctuation and emoji dropped (not their joiner)."""
    heading = re.sub(r'!?\[([^\]]*)\]\([^)]*\)|<[^>]+>|[`*]', lambda m: m.group(1) or '', heading).strip().lower()
    return ''.join(c for c in heading if c.isalnum() or c in ' -_\ufe0f').replace(' ', '-')


def check(readme):
    """[(level, line number, message)] for one README file."""
    out, root = [], readme.parent
    raw = readme.read_text(encoding='utf-8')
    prose, lang, lines = [], None, raw.split('\n')
    for n, line in enumerate(lines, 1):                       # blank out code, keep the line numbers
        fence = re.match(r'\s*(```+|~~~+)', line)
        if fence and lang is None: lang = fence.group(1)[:3]; prose.append(''); continue
        if fence and fence.group(1)[:3] == lang: lang = None; prose.append(''); continue
        if lang and len(line) > CODE_COLS: out.append(('WARN', n, f'code line is {len(line)} characters, over {CODE_COLS}: readers must scroll sideways'))
        prose.append('' if lang else re.sub(r'`[^`]*`', '', line))
    text = re.sub(r'<!--.*?-->', lambda m: re.sub(r'[^\n]', ' ', m.group()), '\n'.join(prose), flags=re.S)
    at = lambda pos: text.count('\n', 0, pos) + 1

    pics = [(m.start(), m.group(2), m.group(1)) for m in re.finditer(r'!\[([^\]]*)\]\(\s*<?([^)\s>]+)', text)]
    for m in re.finditer(r'<img\b[^>]*>', text, re.S):
        get = lambda k: (re.search(rf'\b{k}\s*=\s*"([^"]*)"', m.group()) or [None, None])[1]
        pics.append((m.start(), get('src') or '', get('alt')))
    total, seen = 0, {}
    for pos, src, alt in sorted(pics):
        if not alt: out.append(('FAIL', at(pos), f'{src}: no alt text'))
        if re.match(r'(?i)[a-z][a-z0-9+.-]*:|//', src): continue
        f = root / src.split('#')[0].split('?')[0]
        if src in seen: out.append(('WARN', at(pos), f'{src}: already shown on line {seen[src]}')); continue
        seen[src] = at(pos)
        if not f.is_file(): out.append(('FAIL', at(pos), f'{src}: no such file')); continue
        size = f.stat().st_size
        if not size: out.append(('FAIL', at(pos), f'{src}: the file is empty')); continue
        if f.suffix.lower() != '.gif': continue
        total += size
        if size > GIF_MB * rec.MB: out.append(('FAIL', at(pos), f'{src}: {size / rec.MB:.1f} MB, over {GIF_MB:.0f} MB'))
        if shutil.which('ffmpeg') and (share := rec.flat_share(f)) >= rec.BLANK:
            out.append(('WARN', at(pos), f'{src}: the first frame is {share:.0%} one colour, so it looks empty while it loads'))
    if total > PAGE_MB * rec.MB: out.append(('WARN', 0, f'the GIFs come to {total / rec.MB:.1f} MB together, over {PAGE_MB:.0f} MB'))

    heads = {}
    for m in re.finditer(r'^#{1,6}\s+(.*)$', '\n'.join('' if not p and l.strip() else l for p, l in zip(prose, lines)), re.M):
        s = base = slug(m.group(1)); k = 0
        while s in heads: k += 1; s = f'{base}-{k}'
        heads[s] = len(heads)
    names = set(heads) | set(re.findall(r'\b(?:id|name)\s*=\s*"([^"]+)"', text))
    for m in re.finditer(r'(?:\]\(|href=")#([^)"\s]+)', text):
        if m.group(1) not in names: out.append(('FAIL', at(m.start()), f'#{m.group(1)}: no heading with that name'))
    for m in re.finditer(r'(?:^\|.*\n)+', text + '\n', re.M):        # does the overview table follow the page?
        order = [heads[a] for a in dict.fromkeys(re.findall(r'\]\(#([^)]+)\)', m.group())) if a in heads]
        if len(order) > 2 and order != sorted(order): out.append(('WARN', at(m.start()), 'this table lists its sections in another order than the page does'))
    for m in re.finditer(r'<[A-Z][A-Z0-9 -]{2,}(?:[,:;.][^>\n]*)?>', raw): out.append(('FAIL', raw.count('\n', 0, m.start()) + 1, f'{m.group()[:40]}: left over from the template'))
    return sorted(out, key=lambda r: (r[0] != 'FAIL', r[1]))


def live(url, shots):
    """The page as GitHub shows it: which pictures did not load, which code scrolls sideways, and pictures of all of it."""
    from playwright.sync_api import sync_playwright
    out = []
    if shots:
        shots.mkdir(parents=True, exist_ok=True)
        for old in shots.glob('readme_*.png'): old.unlink()
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 1400})
        pg.goto(url, wait_until='load'); art = pg.locator('article.markdown-body').first; art.wait_for()
        for y in range(0, pg.evaluate('document.documentElement.scrollHeight'), 1000):   # GitHub loads pictures as you scroll
            pg.evaluate('y => scrollTo(0, y)', y); pg.wait_for_timeout(200)
        try: pg.wait_for_function("[...document.querySelectorAll('article.markdown-body img')].filter(i => i.offsetParent).every(i => i.complete)", timeout=30000)
        except Exception: pass
        info = art.evaluate("""e => ({ n: e.querySelectorAll('img').length, h: e.offsetHeight,
            bad: [...e.querySelectorAll('img')].filter(i => i.offsetParent && !(i.complete && i.naturalWidth)).map(i => (i.dataset.canonicalSrc || i.src).split('/').pop()),
            wide: [...e.querySelectorAll('pre')].filter(c => c.scrollWidth > c.clientWidth + 2).map(c => c.innerText.trim().slice(0, 60)) })""")
        out += [('FAIL', 0, f'{x}: did not load') for x in info['bad']] + [('WARN', 0, f'code scrolls sideways: {x!r}') for x in info['wide']]
        print(f"{info['n']} pictures, {info['h']} px tall")
        if shots:
            pg.evaluate('scrollTo(0, 0)'); box = art.bounding_box()
            for k, y in enumerate(range(0, int(box['height']), 2400)):
                pg.screenshot(path=str(shots / f'readme_{k}.png'), full_page=True, clip={'x': box['x'], 'y': box['y'] + y, 'width': box['width'], 'height': min(2400, box['height'] - y)})
            print(f'pictures of the page: {shots}/readme_*.png  <- look at every one')
        b.close()
    return out


def self_test():
    """Every rule must fire on a README that breaks it, and stay quiet on one that does not."""
    good = '# Tidy 🧺\n\n![a cat](ok.svg)\n\n| x |\n|---|\n| [a](#-one) |\n| [b](#two) |\n| [c](#three-1) |\n\n## 🌱 One\n## Two\n## Three\n## Three\n\n```bash\n' + 'x' * 90 + '\n```\n'
    cases = [('![](ok.svg)', 'no alt text'), ('![x](gone.png)', 'no such file'), ('<img src="empty.gif" alt="x">', 'is empty'), ('<img src="big.gif" alt="x">', 'over 4 MB'),
             ('[x](#nowhere)', 'no heading'), ('> **<ONE BOLD SENTENCE: what it does>**', 'left over'), ('![a](ok.svg)', 'already shown'), ('```\n' + 'y' * 91 + '\n```', 'scroll sideways'),
             ('| [b](#two) | [a](#-one) | [c](#three) |', 'another order')]
    bad = []
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d); (d / 'ok.svg').write_text('<svg/>'); (d / 'empty.gif').write_bytes(b''); (d / 'big.gif').write_bytes(b'GIF89a' + b'\0' * 4_100_000)
        flat, rec.flat_share = rec.flat_share, lambda f: 0.5          # the made-up GIFs are not real pictures
        run = lambda t: ((d / 'R.md').write_text(t, encoding='utf-8'), check(d / 'R.md'))[1]
        if run(good): bad.append(f'a tidy README is not clean: {run(good)}')
        for extra, want in cases:
            got = [m for _, _, m in run(good + '\n' + extra + '\n')]
            if not any(want in m for m in got): bad.append(f'{extra[:40]!r} does not raise "{want}" (got {got})')
        rec.flat_share = lambda f: 0.99; (d / 'v.gif').write_bytes(b'GIF89a')
        if not any('first frame' in m for _, _, m in run(good + '\n![v](v.gif)\n')) and shutil.which('ffmpeg'): bad.append('an empty first frame is not reported')
        rec.flat_share = flat
    for b in bad: print('FAIL', b)
    print('self-test:', 'FAILED' if bad else f'ok (a tidy README is clean, {len(cases) + 1} slips are each caught)')
    return 1 if bad else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('readme', nargs='?', type=pathlib.Path); ap.add_argument('--live', metavar='URL'); ap.add_argument('--shots', type=pathlib.Path); ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test: sys.exit(self_test())
    if not a.readme and not a.live: ap.error('give a README file, or --live URL')
    if a.readme and not a.readme.is_file(): print(f'no such file: {a.readme}'); sys.exit(2)
    found = (check(a.readme.resolve()) if a.readme else []) + (live(a.live, a.shots) if a.live else [])
    for level, line, msg in found: print(f'{level}  {f"line {line}: " if line else ""}{msg}')
    fails = sum(r[0] == 'FAIL' for r in found); print(f'{fails} FAIL, {len(found) - fails} WARN'); sys.exit(bool(fails))


if __name__ == '__main__': main()
