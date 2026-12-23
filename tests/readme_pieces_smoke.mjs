// Browser and file test for the README pieces (plugins/pop-that-readme/.../examples/pieces): the folder holds exactly the
// named dividers, badges and banners; every SVG is strict XML, carries no script and fetches nothing; each one paints
// through a plain <img> on GitHub's light and dark page; motion runs by default and stops when the system asks for less;
// badge text has contrast; make-banner.mjs fits awkward names inside the banner; and the gallery page works on a phone.
// Run: node tests/readme_pieces_smoke.mjs
//   PIECES_DIR=/path/to/copy points it at another copy, to prove a check can fail.
// Prints one "PASS  name" / "FAIL  name" line per assertion. Exit 0 = all pass, 1 = a FAIL, 2 = Playwright or Chrome missing.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.log('playwright is not installed (run: npm install --prefix tests)'); process.exit(2); }

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.resolve(process.env.PIECES_DIR || path.join(ROOT, 'plugins/pop-that-readme/skills/pop-that-readme/examples/pieces'));
const WANT = {
  dividers: 'bunting cat-walk ducks-in-a-row paper-plane sleepy-bunny snail tea-string toy-train vine washing-line',
  badges: 'built-after-dark calm-motion cat-approved docs-inside good-first-issue keyboard-friendly no-dependencies prs-welcome still-baking works-offline',
  banners: 'bee-meadow capybara-bath cat-window frog-pond mug-desk penguin-fishing'
};
let failed = 0;
const ok = (c, name, why = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  readme pieces: ${name}${c || !why ? '' : ` (${why})`}`); if (!c) failed++; };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pieces-'));

let browser, calm;
try { browser = await chromium.launch(); calm = await chromium.launch({ args: ['--force-prefers-reduced-motion'] }); }
catch (e) { console.log(`Chrome for Playwright is missing: npx --prefix tests playwright install chromium (${e.message.split('\n')[0]})`); process.exit(2); }

for (const [kind, names] of Object.entries(WANT)) {
  const have = fs.readdirSync(path.join(DIR, kind)).sort().join(' ');
  ok(have === names.split(' ').map(n => n + '.svg').join(' '), `${kind}: exactly the ${names.split(' ').length} named files`, have);
}
const files = Object.keys(WANT).flatMap(k => fs.readdirSync(path.join(DIR, k)).filter(f => f.endsWith('.svg')).map(f => ({ kind: k, id: `${k}/${f.slice(0, -4)}`, file: path.join(DIR, k, f), svg: fs.readFileSync(path.join(DIR, k, f), 'utf8') })));
const list = (test, set = files) => set.filter(f => !test(f)).map(f => f.id).join(', ');
const page = await browser.newPage({ viewport: { width: 1300, height: 500 } });

// files: well formed, silent, self-contained, no font characters used as drawings
const xml = await page.evaluate(fs => fs.filter(f => { const d = new DOMParser().parseFromString(f.svg, 'image/svg+xml'); return d.querySelector('parsererror') || d.documentElement.namespaceURI !== 'http://www.w3.org/2000/svg'; }).map(f => f.id), files);
ok(xml.length === 0, 'every file is well-formed SVG', xml.join(', '));
const outside = f => /<script|<foreignObject|\son\w+=|@import|@font-face|javascript:/i.test(f.svg) || [...f.svg.matchAll(/(?:href|src)="([^"]*)"|url\(([^)]*)\)/g)].some(m => !(m[1] ?? m[2]).replace(/["']/g, '').startsWith('#'));
ok(!files.some(outside), 'no scripts and nothing fetched from outside the file', list(f => !outside(f)));
ok(files.every(f => !/[^\x00-\x7f]/.test(f.svg)), 'no emoji or symbol characters in any drawing', list(f => !/[^\x00-\x7f]/.test(f.svg)));
const named = f => /role="img" aria-label="[^"]{4,}"/.test(f.svg) && /<title>[^<]{4,}<\/title>/.test(f.svg);
ok(files.every(named), 'every file names itself for screen readers', list(named));
ok(files.every(f => f.svg.length < 20000), 'every file is under 20 KB', list(f => f.svg.length < 20000));

// badges: white text on its pill at 4.5:1 or better, widths that agree
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
const badges = files.filter(f => f.kind === 'badges');
const badgeOk = f => { const w = f.svg.match(/ width="(\d+)" height="24" viewBox="0 0 (\d+) 24"/), r = f.svg.match(/<rect width="(\d+)" height="24" rx="12" fill="(#[0-9a-f]{6})"/), l = +f.svg.match(/textLength="(\d+)"/)[1];
  return w && r && w[1] === w[2] && w[1] === r[1] && 30 + l + 8 <= +w[1] && 1.05 / (lum(r[2]) + .05) >= 4.5; };
ok(badges.length > 0 && badges.every(badgeOk), 'badge text fits its pill with 4.5:1 contrast', list(badgeOk, badges));

// through <img>, as GitHub shows them. A character needs a pale edge to survive the dark page.
const sheet = path.join(TMP, 'sheet.html');
fs.writeFileSync(sheet, ['#ffffff', '#0d1117'].map(c => `<div style="background:${c}">${files.map(f => `<img src="${pathToFileURL(f.file).href}">`).join('')}</div>`).join(''));
await page.goto(pathToFileURL(sheet).href); await page.waitForTimeout(500);
const sizes = await page.$$eval('img', is => is.map(i => [i.naturalWidth, i.naturalHeight].join('x')));
const size = f => ({ dividers: '800x72', banners: '1200x300' }[f.kind] || `${f.svg.match(/ width="(\d+)"/)[1]}x24`);
ok(sizes.length === files.length * 2 && sizes.every((s, i) => s === size(files[i % files.length])), 'every file paints through a plain <img> at its stated size', sizes.join(' '));
const edged = f => /stroke="#fff"/.test(f.svg);
ok(files.filter(f => f.kind === 'dividers').every(edged), 'every divider carries the white edge for the dark page', list(edged, files.filter(f => f.kind === 'dividers')));

// motion: the file itself when opened, then again as an <img> with the system setting on (page emulation does not reach an <img>)
const moving = files.filter(f => f.kind !== 'badges'), still = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage(), counts = [];
for (const f of moving) { const n = []; for (const p of [page, still]) { await p.goto(pathToFileURL(f.file).href); n.push(await p.evaluate(() => document.getAnimations().length)); } counts.push([f.id, ...n]); }
ok(counts.every(c => c[1] > 0), 'every divider and banner moves by default', counts.filter(c => !c[1]).map(c => c[0]).join(', '));
ok(counts.every(c => c[2] === 0), 'none of them moves with reduced motion', counts.filter(c => c[2]).map(c => c[0]).join(', '));
const imgs = path.join(TMP, 'imgs.html'); fs.writeFileSync(imgs, moving.map(f => `<img width="380" src="${pathToFileURL(f.file).href}">`).join(''));
const frames = async b => { const p = await b.newPage({ viewport: { width: 1300, height: 800 } }); await p.goto(pathToFileURL(imgs).href); await p.waitForTimeout(500); const a = await p.screenshot(); await p.waitForTimeout(700); const same = a.equals(await p.screenshot()); await p.close(); return same; };
const [plain, asked] = [await frames(browser), await frames(calm)];
ok(!plain && asked, `inside an <img> they move, and hold still when the system asks for less motion (${plain ? 'still' : 'moving'}, ${asked ? 'still' : 'moving'})`);

// make-banner.mjs: awkward names stay inside the room next to the drawing
const make = (...a) => spawnSync(process.execPath, [path.join(DIR, 'make-banner.mjs'), ...a], { encoding: 'utf8' });
ok(make('--list').stdout.trim().split('\n').join(' ') === WANT.banners, 'make-banner.mjs --list names the six banners');
const NAMES = ['Tea', 'A & B <x> "q" $& $1', 'The Extremely Thorough Weather Diary', 'supercalifragilisticexpialidocious-toolkit', 'WWWWWWWWWW MMMMMMMMMM WWWWWWWWWW', '\u732b\u306e\u6563\u6b69\u65e5\u8a18'];
const bad = [];
for (const b of WANT.banners.split(' ')) for (const name of NAMES) {
  const out = path.join(TMP, 'b.svg'), r = make(b, name, '--line', 'Keeps a note of every cloud & <puddle>', '--out', out);
  if (r.status !== 0) { bad.push(`${b} ${name}: exit ${r.status}`); continue; }
  await page.goto(pathToFileURL(out).href);
  const why = await page.evaluate(name => { const g = document.querySelector('#words'); if (!g) return 'does not parse';
    const rows = [...g.children], x = +g.dataset.x, w = +g.dataset.w, said = rows.slice(0, -1).map(t => t.textContent).join(' ');
    if (said !== name || !document.documentElement.getAttribute('aria-label').startsWith(name)) return `says "${said}"`;
    const boxes = rows.map(t => t.getBBox()), wide = Math.max(...boxes.map(b => b.x + b.width)), top = Math.min(...boxes.map(b => b.y)), end = Math.max(...boxes.map(b => b.y + b.height));
    return wide > x + w || top < 0 || end > 300 ? `runs out: right ${Math.round(wide)} of ${x + w}, ${Math.round(top)} to ${Math.round(end)}` : +rows[0].getAttribute('font-size') < 22 ? 'too small' : ''; }, name);
  if (why) bad.push(`${b} ${name}: ${why}`);
}
ok(bad.length === 0, `make-banner.mjs fits ${NAMES.length} awkward names on all six banners`, bad.join('; '));
ok(make('frog-pond').status === 2 && make('no-such', 'x').status === 2 && make('frog-pond', 'x'.repeat(61)).status === 2 && make('frog-pond', 'x', '--lien', 'y').status === 2, 'make-banner.mjs refuses a missing name, an unknown banner, a name over 60 characters and an unknown option');

// the gallery page
{ const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errors = [], net = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('request', r => { if (/^https?:/.test(r.url())) net.push(r.url()); });
  await p.goto(pathToFileURL(path.join(DIR, 'index.html')).href);
  const shown = await p.$$eval('ul', us => us.map(u => [u.className, [...u.children].map(l => l.id).join(' ')]));
  ok(JSON.stringify(Object.fromEntries(shown)) === JSON.stringify(WANT), 'the gallery shows every piece once', JSON.stringify(shown));
  await p.$$eval('img', is => Promise.all(is.map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
  const dead = await p.$$eval('img', is => is.filter(i => !i.naturalWidth).length), over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(dead === 0 && over <= 0, `gallery pictures load and a 390 px phone does not scroll sideways (${dead} broken, ${over}px over)`);
  await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.copied = t; return Promise.resolve(); } } }); });
  await p.focus('#cat-walk button'); await p.keyboard.press('Enter'); await p.waitForTimeout(50);
  const got = [await p.evaluate(() => window.copied), await p.textContent('#cat-walk button')];
  ok(got[0] === '<img src="docs/readme/cat-walk.svg" width="100%" alt="">' && got[1] === 'Copied', 'Copy works from the keyboard and says so', got.join(' | '));
  ok(errors.length === 0 && net.length === 0, 'the gallery has no page errors and calls no network', [...errors, ...net].join(' | '));
  await ctx.close(); }

const doc = fs.readFileSync(path.join(DIR, 'README.md'), 'utf8');
ok(files.every(f => doc.includes('`' + path.basename(f.id) + '`')), 'README.md lists every piece', list(f => doc.includes('`' + path.basename(f.id) + '`')));

await browser.close(); await calm.close(); fs.rmSync(TMP, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
