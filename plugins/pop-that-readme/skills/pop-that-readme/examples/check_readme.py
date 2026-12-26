#!/usr/bin/env python3
"""check_readme.py - catch the README slips that a quick look misses.

    python SKILL_FOLDER/examples/check_readme.py README.md      (run it from your own repo)   the file: needs nothing, or ffmpeg for the first-frame check
    uv run --with playwright python SKILL_FOLDER/examples/check_readme.py --live https://github.com/OWNER/REPO/tree/BRANCH --shots shots/
    python check_readme.py --self-test

The file check
    FAIL  a picture that is missing, empty or unreadable, a GIF over 4 MB, a picture with no alt text, a link to a heading or a
          file of this repo that does not exist, a <PLACEHOLDER> left over from the template
    WARN  GIFs over 10 MB together, a GIF whose first frame is one flat colour (it looks broken while it loads), the same
          picture used twice, a code line too long to read without scrolling sideways, a table that lists its sections in
          another order than the page does, two big pictures before the first section (two openings), a link that the credits
          list more than once, a plain title with no banner, grey lines left on a page with a banner, a clip hidden in a fold
The live check, on the page GitHub really shows (push the branch first)
    FAIL  a picture that did not load
    WARN  a code block that scrolls sideways
    and it saves pictures of the whole page: look at them. Old pictures in the folder are removed first, so you
    never judge last week's page.
Links to other websites are not opened by either check.
Exit 0 = no FAIL (read the WARNs), 1 = at least one FAIL, 2 = could not run."""
import argparse, html, html.parser, pathlib, re, shutil, subprocess, sys, tempfile, urllib.parse
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import record_gif as rec

GIF_MB, PAGE_MB, CODE_COLS = 4.0, 10.0, 90   # GitHub's README column shows about 90 characters of code on a laptop


def slug(heading):
    """The #name GitHub gives a heading: its visible text, lower case, spaces to dashes, punctuation and emoji dropped."""
    out = []
    for k, part in enumerate(re.split(r'`+([^`]+)`+', heading)):   # odd parts are code: kept as they are
        if k % 2 == 0:
            part = re.sub(r'!\[[^\]]*\](?:\([^)]*\)|\[[^\]]*\])', '', part)
            part = re.sub(r'\[([^\]]*)\](?:\([^)]*\)|\[[^\]]*\])', r'\1', part)
            part = html.unescape(re.sub(r'<[^>]+>|\*', '', part))
            part = re.sub(r'(?<!\w)_(.+?)_(?!\w)', r'\1', part)
        out.append(part)
    return ''.join(ch for ch in ''.join(out).strip().lower() if ch.isalnum() or ch in ' -_\ufe0f').replace(' ', '-')


class Tags(html.parser.HTMLParser):
    """The HTML inside a README: pictures, links, names and headings, each with its line number."""
    def __init__(self, text):
        super().__init__(); self.pics, self.links, self.files, self.names, self.heads, self.open, self.tables, self.big = [], [], [], set(), [], None, 0, []; self.feed(text); self.close()
    def handle_starttag(self, tag, attrs):
        a, n = dict(attrs), self.getpos()[0]
        if tag == 'table': self.tables += 1
        if tag == 'img' and not self.tables and self.open is None and (w := re.match(r'(\d+)(%?)', a.get('width') or '')) and int(w[1]) >= (60 if w[2] else 400): self.big.append(n)
        if tag == 'img': self.pics.append((n, a.get('src') or '', a.get('alt'), 'html'))
        if tag == 'source': self.pics += [(n, u.split()[0], '', 'source') for u in (a.get('srcset') or '').split(',') if u.strip()]
        if tag == 'a' and (a.get('href') or '').startswith('#'): self.links.append((n, a['href'][1:]))
        elif tag == 'a' and a.get('href'): self.files.append((n, a['href']))
        self.names |= {a[k] for k in ('id', 'name') if a.get(k)}
        if re.fullmatch('h[1-6]', tag): self.open = [n, '']
    handle_startendtag = handle_starttag
    def handle_data(self, data):
        if self.open: self.open[1] += data
    def handle_endtag(self, tag):
        if tag == 'table': self.tables = max(0, self.tables - 1)
        if re.fullmatch('h[1-6]', tag) and self.open: self.heads.append(tuple(self.open)); self.open = None


def strip_code(raw):
    """Lines with comments and fenced code blanked out, and the (line number, text) of the code itself."""
    out, code, fence, comment = [], [], None, False
    for n, line in enumerate(raw.split('\n'), 1):
        m = re.match(r'\s*(`{3,}|~{3,})(.*)$', line)
        if fence:
            if m and m.group(1)[0] == fence[0] and len(m.group(1)) >= len(fence) and not m.group(2).strip(): fence = None
            else: code.append((n, line))
            out.append(''); continue
        if comment:
            if '-->' not in line: out.append(''); continue
            line, comment = line.split('-->', 1)[1], False
        line = re.sub(r'<!--.*?-->', '', line)
        if '<!--' in line: line, comment = line.split('<!--', 1)[0], True
        m = re.match(r'\s*(`{3,}|~{3,})(.*)$', line)
        if m and not (m.group(1)[0] == '`' and '`' in m.group(2)): fence = m.group(1); out.append(''); continue
        out.append(line)
    return out, code


def leftovers():
    """The <placeholders> of our own template: long ones are unmistakable, short ones could be someone's real <FILE>."""
    t = pathlib.Path(__file__).with_name('README.template.md')
    found = set(re.findall(r'<[^<>]+>', re.sub(r'<!--.*?-->', '', t.read_text(encoding='utf-8'), flags=re.S))) if t.is_file() else set()
    return {p for p in found if not re.match(r'</?(?:p|a|img|br|sub|sup|h[1-6]|em|b|i|table|tr|th|td|details|summary|div)\b', p)}


def check(readme):
    """[(level, line number, message)] for one README file."""
    out, raw = [], readme.read_text(encoding='utf-8')
    repo = next((p for p in readme.parents if (p / '.git').exists()), readme.parent)    # a path that starts with / counts from here
    full, code = strip_code(raw)
    out += [('WARN', n, f'code line is {len(l)} characters, over {CODE_COLS}: readers must scroll sideways') for n, l in code if len(l) > CODE_COLS]
    lines = [re.sub(r'(`+)(?!`).+?(?<!`)\1(?!`)', '', l) for l in full]                 # and without `inline code`
    text = '\n'.join(lines); at = lambda pos: text.count('\n', 0, pos) + 1; tags = Tags(text)

    defs = {m.group(1).lower(): (at(m.start()), m.group(2) or m.group(3)) for m in re.finditer(r'^ {0,3}\[([^\]]+)\]:\s*(?:<([^>]+)>|(\S+))', text, re.M)}
    pics = tags.pics + [(at(m.start()), m.group(2) or m.group(3), m.group(1), 'md') for m in re.finditer(r'!\[([^\]]*)\]\(\s*(?:<([^>]+)>|([^)\s]+))', text)]
    for m in re.finditer(r'!\[([^\]]*)\]\[([^\]]*)\]', text):
        if (d := defs.get((m.group(2) or m.group(1)).lower())): pics.append((at(m.start()), d[1], m.group(1), 'md'))
    def local(src):
        """Where a relative path points, or None for a web address."""
        if not src or re.match(r'(?i)[a-z][a-z0-9+.-]*:|//', src): return None
        path = urllib.parse.unquote(src.split('#')[0].split('?')[0]); return repo / path.lstrip('/') if path.startswith('/') else readme.parent / path
    total, seen = 0, {}
    for n, src, alt, kind in sorted(pics, key=lambda p: p[0]):
        if alt is None or (kind == 'md' and not alt): out.append(('FAIL', n, f'{src}: no alt text (alt="" on an <img> says it is only decoration)'))
        if (f := local(src)) is None: continue
        if f in seen:
            if alt: out.append(('WARN', n, f'{src}: already shown on line {seen[f]}'))
            continue
        seen[f] = n
        if not f.is_file(): out.append(('FAIL', n, f'{src}: no such file')); continue
        size = f.stat().st_size
        if not size: out.append(('FAIL', n, f'{src}: the file is empty')); continue
        if f.suffix.lower() != '.gif': continue
        total += size
        if size > GIF_MB * rec.MB: out.append(('FAIL', n, f'{src}: {size / rec.MB:.1f} MB, over {GIF_MB:.0f} MB'))
        if shutil.which('ffmpeg'):
            try: share = rec.flat_share(f)
            except subprocess.CalledProcessError: out.append(('FAIL', n, f'{src}: cannot be read as a picture')); continue
            if share >= rec.BLANK: out.append(('WARN', n, f'{src}: the first frame is {share:.0%} one colour, so it looks empty while it loads'))
    if total > PAGE_MB * rec.MB: out.append(('WARN', 0, f'the GIFs come to {total / rec.MB:.1f} MB together, over {PAGE_MB:.0f} MB: make the clips smaller, keep them all on the page'))

    found = list(tags.heads)
    for n, line in enumerate(full, 1):
        if (m := re.match(r' {0,3}#{1,6}\s+(.*?)(?:\s+#+)?\s*$', line)): found.append((n, m.group(1)))
        elif n > 1 and re.fullmatch(r' {0,3}(?:=+|-+)\s*', line) and full[n - 2].strip() and not re.match(r'\s*[|>#<]', full[n - 2]): found.append((n - 1, full[n - 2]))
    heads = {}
    for n, h in sorted(found):
        s = base = slug(h); k = 0
        while s in heads: k += 1; s = f'{base}-{k}'
        heads[s] = len(heads)
    names = set(heads) | {x.lower() for x in tags.names} | {'top', 'readme', ''}
    links = tags.links + [(at(m.start()), m.group(1)) for m in re.finditer(r'\]\(#([^)\s]*)', text)] + [(n, t[1:]) for n, t in defs.values() if t.startswith('#')]
    for n, a in links:
        if urllib.parse.unquote(a).lower().removeprefix('user-content-') not in names: out.append(('FAIL', n, f'#{a}: no heading with that name'))
    files = tags.files + [(at(m.start()), m.group(1) or m.group(2)) for m in re.finditer(r'(?<!\\)\]\((?!#)\s*(?:<([^>]+)>|([^)\s]+))', text)] + [(n, t) for n, t in defs.values() if not t.startswith('#')]
    for n, href in sorted(set(files)):
        if not href.startswith('../../') and (f := local(href)) and f not in seen and not f.exists(): out.append(('FAIL', n, f'{href}: this link points at no file'))
    for m in re.finditer(r'(?:^\|.*\n)+', text + '\n', re.M):        # does the overview table follow the page?
        firsts = [f.group(1) for row in m.group().split('\n') if (f := re.search(r'\]\(#([^)]+)\)', row))]
        order = [heads[a] for a in dict.fromkeys(firsts) if a in heads]
        if len(order) > 2 and order != sorted(order): out.append(('WARN', at(m.start()), 'this table lists its sections in another order than the page does'))
    first = min((n for n, l in enumerate(full, 1) if re.match(r' {0,3}##\s', l)), default=len(full) + 1)
    if len(tops := [n for n in tags.big if n < first]) > 1: out.append(('WARN', tops[1], f'a second big picture before the first section (the other is on line {tops[0]}): pick one opening, move the other to the section it proves'))
    for a, h in found:        # a project thanked twice in the credits
        if not re.search(r'(?i)\b(credits?|thanks|acknowledge?ments?|inspired by|inspiration)\b', h): continue
        z = next((n for n, l in enumerate(full, 1) if n > a and re.match(r' {0,3}#{1,2}\s', l)), len(full) + 1); thanked = {}
        for n in range(a + 1, z):
            for u in re.findall(r'(?:(?<!\!)\[[^\]]*\]\(|href=["\'])(https?://[^)\s"\']+)', full[n - 1]):
                u = u.rstrip('/').lower()
                if u in thanked: out.append(('WARN', n, f'{u}: already credited on line {thanked[u]}, say it once'))
                else: thanked[u] = n
    for p in leftovers():
        where = '\n'.join(lines) if len(p) < 14 else re.sub(r'<!--.*?-->', lambda m: re.sub(r'[^\n]', '', m.group()), raw, flags=re.S)
        if p in where: out.append(('FAIL', where[:where.index(p)].count('\n') + 1, f'{" ".join(p.split())[:50]}: left over from the template'))
    return sorted(out, key=lambda r: (r[0] != 'FAIL', r[1]))


def dressed(raw):
    """Does the page wear the drawn pieces ("Dress the page" in SKILL.md)? A comment <!-- plain title: why --> says it was a choice."""
    out, text = [], '\n'.join(strip_code(raw)[0]); n = lambda pos: text.count('\n', 0, pos) + 1
    banner = re.search(r'(?is)<h1\b[^>]*>(?:(?!</h1>).)*<img', text) or re.search(r'(?m)^ {0,3}#\s.*!\[', text)
    if not banner and not re.search(r'(?i)<!--\s*plain title', raw): out.append(('WARN', 0, 'the title is plain text: make a banner (SKILL.md, "Dress the page"), or say why not in a comment: <!-- plain title: reason -->'))
    if banner and (m := re.search(r'(?m)^\n {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$', text)): out.append(('WARN', n(m.start()) + 1, 'a plain grey line on a page with a banner: use one divider design from examples/pieces/dividers/'))
    for m in re.finditer(r'(?is)<details\b.*?</details>', text):
        if (g := re.search(r'(?i)[\w-]+\.gif', m.group())): out.append(('WARN', n(m.start() + g.start()), f'{g.group()}: a clip inside a fold, nobody will see it move'))
    return out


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
        art.evaluate("e => e.querySelectorAll('details').forEach(d => d.open = true)")   # a folded picture can be broken too
        for y in range(0, pg.evaluate('document.documentElement.scrollHeight'), 1000):   # GitHub loads pictures as you scroll
            pg.evaluate('y => scrollTo(0, y)', y); pg.wait_for_timeout(200)
        try: pg.wait_for_function("[...document.querySelectorAll('article.markdown-body img')].every(i => i.complete)", timeout=30000)
        except Exception: pass
        info = art.evaluate("""e => ({ n: e.querySelectorAll('img').length, h: e.offsetHeight,
            bad: [...e.querySelectorAll('img')].filter(i => !(i.complete && i.naturalWidth)).map(i => (i.dataset.canonicalSrc || i.src).split('/').pop()),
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
    cases = [('![](ok.svg)', 'no alt text'), ('<img src="ok.svg">', 'no alt text'), ('![x](gone.png)', 'no such file'), ('![cat][c]\n\n[c]: gone.png', 'no such file'), ('<source srcset="gone.svg">', 'no such file'),
             ('<img src="empty.gif" alt="x">', 'is empty'), ('<img src="big.gif" alt="x">', 'over 4 MB'), ('[x](#nowhere)', 'no heading'), ('[x](docs/gone.md#a)', 'points at no file'), ('<a href="gone.html">x</a>', 'points at no file'), ("<a href='#nowhere'>x</a>", 'no heading'), ('[x][r]\n\n[r]: #nowhere', 'no heading'),
             ('> **<ONE BOLD SENTENCE: what it does + for whom, concretely — verbs + a specific.>**', 'left over'), ('| <emoji> **x** |', 'left over'), ('![a](ok.svg)', 'already shown'), ('```\n' + 'y' * 91 + '\n```', 'scroll sideways'),
             ('````md\n```\n````\n![x](gone.png)', 'no such file'), ('<!-- ``` -->\n![x](gone.png)', 'no such file'), ('| [b](#two) |\n| [a](#-one) |\n| [c](#three) |', 'another order'),
             ('## 💛 Credits\n- [A](https://a.b/x): one idea\n- [C](https://c.d)\n- [A](https://a.b/x/), again', 'already credited')]
    fine = ['<img src="ok.svg" alt="" width="9">\n<img src="ok.svg" alt="">', "<img src='two.svg' alt='a -> b' data-src='z.png'>", '![x](my%20pic.svg)', '![x](<my pic.svg>)', '![x](/two.svg)', '[x](two.svg?raw=1#a) [y](https://a.b/gone) [z](mailto:a@b.c) [w](../../issues)', '````md\n```bash\n![x](gone.png)\n```\n````', 'Run `tool <FILE>` or <kbd>K</kbd>',
            '<!-- replace <OWNER> -->', '<h2>By hand</h2>\n\n[x](#by-hand)', 'Old way\n=======\n\n[x](#old-way)', '## Closed ##\n[x](#closed)', '## `<T>` types\n[x](#t-types)', '## snake_case_ and _em_\n[x](#snake_case_-and-em)', '## [Go](https://a.b) & run\n[x](#go--run)',
            '## Credits\n- [A](https://a.b/x)\n- [B](https://a.b/y)\n\n## More\n[A](https://a.b/x)', '<img src="ok.svg" alt="" width="880">\n<img src="two.svg" alt="b" width="880">',
            '| [a](#-one) | see [c](#three) |\n| [b](#two) | see [a](#-one) |\n| [c](#three-1) | |']
    bad = []
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d); [(d / n).write_text('<svg/>') for n in ('ok.svg', 'two.svg', 'my pic.svg')]; (d / 'empty.gif').write_bytes(b''); (d / 'big.gif').write_bytes(b'GIF89a' + b'\0' * 4_100_000)
        flat, rec.flat_share = rec.flat_share, lambda f: 0.5          # the made-up GIFs are not real pictures
        run = lambda t: ((d / 'R.md').write_text(t, encoding='utf-8'), check(d / 'R.md'))[1]
        if run(good): bad.append(f'a tidy README is not clean: {run(good)}')
        for extra, want in cases:
            got = [m for _, _, m in run(good + '\n' + extra + '\n')]
            if not any(want in m for m in got): bad.append(f'{extra[:40]!r} does not raise "{want}" (got {got})')
        for extra in fine:
            if (got := run(good + '\n' + extra + '\n')): bad.append(f'{extra[:40]!r} is fine but gives {got}')
        two = lambda a, b: run(f'# T\n<img src="ok.svg" alt="a" width="{a}">\n<img src="two.svg" alt="b" width="{b}">\n\n## One\n')
        if not any('second big picture' in m for _, _, m in two(720, 880)): bad.append('two openings are not reported')
        if not any('second big picture' in m for _, _, m in two(640, '100%')): bad.append('two openings, one of them 100% wide, are not reported')
        if (got := two(24, 880)): bad.append(f'a small picture and one opening is fine but gives {got}')
        if (got := run('<h1><img src="ok.svg" alt="T" width="100%"></h1>\n<img src="two.svg" alt="b" width="880">\n\n## One\n')): bad.append(f'a title banner over one opening is fine but gives {got}')
        tiles = '# T\n<table><tr><td><img src="ok.svg" alt="a" width="400"></td><td><img src="two.svg" alt="b" width="400"></td></tr></table>\n\n## One\n'
        if (got := run(tiles)): bad.append(f'a gallery as the opening is fine but gives {got}')
        rec.flat_share = lambda f: 0.99; (d / 'v.gif').write_bytes(b'GIF89a')
        if not any('first frame' in m for _, _, m in run(good + '\n![v](v.gif)\n')) and shutil.which('ffmpeg'): bad.append('an empty first frame is not reported')
        rec.flat_share = flat
    worn, plain = '<h1 align="center"><img src="b.svg" alt="T"></h1>\n\ntext\n', '# T\n\ntext\n'
    for t, want in ((plain, 'title is plain'), (worn + '\n---\n', 'grey line'), (worn + '<details>\n<img src="a.gif" alt="a">\n</details>\n', 'inside a fold')):
        if not any(want in m for _, _, m in dressed(t)): bad.append(f'"{want}" is not reported')
    for t in (worn, '<!-- plain title: brand rules -->\n' + plain + '\n---\n', worn + '| a |\n|---|\n', worn + '```\n\n---\n```\n'):
        if (got := dressed(t)): bad.append(f'{t[:50]!r} is fine but gives {got}')
    for b in bad: print('FAIL', b)
    print('self-test:', 'FAILED' if bad else f'ok (a tidy README is clean, {len(cases) + 6} slips are each caught, {len(fine)} odd but valid lines pass)')
    return 1 if bad else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('readme', nargs='?', type=pathlib.Path); ap.add_argument('--live', metavar='URL'); ap.add_argument('--shots', type=pathlib.Path); ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test: sys.exit(self_test())
    if not a.readme and not a.live: ap.error('give a README file, or --live URL')
    if a.readme and not a.readme.is_file(): print(f'no such file: {a.readme}'); sys.exit(2)
    try: found = (check(a.readme.resolve()) + dressed(a.readme.read_text(encoding='utf-8')) if a.readme else []) + (live(a.live, a.shots) if a.live else [])
    except UnicodeDecodeError: print(f'{a.readme} is not UTF-8 text'); sys.exit(2)
    for level, line, msg in found: print(f'{level}  {f"line {line}: " if line else ""}{msg}')
    fails = sum(r[0] == 'FAIL' for r in found); print(f'{fails} FAIL, {len(found) - fails} WARN'); sys.exit(bool(fails))


if __name__ == '__main__': main()
