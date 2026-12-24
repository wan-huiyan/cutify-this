// Headless-browser smoke test for the sparkle-that-page slider buddy (slider_buddy.js): attaches to real range inputs and
// <progress>, stays under the pointer from end to end, is held / whees / gets dizzy / lands, shows the right face for the value, keeps the
// keyboard, events, forms and focus working, right-to-left, disabled, odd names, a strict CSP, reduced motion, destroy(), and the gallery page.
// Run: node tests/sparkle_buddy_smoke.mjs      BUDDY_JS=/path/to/copy.js tests another copy, to prove a check can fail.
// Prints one "PASS  name" / "FAIL  name" line per assertion. Exit 0 = all pass, 1 = a FAIL, 2 = Playwright or Chrome missing.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
let chromium;
try { ({ chromium } = await import('playwright')); } catch { console.log('playwright is not installed (run: npm install --prefix tests)'); process.exit(2); }
const EX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../plugins/sparkle-that-page/skills/sparkle-that-page/examples');
const JS = process.env.BUDDY_JS || path.join(EX, 'slider_buddy.js');
const doc = (body, csp) => `<!doctype html><html><head><meta charset="utf-8"><title>t</title>${csp ? `<meta http-equiv="Content-Security-Policy" content="style-src 'self'">` : ''}<link rel="stylesheet" href="/t.css"></head><body>${body}<script src="/slider_buddy.js"></script></body></html>`;
const MAIN = '<p id="top">text</p><form id="f"><input id="a" name="a" type="range" value="0" data-buddy="cat"></form><input id="b" type="range" min="-10" max="10" value="0" data-buddy="frog" data-buddy-moods="sad,hmm,love"><progress id="p" max="50" value="0" data-buddy="chick"></progress><input id="off" type="range" disabled value="40" data-buddy="ghost"><input id="odd" type="range" data-buddy="constructor" data-buddy-moods="nope"><input id="plain" type="range"><table><tr><td id="pad">a wide first cell</td><td><input id="t" type="range" value="50" data-buddy="cat"></td></tr></table><input id="h" type="range" hidden data-buddy="cat"><fieldset disabled><input id="fs" type="range" value="40" data-buddy="ghost"></fieldset><div dir="rtl"><input id="r" type="range" value="0" data-buddy="star"></div>';
const PAGES = { '/scroll': `<!doctype html><meta charset="utf-8"><body style="margin:20px;height:400px"><div id="box" style="margin-top:300px;height:200px;overflow:auto"><div style="height:60px"></div><input id="in" type="range" data-buddy="cat" value="0" style="width:300px"><div style="height:700px"></div></div><script src="/slider_buddy.js"></script>`,
  '/sign': doc('<input id="s1" type="range" value="0" data-buddy="cat" data-buddy-wear="sign" data-buddy-sign="Thanks"><input id="s2" type="range" data-buddy="fox" data-buddy-wear="crown sign"><progress id="s3" max="100" value="0" data-buddy="chick" data-buddy-wear="sign" data-buddy-sign="Done"></progress><input id="s4" type="range" data-buddy="frog" data-buddy-wear="sign" data-buddy-sign="&lt;b&gt;&amp;"><input id="s5" type="range" data-buddy="bear" data-buddy-wear="crown" data-buddy-sign="No">'),
  '/head': '<!doctype html><head><script src="/slider_buddy.js"></script><script>SparkleThatPage.sliderBuddy.destroy()</script></head><body><input type="range" data-buddy="cat">', '/main': doc(MAIN), '/csp': doc(MAIN, true), '/t.css': 'body{margin:20px} input,progress{display:block;width:500px}' };
const server = http.createServer((q, s) => {
  const u = q.url.split('?')[0], f = u === '/slider_buddy.js' ? JS : path.join(EX, path.basename(u));
  if (PAGES[u]) { s.writeHead(200, { 'content-type': u.endsWith('.css') ? 'text/css' : 'text/html' }); return s.end(PAGES[u]); }
  if (!fs.existsSync(f) || !path.extname(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(f).pipe(s);
});
await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL_ = `http://127.0.0.1:${server.address().port}`;
let browser; try { browser = await chromium.launch(); } catch (e) { console.log('no Chromium for Playwright: ' + e.message.split('\n')[0]); process.exit(2); }
let failed = 0; const ok = (c, name, got) => { console.log(`${c ? 'PASS' : 'FAIL'}  buddy: ${name}${c || got === undefined ? '' : ' (got ' + JSON.stringify(got) + ')'}`); if (!c) failed++; };
const open = async (url, o = {}) => { const ctx = await browser.newContext({ viewport: { width: 900, height: 900 }, ...o }), pg = await ctx.newPage(); pg.errs = []; pg.on('pageerror', e => pg.errs.push(e.message));
  await pg.addInitScript(() => { window.csp = 0; document.addEventListener('securitypolicyviolation', () => window.csp++); }); await pg.goto(URL_ + url); await pg.waitForTimeout(150); return pg; };
const at = (pg, id) => pg.evaluate(id => { const i = document.getElementById(id), x = i.nextElementSibling, d = x?.querySelector('.buddy'), r = x?.getBoundingClientRect(), q = i.getBoundingClientRect(); return { on: 'buddyOn' in i.dataset, v: i.value, char: d?.dataset.char, face: d?.dataset.face, cls: d?.className, x: r && r.x + r.width / 2, y: r?.y, w: r?.width, inside: r && r.left >= q.left - 1 && r.right <= q.right + 1 && r.top >= q.top - 1 && r.bottom <= q.bottom + 1, l: q.left, R: q.right }; }, id);

const pg = await open('/main'); let s = await at(pg, 'a');
ok(s.on && s.char === 'cat' && s.face === 'sleepy' && s.inside, 'attaches to a range input, asleep at the low end, inside its box', s);
ok(!(await at(pg, 'plain')).on, 'leaves a slider without data-buddy alone');
ok((await at(pg, 'odd')).char === 'cat' && (await at(pg, 'odd')).face === 'focus', 'an unknown name or mood falls back to the defaults', await at(pg, 'odd'));
await pg.evaluate(() => { window.n = 0; a.addEventListener('input', () => n++); });
const y = s.y + 20; await pg.mouse.move(s.x, y); await pg.mouse.down(); await pg.mouse.move(s.x + 200, y, { steps: 16 }); let h = await at(pg, 'a');
ok(/by-held/.test(h.cls) && Math.abs(h.x - (s.x + 200)) < 6, 'held by the head, it stays under the pointer', h); ok(await pg.evaluate(() => n) > 3, "the input's own events still fire");
for (let k = 0; k < 9; k++) await pg.mouse.move(s.x + 200 + (k % 2 ? -60 : 60), y, { steps: 3 }); ok((await at(pg, 'a')).face === 'dizzy', 'shaken, it gets dizzy', await at(pg, 'a'));
await pg.mouse.up(); await pg.waitForTimeout(1700); h = await at(pg, 'a'); ok(!/by-held/.test(h.cls) && h.face !== 'dizzy', 'let go, it lands and recovers', h);
await pg.mouse.move(h.x, y); await pg.mouse.down(); await pg.mouse.up(); ok((await at(pg, 'a')).face === 'love', 'a click on it is a pat', await at(pg, 'a'));
await pg.waitForTimeout(1400); await pg.focus('#a'); await pg.keyboard.press('End'); await pg.waitForTimeout(60); h = await at(pg, 'a'); ok(h.v === '100' && /by-walk/.test(h.cls) && h.inside, 'the End key works and it walks', h);
await pg.waitForTimeout(400); h = await at(pg, 'a'); ok(h.face === 'party' && !/by-walk/.test(h.cls), 'a party at the top end, standing still', h);
ok(await pg.evaluate(() => getComputedStyle(a).outlineStyle) === 'solid', 'keyboard focus shows a ring');
await pg.evaluate(() => f.reset()); await pg.waitForTimeout(400); h = await at(pg, 'a'); ok(h.v === '0' && h.face === 'sleepy', 'a form reset brings it back', h);
const faces = []; for (const v of [-10, 0, 10]) { await pg.evaluate(v => { b.value = v; SparkleThatPage.sliderBuddy.refresh(b); }, v); faces.push((await at(pg, 'b')).face); } ok(faces.join() === 'sad,hmm,love', 'data-buddy-moods runs from the low end to the high end', faces);
const p0 = await at(pg, 'p'); await pg.evaluate(() => { p.value = 25; }); await pg.waitForTimeout(100); const p1 = await at(pg, 'p'); await pg.evaluate(() => { p.value = 50; }); await pg.waitForTimeout(1100); const p2 = await at(pg, 'p');
ok(p0.face === 'sleepy' && /by-walk/.test(p1.cls) && p2.face === 'party' && p2.x > p0.x + 400, 'a <progress> buddy walks when .value is set and parties at the end', [p0, p1, p2]);
const d0 = await at(pg, 'off'); await pg.mouse.move(d0.x, d0.y + 20); await pg.mouse.down(); await pg.mouse.move(d0.x + 80, d0.y + 20, { steps: 5 }); await pg.mouse.up(); const d1 = await at(pg, 'off'); ok(d1.v === '40' && !/by-held/.test(d1.cls), 'a disabled slider stays put', d1);
const e0 = await at(pg, 'fs'); await pg.mouse.move(e0.x, e0.y + 20); await pg.mouse.down(); await pg.mouse.move(e0.x + 80, e0.y + 20, { steps: 5 }); ok(!/by-held/.test((await at(pg, 'fs')).cls), 'a slider in a disabled fieldset stays put'); await pg.mouse.up();
ok((await at(pg, 't')).inside, 'in a table cell it stands on its own slider', await at(pg, 't'));
ok(await pg.evaluate(() => !document.getElementById('h').offsetWidth && !document.getElementById('h').nextElementSibling.offsetWidth), 'a hidden slider stays hidden, buddy too'); await pg.evaluate(() => { document.getElementById('h').hidden = false; }); await pg.waitForTimeout(150); ok((await at(pg, 'h')).inside, 'shown again, the buddy is on it', await at(pg, 'h'));
const r0 = await at(pg, 'r'); ok(r0.x > r0.R - 60, 'right-to-left: the low end is on the right', r0);
await pg.evaluate(() => { document.getElementById('top').style.height = '120px'; }); await pg.waitForTimeout(150); ok((await at(pg, 'a')).inside, 'it follows when the page above it grows', await at(pg, 'a'));
await pg.evaluate(() => SparkleThatPage.sliderBuddy.destroy()); ok(await pg.evaluate(() => !document.querySelector('.stp-buddy,[data-buddy-on]')), 'destroy() leaves the plain sliders'); await pg.evaluate(() => SparkleThatPage.sliderBuddy.start()); ok((await at(pg, 'a')).on, 'start() brings it back'); ok(!pg.errs.length, 'no page errors', pg.errs);
const c = await open('/csp'); s = await at(c, 'a'); ok(s.inside && s.w === 64 && await c.evaluate(() => window.csp) === 0, "works under style-src 'self' with no violation", [s, await c.evaluate(() => window.csp)]);
const m = await open('/main', { reducedMotion: 'reduce' }); await m.evaluate(() => { p.value = 50; a.value = 100; SparkleThatPage.sliderBuddy.refresh(a); }); await m.waitForTimeout(60);
const run = await m.evaluate(() => document.getAnimations().filter(a => a.effect.getComputedTiming().duration > 20).length); s = await at(m, 'a'); ok(run === 0 && s.face === 'party', 'reduced motion: the face changes, nothing moves', [run, s]);
const g = await open('/buddies.html'); await g.waitForTimeout(300); const gal = await g.evaluate(() => [document.querySelectorAll('#pick button').length, document.querySelectorAll('#moods figure').length, document.querySelectorAll('.stp-buddy').length]);
ok(gal.join() === '40,15,5' && !g.errs.length, 'gallery: 40 buddies, 15 faces, 5 live sliders', [gal, g.errs]); await g.click('#pick button[data-name=frog]'); ok(await g.evaluate(() => hero.nextElementSibling.querySelector('.buddy').dataset.char) === 'frog', 'gallery: picking a buddy puts it on the big slider');
await g.setViewportSize({ width: 390, height: 800 }); await g.waitForTimeout(150); ok(await g.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'gallery: fits a 390 px phone');

// faults found in review, 23 Dec 2026: the character stays with its slider, and stops when told to
const sc = await open('/scroll'), off = (pg, id) => pg.evaluate(id => { const i = document.getElementById(id), r = i.getBoundingClientRect(), b = i.nextElementSibling.getBoundingClientRect(); return [Math.abs(r.bottom - b.bottom - 4), Math.abs(r.left - b.left), getComputedStyle(i.nextElementSibling).visibility]; }, id);
await sc.evaluate(() => { box.scrollTop = 40; }); await sc.waitForTimeout(120); let o = await off(sc, 'in'); ok(o[0] < 2 && o[1] < 2 && o[2] === 'visible', 'inside a scrolled box it moves with its slider', o);
await sc.evaluate(() => { box.scrollTop = 160; }); await sc.waitForTimeout(160); o = await off(sc, 'in'); ok(o[2] === 'hidden', 'scrolled out of that box, it hides', o);
await sc.evaluate(() => { box.insertAdjacentHTML('beforebegin', '<div style="height:150px">new</div>'); box.scrollTop = 0; }); await sc.waitForTimeout(160); o = await off(sc, 'in'); ok(o[0] < 2 && o[2] === 'visible', 'something added above it: it follows', o);
const quiet = await sc.evaluate(async () => { const real = requestAnimationFrame; let n = 0; window.requestAnimationFrame = f => { n++; return real(f); }; await new Promise(r => setTimeout(r, 500)); window.requestAnimationFrame = real; return n; }); ok(quiet === 0, 'at rest it asks for no frames', quiet);
await sc.addScriptTag({ url: '/slider_buddy.js' }); await sc.waitForTimeout(100); ok(await sc.evaluate(() => { const n = document.querySelectorAll('.stp-buddy').length; SparkleThatPage.sliderBuddy.destroy(); return n === 1 && !document.querySelector('.stp-buddy') && !document.querySelector('[data-buddy-on]'); }) && !sc.errs.length, 'loaded twice: one character, and destroy() removes it', sc.errs);
// the words on a held sign: data-buddy-sign, 'Hi' when there are none, kept while it is dragged and at the far end, and no text without a sign
const sn = await open('/sign'), says = () => sn.evaluate(() => [...document.querySelectorAll('[data-buddy]')].map(i => [...i.nextElementSibling.querySelectorAll('.by-hold text')].map(t => t.textContent).join('|')));
let w = await says(); ok(w.join() === 'Thanks,Hi,Done,<b>&,', 'a held sign shows data-buddy-sign, "Hi" without one, and & and < come out as plain letters', w);
const s1 = await at(sn, 's1'); await sn.mouse.move(s1.x, s1.y + 20); await sn.mouse.down(); await sn.mouse.move(s1.x + 200, s1.y + 20, { steps: 8 }); const mid = (await says())[0]; await sn.mouse.up();
await sn.evaluate(() => { s1.value = 100; SparkleThatPage.sliderBuddy.refresh(s1); s3.value = 100; }); await sn.waitForTimeout(900); w = await says(); ok(mid === 'Thanks' && w[0] === 'Thanks' && w[2] === 'Done' && !sn.errs.length, 'the words stay on the sign while it is dragged and at the far end', [mid, w, sn.errs]);
const hd = await open('/head'); ok(await hd.evaluate(() => !document.querySelector('.stp-buddy')), 'in <head>, destroy() before the page is ready means it never starts');
await browser.close(); server.close(); process.exit(failed ? 1 : 0);
