// Headless-browser smoke test for the inspire-that-deck gallery (examples/gallery.html): every piece carries its
// three notes (fits / skip it when / keep) behind a click, few words show before that click, the interactive pieces answer a click AND a keyboard, nothing animates
// with reduced motion on, no picture holds a font character (emoji), the dialogue's full sentence is there for
// screen readers from the start, and the page neither errors nor scrolls sideways on a phone.
// Run: node tests/deck_gallery_smoke.mjs
//   GALLERY_HTML=/path/to/copy.html points it at another copy, to prove a check can fail.
// Prints one "PASS  name" / "FAIL  name" line per assertion. Exit 0 = all pass, 1 = a FAIL, 2 = Playwright or Chrome missing.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.log('playwright is not installed (run: npm install --prefix tests)'); process.exit(2); }

// every piece, by set and in page order: adding or dropping one must change this list on purpose
const SETS = {
  Scrapbook: 's-tape s-polaroid s-note s-scrap s-sticker s-stamp s-check s-fold s-receipt s-ticket s-marks s-ribbon',
  'Cozy quest': 's-mascot s-dialogue s-xp s-bag s-loot s-rest',
  Buddies: 's-sign s-queue s-path s-mood s-bubble s-weather s-nap s-hands s-jar'
};
const IDS = Object.values(SETS).join(' ').split(' ');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = process.env.GALLERY_HTML || path.join(ROOT, 'plugins/inspire-that-deck/skills/inspire-that-deck/examples/gallery.html');
const URL_ = pathToFileURL(FILE).href;
let failed = 0;
const ok = (c, name, why = '') => { console.log(`${c ? 'PASS' : 'FAIL'}  deck gallery: ${name}${c || !why ? '' : ` (${why})`}`); if (!c) failed++; };

let browser;
try { browser = await chromium.launch(); }
catch (e) { console.log(`Chrome for Playwright is missing: npx --prefix tests playwright install chromium (${e.message.split('\n')[0]})`); process.exit(2); }

// the fonts come from Google Fonts; block the network so the test is offline and deterministic
const open = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, ...opts });
  await ctx.route(/^https?:/, r => r.abort());
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL_); await page.waitForTimeout(300);
  return { ctx, page, errors };
};

{ const { ctx, page, errors } = await open();
  const specs = await page.$$eval('.spec', ss => ss.map(s => ({ id: s.id, h3: !!s.querySelector('h3')?.textContent.trim(),
    dts: [...s.querySelectorAll('.notes dt')].map(d => d.textContent.trim()),
    dds: [...s.querySelectorAll('.notes dd')].map(d => d.textContent.trim().length) })));
  ok(specs.length === 27 && IDS.length === 27, `27 pieces (found ${specs.length})`);
  const sets = await page.$$eval('h2', hs => Object.fromEntries(hs.map(h => { let g = h.nextElementSibling; while (!g.matches('.grid')) g = g.nextElementSibling;
    return [h.textContent, [...g.children].map(c => c.id).join(' ')]; })));
  ok(JSON.stringify(sets) === JSON.stringify(SETS), 'the three sets hold exactly the expected pieces, in order', JSON.stringify(sets));

  // words: count the text nodes a reader can see (innerText is not used, its handling of a closed <details> varies)
  const words = () => page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n = 0;
    while (w.nextNode()) { const e = w.currentNode.parentElement; if (e.closest('script,style') || !e.checkVisibility({ visibilityProperty: true })) continue;
      n += w.currentNode.data.split(/\s+/).filter(Boolean).length; } return n; });
  const shut = await words(), intro = (await page.textContent('.intro')).trim().split(/\s+/).length;
  ok(shut < 360, `few words on screen before a click (${shut}, limit 360)`);
  ok(intro <= 12, `the intro is 12 words or fewer (${intro})`);
  const hidden = await page.$$eval('.spec .notes', ns => ns.every(n => !n.checkVisibility()));
  await page.click('#s-sign summary'); const byClick = await page.isVisible('#s-sign .notes');
  await page.focus('#s-jar summary'); await page.keyboard.press('Enter'); const byKey = await page.isVisible('#s-jar .notes');
  ok(hidden && byClick && byKey, `notes start closed and open by click and by keyboard (${hidden},${byClick},${byKey})`);
  await page.$$eval('details', ds => ds.forEach(d => { d.open = true; }));
  const openWords = await words(); ok(openWords > shut + 600, `the word count sees the notes once open (${openWords})`);
  await page.$$eval('details', ds => ds.forEach(d => { d.open = false; }));

  // the buddies are inlined once and every <use> finds its drawing
  const uses = await page.$$eval('use', us => us.map(u => ({ h: u.getAttribute('href'), ok: !!document.querySelector(u.getAttribute('href')) && u.getBoundingClientRect().width > 5 })));
  ok(uses.length >= 30 && uses.every(u => u.ok), `every reused drawing resolves and has a size (${uses.length})`, uses.filter(u => !u.ok).map(u => u.h).join(', '));
  const dup = await page.$$eval('[id]', es => es.map(e => e.id).filter((x, i, a) => a.indexOf(x) !== i));
  ok(dup.length === 0, 'no id is used twice', dup.join(', '));
  const nameless = await page.$$eval('button', bs => bs.filter(b => !(b.getAttribute('aria-label') || b.textContent).trim()).length);
  ok(nameless === 0, `every button has a name (${nameless} without)`);
  const bad = specs.filter(s => !s.h3 || s.dts.join('|') !== 'Fits|Skip it when|Keep' || s.dds.some(n => n < 20));
  ok(bad.length === 0, 'every piece has a title and three filled notes: Fits, Skip it when, Keep', bad.map(s => s.id).join(', '));

  // no font characters inside a picture: every SVG's markup is plain ASCII (emoji and symbol glyphs are not)
  const nonAscii = await page.$$eval('svg', ss => ss.map(s => [...s.outerHTML].filter(c => c.codePointAt(0) > 127).join('')).join(''));
  ok(nonAscii === '', 'no emoji or symbol characters inside any SVG', nonAscii);
  const sprites = await page.$$eval('svg[data-sprite]', ss => ss.map(s => s.querySelectorAll('rect').length));
  ok(sprites.length === 9 && sprites.every(n => n > 10), `every pixel sprite drew (${sprites.length} sprites)`);

  const label = await page.getAttribute('#s-dialogue .type', 'aria-label');
  ok(label && label.length > 40 && label.endsWith('!'), 'the dialogue box carries its full sentence for screen readers');

  // XP bar: click and keyboard
  const xp = async () => page.$eval('.xp-bar', b => [b.getAttribute('aria-valuenow'), b.querySelectorAll('i.on').length, document.querySelector('.xp-num').textContent]);
  const x0 = await xp(); await page.click('#s-xp .qbtn'); const x1 = await xp();
  ok(x0[0] === '2' && x1[0] === '3' && x1[1] === 6 && x1[2] === '3 / 5', `XP bar fills on click (${x0} -> ${x1})`);
  await page.focus('#s-xp .qbtn'); await page.keyboard.press('Enter'); const x2 = await xp();
  ok(x2[0] === '4' && x2[2] === '4 / 5', `XP bar fills from the keyboard (${x2})`);

  // checklist: click and keyboard
  const box = '#s-check li:nth-child(3) button';
  const p0 = await page.getAttribute(box, 'aria-pressed'); await page.click(box); const p1 = await page.getAttribute(box, 'aria-pressed');
  await page.focus(box); await page.keyboard.press('Space'); const p2 = await page.getAttribute(box, 'aria-pressed');
  ok(p0 === 'false' && p1 === 'true' && p2 === 'false', `checklist ticks on click and untick on Space (${p0},${p1},${p2})`);

  // loot: a real button opens it, the Close button shuts it
  await page.focus('#s-loot .chest-btn'); await page.keyboard.press('Enter');
  const opened = await page.$eval('#s-loot .stage', s => s.classList.contains('open'));
  await page.click('#s-loot .replay');
  const closed = await page.$eval('#s-loot .stage', s => !s.classList.contains('open'));
  ok(opened && closed, 'loot chest opens from the keyboard and closes again');

  // folded corner: opens from the keyboard, shows the answer, closes on click
  const fold = () => page.$eval('.fold', f => [f.querySelector('button').getAttribute('aria-expanded'), getComputedStyle(f.querySelector('.under')).visibility].join());
  const f0 = await fold(); await page.focus('.fold button'); await page.keyboard.press('Enter'); const f1 = await fold(); await page.click('.fold button'); const f2 = await fold();
  ok(f0 === 'false,hidden' && f1 === 'true,visible' && f2 === f0, `folded corner opens from the keyboard and closes on click (${f0} | ${f1} | ${f2})`);

  // ribbons: one is pressed at a time and the page behind changes
  const rib = () => page.$eval('.book', b => [b.querySelectorAll('[aria-pressed="true"]').length, b.querySelector('strong').textContent].join());
  const r0 = await rib(); await page.click('.ribs button:nth-child(2)'); const r1 = await rib(); await page.focus('.ribs button:nth-child(3)'); await page.keyboard.press('Enter'); const r2 = await rib();
  ok(r0 === '1,The plan' && r1 === '1,The day' && r2 === '1,Next time', `ribbon bookmarks turn the page by click and keyboard (${r0} | ${r1} | ${r2})`);

  // path: the frog really moves, and stop 4 leads back to stop 1
  const at = () => page.$eval('.trail', t => [t.querySelector('.at').textContent, t.querySelector('.walker').style.getPropertyValue('--x')].join());
  const seen = [await at()]; await page.click('.trail .softbtn'); seen.push(await at()); await page.focus('.trail .softbtn');
  for (let i = 0; i < 2; i++) { await page.keyboard.press('Enter'); seen.push(await at()); }
  ok(seen.map(s => s.split(',')[0]).join('|') === '2 of 4: Bake|3 of 4: Sell|4 of 4: Count|1 of 4: Plan' && new Set(seen.map(s => s.split(',')[1])).size === 4, `the path walks its four stops (${seen.join(' | ')})`);

  // show of hands
  const hand = '.hands button:nth-child(2)', count = () => page.textContent('.hands .count');
  const h0 = await count(); await page.click(hand); const h1 = await count(); await page.focus(hand); await page.keyboard.press('Space'); const h2 = await count();
  ok(h0 === '2 of 5 say yes' && h1 === '3 of 5 say yes' && h2 === h0, `show of hands counts by click and keyboard (${h0} | ${h1} | ${h2})`);

  // drawings that carry a number must agree with the words beside them
  const q = await page.$$eval('.queue .line', ls => ls.map(l => l.children.length * 30 === +l.previousElementSibling.lastElementChild.textContent));
  ok(q.length === 2 && q.every(Boolean), 'the queue draws one chick for every 30 visitors');
  const sum = await page.$$eval('.receipt div', ds => { const n = ds.map(d => +d.lastElementChild.textContent.slice(1)); return n.slice(0, -1).reduce((a, b) => a + b) === n.at(-1); });
  ok(sum, 'the receipt adds up to its total');

  // entrances run once the piece is on screen
  await page.evaluate(() => document.querySelector('#s-stamp').scrollIntoView()); await page.waitForTimeout(400);
  const running = await page.evaluate(() => document.getAnimations().length);
  ok(running > 0, `pieces animate when motion is allowed (${running} animations running)`);
  ok(errors.length === 0, 'no page errors', errors.join(' | '));
  await ctx.close(); }

{ const { ctx, page, errors } = await open({ reducedMotion: 'reduce' });
  for (const id of IDS.map(i => '#' + i)) { await page.evaluate(s => document.querySelector(s).scrollIntoView(), id); await page.waitForTimeout(60); }
  for (const b of ['.fold button', '.ribs button:nth-child(3)', '.trail .softbtn', '.hands button:nth-child(2)', '#s-check li:nth-child(2) button', '#s-loot .chest-btn']) await page.click(b); await page.waitForTimeout(200);
  const anims = await page.evaluate(() => document.getAnimations().map(a => a.animationName || a.constructor.name));
  ok(anims.length === 0, 'with reduced motion nothing animates, even after using every control', anims.slice(0, 5).join(', '));
  const shown = await page.$eval('#s-loot .loot-item', e => getComputedStyle(e).opacity);
  ok(shown === '1', `with reduced motion the loot prize still shows (opacity ${shown})`);
  const typed = await page.$eval('#s-dialogue .type [aria-hidden]', e => e.textContent.length);
  ok(typed > 40, 'with reduced motion the dialogue shows its whole sentence at once');
  ok(errors.length === 0, 'no page errors with reduced motion', errors.join(' | '));
  await ctx.close(); }

{ const { ctx, page } = await open({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(over <= 0, `no sideways scroll on a 390 px phone (overflow ${over}px)`);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  ok(bg === 'rgb(29, 23, 32)', `dark mode follows the system (body ${bg})`);
  await ctx.close(); }

await browser.close();
process.exit(failed ? 1 : 0);
