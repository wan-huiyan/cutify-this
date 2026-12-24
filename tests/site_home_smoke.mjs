// site/index.html shows every element of the bundle. Chromium runs every check; Firefox and Safari's engine (WebKit) run
// the "does it work here" ones when Playwright has them. Exit 0 = pass, 1 = fail, 2 = Playwright or Chromium is missing.
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
let pw; try { pw = await import('playwright'); } catch { console.log('Playwright not installed'); process.exit(2); }
const ROOT = path.resolve(import.meta.dirname, '..'), P = path.join(ROOT, 'plugins');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.css': 'text/css', '.webp': 'image/webp' };
const server = http.createServer(async (q, r) => { try { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), d = await readFile(f); r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'text/plain' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = `http://127.0.0.1:${server.address().port}/site/index.html`;
let bad = 0; const ok = (good, what, got = '') => { if (!good) bad++; console.log(`${good ? 'PASS' : 'FAIL'}  home: ${what}${good || got === '' ? '' : ` (got ${typeof got === 'string' ? got : JSON.stringify(got)})`}`); };

async function open(browser, opts, errs) {
  const p = await browser.newPage(opts);
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() > 399) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(URL_); await p.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 20000 }); return p;
}
const names = (p, id) => p.$$eval(`#${id} .tile`, l => l.map(b => b.dataset.name));
const RUNNING = { wands: () => document.documentElement.classList.contains('stp-wand'), trails: () => !!document.querySelector('.stp-trail'), confetti: () => !!document.querySelector('canvas.stp-confetti'), floaters: () => !!document.querySelector('canvas.stp-floaters'), scroll: () => !!document.querySelector('[data-stp-scroll]') };
// the darkest thing each still picture draws must stand out from its card
const FAINT = () => [...document.querySelectorAll('#confetti canvas,#floaters canvas')].filter(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 150) n++; return n < 12; }).map(c => c.closest('.tile').dataset.name);

try {
  await Promise.all(['chromium', 'firefox', 'webkit'].map(async engine => {
    let b; try { b = await pw[engine].launch(); } catch (e) { if (engine === 'chromium') { console.log('no Chromium for Playwright: ' + e.message.split('\n')[0]); process.exit(2); } console.log(`${engine} is not installed for Playwright: left out`); return; }
    const errs = [], p = await open(b, { viewport: { width: 1280, height: 900 }, colorScheme: 'light' }, errs);
    const faint = await p.evaluate(FAINT); ok(!faint.length, `${engine}: every confetti and floater picture is clearly drawn`, faint);
    const row = await p.$$eval('#line svg', l => { const y = document.getElementById('line').getBoundingClientRect().bottom; return l.map(s => { const r = s.getBoundingClientRect(); return [Math.round(r.width), Math.round(y - r.bottom)]; }); }); ok(row.length > 4 && row.every(([w, gap]) => w > 40 && w < 130 && gap >= 0 && gap < 20), `${engine}: the characters under the heading stand on their line`, row.slice(0, 3));
    const off = []; for (const [id, name] of [['wands', 'paw'], ['trails', 'ducklings'], ['confetti', 'cookie'], ['floaters', 'jellyfish'], ['scroll', 'bear']]) { await p.click(`#${id} [data-name="${name}"]`); await p.waitForFunction(RUNNING[id], null, { timeout: 5000 }).catch(() => off.push(id)); }
    ok(!off.length, `${engine}: tapping a wand, a trail, confetti, a floater and a scroll companion starts each one`, off);
    await p.click('#tabs [data-name="pixel_fox"]'); ok(await p.evaluate(() => document.querySelector('link[rel=icon]').href.endsWith('/pixel_fox.svg')), `${engine}: tapping a tab icon moves it into the browser tab`);
    await p.click('#stop'); await p.waitForFunction(() => !document.querySelector('canvas.stp-confetti,canvas.stp-floaters,[data-stp-scroll],.stp-trail,.stp-wand') && document.getElementById('bar').hidden, null, { timeout: 5000 }).then(() => ok(true, `${engine}: one button turns everything off`), () => ok(false, `${engine}: one button turns everything off`));
    const face = () => p.$eval('#buddies [data-name="panda"] .buddy', x => x.dataset.face), was = await face(); await p.click('#buddies [data-name="panda"]'); ok(was === 'happy' && await face() !== 'happy', `${engine}: tapping a buddy changes its face`);
    ok(!errs.length, `${engine}: no errors and no missing files`, errs.slice(0, 4));

    if (engine === 'chromium') {
      // nothing is left out: compare each shelf with the code or the folder it comes from
      const api = await p.evaluate(async () => { const m = await import('./sparkle-bridge.js'), g = async k => m.loadArt(k), A = AdoptThatBuddy, s = await g('scroll'); return { buddies: A.buddies, faces: A.moods, clothes: [...A.wear, ...A.hold], wands: (await g('cursor')).families, trails: (await g('trail')).variants, confetti: (await g('confetti')).families, floaters: (await g('floaters')).families, scroll: [...s.mascots, ...s.families.filter(f => f !== 'mascot')] }; });
      const readme = await readFile(path.join(ROOT, 'README.md'), 'utf8'), pieces = path.join(P, 'pop-that-readme/skills/pop-that-readme/examples/pieces');
      api.tabs = [...new Set([...readme.matchAll(/cutify-that-tab\/examples\/([a-z_]+)\.svg/g)].map(m => m[1]))];
      api.slides = [...(await readFile(path.join(P, 'inspire-that-deck/skills/inspire-that-deck/examples/gallery.html'), 'utf8')).matchAll(/<article class="spec" id="s-([a-z]+)"/g)].map(m => m[1]);
      api.readme = (await Promise.all(['dividers', 'badges', 'banners'].map(d => readdir(path.join(pieces, d))))).flat().filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4));
      for (const [id, want] of Object.entries(api)) { const got = await names(p, id), miss = want.filter(n => !got.includes(n)), extra = got.filter(n => !want.includes(n)); ok(want.length > 9 && !miss.length && !extra.length && got.length === want.length, `the ${id} shelf holds all ${want.length}`, { miss, extra }); }
      const counts = await p.$$eval('main section', l => l.filter(s => +s.querySelector('h2 b').textContent !== s.querySelectorAll('.tile').length).map(s => s.id)); ok(!counts.length, 'the number beside each heading is the number of tiles', counts);
      const files = await p.evaluate(async () => (await Promise.all([...document.querySelectorAll('main img[src]:not([src^="data:"])')].map(async i => (await fetch(i.src)).ok ? '' : i.src))).filter(Boolean)); ok(!files.length, 'every picture file exists', files.slice(0, 3));
      const small = await p.$$eval('button,main a,nav a', l => l.filter(e => e.getBoundingClientRect().height && e.className === 'tile' && (e.getBoundingClientRect().height < 44 || e.getBoundingClientRect().width < 44)).length); ok(!small, 'every tile is at least 44 px, big enough for a thumb', small);
      await p.close();
      const e2 = [], ph = await open(b, { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, colorScheme: 'dark' }, e2);
      ok(await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.dataset.theme === 'dark'), 'phone: follows dark mode and never scrolls sideways');
      await ph.tap('#wands [data-name="star"]'); await ph.waitForTimeout(400); ok(/needs a mouse/.test(await ph.textContent('#now')), 'phone: a wand says it needs a mouse, and does not seem broken'); await ph.close();
      const e3 = [], q = await open(b, { viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }, e3); await q.click('#floaters [data-name="ghosts"]'); await q.waitForTimeout(400);
      ok(/less motion/.test(await q.textContent('#now')) && !await q.$('canvas.stp-floaters'), 'reduced motion: a floater stays still and the page says why'); ok(!e2.length && !e3.length, 'phone and reduced motion: no errors', [...e2, ...e3].slice(0, 3)); await q.close();
    }
    await b.close();
  }));
} catch (e) { ok(false, 'the test ran to the end', e.message.split('\n')[0]); }
server.close(); process.exit(bad ? 1 : 0);
