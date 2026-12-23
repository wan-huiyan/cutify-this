// Headless-browser smoke test for the drawn pointer trails (examples/sparkle_trail.js) and their gallery (examples/trails.html).
// For every trail: it draws on a move and on a click, rests (0 animation frames), stays under the cap, detaches on destroy(), raises 0 CSP
// violations, can be seen on a light and a dark page, and draws nothing under reduced motion. Then what each kind promises: prints alternate
// sides and turn with the pointer, ducklings keep their order and stop short of the pointer, creatures never turn upside down, the kitten falls
// asleep, the plane loops. The "glints" palette and twinkle are covered by sparkle_dust_smoke.mjs.
// Run: node tests/sparkle_trails_smoke.mjs   (SPARKLE_ROOT=<dir> serves another copy of the repo, to prove a check can fail)
// Prints one "PASS name" / "FAIL name" line per assertion. Exit 0 = all pass, 1 = a FAIL, 2 = Playwright or Chrome is not available.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.log('playwright is not installed (run: npm install --prefix tests)'); process.exit(2); }

// The library, by hand: adding, renaming or losing a trail must fail here until this list is changed on purpose.
const DUST = ['sparkle', 'star', 'heart', 'pixel', 'fairydust', 'glints'];
const PRINT = ['paws', 'webfeet', 'hops'];
const DRIFT = ['bubbles', 'petals', 'leaves', 'notes', 'dandelion'];
const FOLLOW = ['ducklings', 'train', 'kitten', 'plane', 'yarn', 'ribbon'];
const ALL = [...DUST, ...PRINT, ...DRIFT, ...FOLLOW], TOTAL = 20, SHOWN = ALL.filter(n => n !== 'fairydust');  // retired: it still works on old pages, no picker offers it
const PIECES = { sparkle: 1, star: 1, heart: 1, pixel: 2, fairydust: 1, glints: 2, paws: 1, webfeet: 1, hops: 1, bubbles: 1, petals: 3, leaves: 3, notes: 2, dandelion: 1, ducklings: 3, train: 4, kitten: 4, plane: 2, yarn: 2, ribbon: 1 };

const ROOT = process.env.SPARKLE_ROOT ? path.resolve(process.env.SPARKLE_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EX = '/plugins/sparkle-that-page/skills/sparkle-that-page/examples';
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sparkle-trails-'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
fs.writeFileSync(path.join(TMP, 'bg.css'), 'html,body{margin:0;height:100%}[data-theme=light]{background:#fffdf9}[data-theme=dark]{background:#1c1633}');
fs.writeFileSync(path.join(TMP, 'page.html'), `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><title>trails</title><link rel="icon" href="data:,"><link rel="stylesheet" href="bg.css"></head><body><button>ok</button><script src="${EX}/sparkle_trail.js"></script></body></html>`);

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]), tmp = url.startsWith('/__tmp__/'), base = tmp ? TMP : ROOT;
  const file = path.join(base, path.normalize(tmp ? url.slice(9) : url));
  if (!file.startsWith(base) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  const headers = { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' };
  if (tmp) headers['content-security-policy'] = "default-src 'self'; style-src 'self'; img-src 'self' data:";   // every engine check runs under a strict policy
  res.writeHead(200, headers); fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

let failed = 0, browser;
const report = (ok, name, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' - ' + detail : ''}`); if (!ok) failed++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
try { browser = await chromium.launch({ channel: 'chrome' }); }
catch { try { browser = await chromium.launch(); }
        catch (e) { console.log('no browser available: ' + e.message.split('\n')[0]); server.close(); fs.rmSync(TMP, { recursive: true, force: true }); process.exit(2); } }

const SPY = () => {
  window.__raf = 0; window.__csp = [];
  const o = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { window.__raf++; return o(f); };
  document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
};
const errors = [];
const open = async (url = '/__tmp__/page.html', opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 600 }, ...opts });
  await ctx.addInitScript(SPY);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push('pageerror ' + e.message)); page.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); });
  await page.goto(ORIGIN + url);
  await page.waitForFunction(() => window.SparkleThatPage && window.SparkleThatPage.sparkleTrail);
  return { ctx, page };
};
const wear = (page, name, attrs = {}) => page.evaluate(([n, a]) => {
  const t = SparkleThatPage.sparkleTrail, d = document.documentElement.dataset; t.destroy(); delete d.trailDensity; d.theme = 'light'; d.trail = n; Object.assign(d, a); t.start();
}, [name, attrs]);
const walk = async (page, pts, ms = 8) => { for (const [x, y] of pts) { await page.mouse.move(x, y); await sleep(ms); } };
const line = (x0, y0, x1, y1, n = 24) => [...Array(n + 1)].map((_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
const quiet = page => page.waitForFunction(() => [...document.querySelectorAll('.stp-trail span')].every(s => +s.style.opacity === 0), null, { timeout: 12000 }).then(() => true, () => false);
// every visible piece: where it is and how it is turned, read from the browser's own matrix
const seen = page => page.evaluate(() => [...document.querySelectorAll('.stp-trail span')].filter(s => +s.style.opacity > 0).map(s => {
  const m = new DOMMatrix(s.style.transform || 'none'), kids = [...s.children];
  return { x: m.e, y: m.f, turn: Math.atan2(m.b, m.a) * 57.2958, up: m.d, flip: m.a * m.d - m.b * m.c < 0, pose: kids.findIndex(k => k.style.display === 'block'), html: s.innerHTML.length, w: parseFloat(s.style.width) };
}));

try {
  let { ctx, page } = await open();

  // 1. the library itself
  const lib = await page.evaluate(() => { const t = SparkleThatPage.sparkleTrail; const names = t.variants.concat(t.retired); return { names, shown: t.variants, pieces: Object.fromEntries(names.map(n => [n, t.pieces(n)])) }; });
  report(ALL.length === TOTAL && lib.names.length === TOTAL && ALL.every(n => lib.names.includes(n)) && lib.shown.length === SHOWN.length && !lib.shown.includes('fairydust'), `trails: exactly the ${TOTAL} named trails exist, and the retired one is not offered`, `${lib.names.length}: ${lib.names.join(' ')}`);
  report(JSON.stringify(Object.entries(lib.pieces).sort()) === JSON.stringify(Object.entries(PIECES).sort()), 'trails: every trail has the expected number of drawings', JSON.stringify(lib.pieces));

  // 2. each drawing decodes, can be seen on a light and on a dark page, and no two trails draw the same picture
  const pics = await page.evaluate(async () => {
    const T = SparkleThatPage.sparkleTrail, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), bad = [], faint = [], grey = {};
    c.width = c.height = 40; let n = 0;
    const paint = async (svg, bg) => { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg); await im.decode(); g.fillStyle = bg; g.fillRect(0, 0, 40, 40); const k = Math.min(1, 40 / im.naturalWidth); g.drawImage(im, 20 - im.naturalWidth * k / 2, 20 - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); const d = g.getImageData(0, 0, 40, 40).data, o = []; for (let i = 0; i < 1600; i++) o.push(0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]); return o; };
    for (const name of T.variants.concat(T.retired)) for (let i = 0; i < T.pieces(name); i++) for (const dark of [false, true]) {
      n++; const svg = T.svg(name, dark, i); if (/style=|<text|https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(svg)) bad.push(name + i + ': style, text or link inside');
      try {
        const size = +/width="([\d.]+)/.exec(svg)[1] * +/height="([\d.]+)/.exec(svg)[1], px = await paint(svg, dark ? '#1c1633' : '#fffdf9'), bg = dark ? 28.6 : 253, area = px.filter(v => Math.abs(v - bg) > 45).length;
        if (area < (name === 'fairydust' || name === 'glints' ? 4 : Math.min(20, size * 0.3))) faint.push(`${name}${i} ${dark ? 'dark' : 'light'}: ${area} px`);
        if (!dark && !i) grey[name] = px;
      } catch { bad.push(name + i + ': does not decode'); }
    }
    const N = Object.keys(grey), close = []; let worst = [1e9, ''];
    N.forEach((a, i) => N.slice(i + 1).forEach(b => { const d = grey[a].filter((v, q) => Math.abs(v - grey[b][q]) > 45).length; if (d < worst[0]) worst = [d, a + ' / ' + b]; if (d < 40) close.push(`${a} / ${b} ${d}`); }));
    return { n, bad, faint, close, worst };
  });
  report(pics.n === 2 * Object.values(PIECES).reduce((a, b) => a + b) && !pics.bad.length, 'trails: every drawing decodes on its own, with no inline style, font or link', `${pics.n} pictures ${pics.bad.slice(0, 4).join('; ')}`);
  report(!pics.faint.length, 'trails: every drawing stands out from a light page and from a dark page at real size', pics.faint.slice(0, 5).join('; '));
  report(!pics.close.length, 'trails: no two trails look alike in grey at real size (at least 40 of 1600 pixels apart)', `closest ${pics.worst[1]}, ${pics.worst[0]} px ${pics.close.join('; ')}`);

  // 3. each trail for real: draws on a move, stays under the cap, rests, wakes on a click, detaches
  //    (four windows side by side: each trail has to be waited out twice)
  const results = {}, queue = ALL.slice();
  const lane = async () => { const { ctx, page } = await open(); for (let name; (name = queue.shift());) {
    await wear(page, name);
    const cap = await page.evaluate(() => document.querySelectorAll('.stp-trail span').length);
    await walk(page, line(120, 200, 620, 340, 30)); const moving = (await seen(page)).length;
    const rested = await quiet(page); await sleep(500);
    await page.evaluate(() => { window.__raf = 0; }); await sleep(500);
    const idle = await page.evaluate(() => window.__raf);
    await page.mouse.click(620, 340); await sleep(250); const clicked = (await seen(page)).length;
    await quiet(page);
    await page.evaluate(() => { SparkleThatPage.sparkleTrail.destroy(); window.__raf = 0; });
    await walk(page, line(100, 100, 300, 200, 6)); await page.mouse.click(300, 200); await sleep(60);
    const after = await page.evaluate(() => [window.__raf, document.querySelectorAll('.stp-trail').length]);
    const most = DUST.includes(name) ? 80 : 43;
    results[name] = [moving > 0 && cap <= most && rested && idle === 0 && clicked > 0 && after[0] === 0 && after[1] === 0, `trails: ${name} draws on a move and on a click, rests, and leaves nothing after destroy()`,
      `${moving} moving, ${clicked} on click, ${cap} spans, ${idle} idle frames, after destroy ${after}`];
  } const v = await page.evaluate(() => window.__csp); if (v.length) errors.push('csp ' + v[0]); await ctx.close(); };
  await Promise.all([lane(), lane(), lane(), lane()]);
  for (const name of ALL) report(...(results[name] || [false, `trails: ${name} was not checked`]));

  // 4. prints: left, right, left, right, and turned the way the pointer goes
  await wear(page, 'paws'); await walk(page, line(100, 300, 500, 300, 40), 4); let p = (await seen(page)).sort((a, b) => a.x - b.x);
  const sides = p.map(q => Math.sign(q.y - 300)), alternate = sides.every((s, i) => s !== 0 && (!i || s !== sides[i - 1]));
  report(p.length >= 8 && alternate && p.every(q => Math.abs(q.turn - 90) < 3), 'trails: paw prints alternate left and right and point right when the pointer goes right', `${p.length} prints, sides ${sides.join('')}, turned ${[...new Set(p.map(q => Math.round(q.turn)))]}`);
  await wear(page, 'paws'); await walk(page, line(300, 500, 300, 100, 40), 4); p = await seen(page);
  report(p.length >= 8 && p.every(q => Math.abs(q.turn) < 3), 'trails: paw prints point up when the pointer goes up', `${p.length} prints, turned ${[...new Set(p.map(q => Math.round(q.turn)))]}`);
  await wear(page, 'paws'); await page.mouse.move(100, 300); await sleep(60); await page.mouse.move(270, 300); await sleep(120); p = (await seen(page)).sort((a, b) => a.x - b.x);
  const gaps = p.slice(1).map((q, i) => q.x - p[i].x);
  report(p.length === 7 && gaps.every(g => Math.abs(g - 22) < 1.5), 'trails: one 170 px jump still leaves evenly spaced prints, no hole', `${p.length} prints, gaps ${gaps.map(Math.round)}`);
  const count = async density => { await wear(page, 'paws', density ? { trailDensity: density } : {}); await page.mouse.move(100, 300); await sleep(60); await page.mouse.move(180, 300); await sleep(120); return (await seen(page)).length; };
  const sparse = await count(''), storm = await count('storm');
  report(sparse === 3 && storm === 7, 'trails: storm doubles the prints over the same 80 px', `${sparse} sparse, ${storm} storm`);

  // 5. drifters go the way they should: bubbles, notes and seeds rise, petals and leaves fall
  for (const [name, dir] of [['bubbles', -1], ['notes', -1], ['dandelion', -1], ['petals', 1], ['leaves', 1]]) {
    await wear(page, name); await walk(page, line(200, 300, 600, 300, 20), 4); await sleep(700);
    p = await seen(page); const mean = p.reduce((s, q) => s + q.y, 0) / (p.length || 1) - 300;
    report(p.length > 3 && mean * dir > 4, `trails: ${name} ${dir < 0 ? 'rise' : 'fall'}`, `${p.length} pieces, ${mean.toFixed(0)} px on average`);
  }

  // 6. followers: the row keeps its order, stops short of the pointer, faces the way it goes and is never upside down
  await wear(page, 'ducklings'); await walk(page, line(150, 300, 650, 300, 40)); await sleep(900);
  const right = await seen(page); await walk(page, line(650, 300, 200, 300, 40)); await sleep(900); const back = await seen(page);
  const xs = a => a.map(q => Math.round(q.x));
  report(right.length === 3 && right[0].x > right[1].x && right[1].x > right[2].x && 650 - right[0].x > 20 && !right.some(q => q.flip), 'trails: ducklings stand in a row behind a pointer that went right, at least 20 px short of it', `x ${xs(right)}`);
  report(back.length === 3 && back[0].x < back[1].x && back[1].x < back[2].x && back[0].x - 200 > 20 && back.every(q => q.flip), 'trails: going back left, the same row turns round and faces left', `x ${xs(back)}`);
  let tipped = 0, looks = 0;
  for (const name of ['ducklings', 'train', 'kitten']) {
    await wear(page, name);
    for (let i = 0; i <= 60; i++) { await page.mouse.move(450 + 200 * Math.cos(i / 8), 300 + 200 * Math.sin(i / 8)); await sleep(8); if (i > 10 && i % 4 === 0) for (const q of await seen(page)) if (q.w > 20) { looks++; if (q.up <= 0) tipped++; } }
  }
  report(looks > 40 && tipped === 0, 'trails: led round in circles, ducklings, train and kitten are never upside down', `${tipped} of ${looks} looks`);
  await wear(page, 'kitten'); await walk(page, line(150, 300, 550, 300, 40)); const run = (await seen(page))[0].pose;
  await page.waitForFunction(() => document.querySelector('.stp-trail span[data-piece]') && [...document.querySelectorAll('.stp-trail span')].some(s => s.children[3] && s.children[3].style.display === 'block' && +s.style.opacity > 0), null, { timeout: 8000 }).catch(() => {});
  const nap = (await seen(page))[0]; await page.evaluate(() => { window.__raf = 0; }); await sleep(300); const napFrames = await page.evaluate(() => window.__raf);
  report(run < 2 && nap && nap.pose === 3 && napFrames === 0, 'trails: the kitten runs, then curls up asleep without using any animation frames', `pose ${run} then ${nap && nap.pose}, ${napFrames} frames`);
  await wear(page, 'plane'); await walk(page, line(150, 300, 550, 300, 40)); await sleep(700);
  await page.mouse.click(550, 300); const ys = []; for (let i = 0; i < 24; i++) { ys.push(...(await seen(page)).filter(q => q.w > 20).map(q => q.y)); await sleep(30); }
  report(Math.min(...ys) < 300 - 30 && Math.abs(ys.at(-1) - 300) < 6, 'trails: a click makes the plane loop up and come back', `highest ${(300 - Math.min(...ys)).toFixed(0)} px, ends ${(300 - ys.at(-1)).toFixed(0)} px off`);

  // 7. colours: single-colour pieces, notes and ribbon take the page's tokens; ducklings do not
  const paint = async name => { await wear(page, name); await page.evaluate(() => document.documentElement.style.setProperty('--stp-c1', 'rgb(1, 2, 3)')); await wear(page, name); await walk(page, line(200, 300, 500, 300, 12)); const c = await page.evaluate(() => [...new Set([...document.querySelectorAll('.stp-trail span')].filter(s => +s.style.opacity > 0).map(s => s.style.color))]); await page.evaluate(() => document.documentElement.style.removeProperty('--stp-c1')); return c; };
  const tok = { heart: await paint('heart'), notes: await paint('notes'), ribbon: await paint('ribbon'), ducklings: await paint('ducklings'), paws: await paint('paws') };
  report(['heart', 'notes', 'ribbon'].every(n => tok[n].length === 1 && tok[n][0] === 'rgb(1, 2, 3)') && ['ducklings', 'paws'].every(n => tok[n].length && !tok[n].includes('rgb(1, 2, 3)')), 'trails: heart, notes and ribbon take --stp-c1; ducklings and paws keep their own colours', JSON.stringify(tok));
  await wear(page, 'paws'); await walk(page, line(100, 300, 300, 300, 10)); const inkL = await page.evaluate(() => [...document.querySelectorAll('.stp-trail span')].find(s => +s.style.opacity > 0).style.color);
  await wear(page, 'paws', { theme: 'dark' }); await walk(page, line(100, 300, 300, 300, 10)); const inkD = await page.evaluate(() => [...document.querySelectorAll('.stp-trail span')].find(s => +s.style.opacity > 0).style.color);
  report(inkL !== inkD, 'trails: paw prints are a different colour on a dark page', `${inkL} / ${inkD}`);

  // 8. odd input: unknown names fall back, a keyboard click (no place) draws nothing
  const odd = await page.evaluate(() => ['constructor', '__proto__', 'nope'].map(n => { const t = SparkleThatPage.sparkleTrail; t.destroy(); document.documentElement.dataset.trail = n; t.start(); const ok = document.querySelectorAll('.stp-trail span').length === 80 && t.svg(n) === t.svg('sparkle'); t.destroy(); return ok; }));
  report(odd.every(Boolean), 'trails: unknown names (constructor, __proto__, nope) fall back to sparkle', odd.join());
  await wear(page, 'ducklings'); await page.focus('button'); await page.keyboard.press('Enter'); await sleep(200);
  report((await seen(page)).length === 0, 'trails: pressing Enter on a button draws nothing in the corner');
  const csp = await page.evaluate(() => { const n = window.__csp.slice(); document.body.setAttribute('style', 'color:red'); return n; }); await sleep(50);
  const control = await page.evaluate(() => window.__csp.length);
  report(csp.length === 0 && control === 1, "trails: every check above ran under style-src 'self' with 0 violations (and the control inline style is blocked)", `${csp.length} violations, control ${control}`);
  await ctx.close();
  const engineErrors = errors.filter(e => !/Content Security Policy/.test(e)); report(engineErrors.length === 0, 'trails: no page errors', engineErrors.slice(0, 3).join('; ')); errors.length = 0;

  // 9. reduced motion and touch: no layer for any trail, but svg() still draws
  for (const [what, opts] of [['reduced motion', { reducedMotion: 'reduce' }], ['touch', { hasTouch: true, isMobile: true }]]) {
    const o = await open('/__tmp__/page.html', opts);
    const r = await o.page.evaluate(names => { const t = SparkleThatPage.sparkleTrail; let layers = 0, stills = 0; names.forEach(n => { t.destroy(); document.documentElement.dataset.trail = n; t.start(); layers += document.querySelectorAll('.stp-trail').length; stills += /^<svg /.test(t.svg(n)) ? 1 : 0; }); return [layers, stills]; }, ALL);
    report(r[0] === 0 && r[1] === TOTAL, `trails ${what}: no trail starts, and every still is available`, `${r[0]} layers, ${r[1]} stills`); await o.ctx.close();
  }

  // 10. the gallery
  ({ ctx, page } = await open(EX + '/trails.html', { viewport: { width: 1200, height: 900 }, colorScheme: 'light', permissions: ['clipboard-read', 'clipboard-write'] }));
  const gal = await page.evaluate(async () => { const im = [...document.images]; await Promise.all(im.map(i => i.decode().catch(() => {}))); return { names: [...document.querySelectorAll('[data-name]')].map(n => n.dataset.name), broken: im.filter(i => !i.naturalWidth).length, imgs: im.length, count: document.getElementById('count').textContent, briefs: [...document.querySelectorAll('.brief2')].filter(b => !b.textContent).length, more: !!document.getElementById('more') }; });
  report(gal.names.length === SHOWN.length && SHOWN.every(n => gal.names.includes(n)) && gal.count === String(SHOWN.length) && !gal.more && !gal.briefs, `gallery: one described card for each of the ${SHOWN.length} trails`, `${gal.names.length} cards, says ${gal.count}`);
  report(gal.imgs > SHOWN.length * 3 && gal.broken === 0, 'gallery: every picture loads', `${gal.imgs} pictures, ${gal.broken} broken`);
  await page.hover('[data-name=train]'); await page.mouse.move(400, 500); await walk(page, line(400, 500, 700, 500, 10));
  await page.hover('[data-name=paws]'); const worn = await page.evaluate(() => [document.documentElement.dataset.trail, document.getElementById('wear-name').textContent, document.querySelectorAll('.card.is-worn').length, document.querySelectorAll('.stp-trail').length]);
  report(worn[0] === 'paws' && worn[1] === 'paws' && worn[2] === 1 && worn[3] === 1, 'gallery: pointing at a card wears that trail, one at a time', worn.join());
  await page.focus('[data-name=kitten]'); report(await page.evaluate(() => document.documentElement.dataset.trail) === 'kitten', 'gallery: tabbing to a card wears it too');
  await page.click('[data-name=yarn] .copy'); await sleep(100);
  const clip = await page.evaluate(() => navigator.clipboard.readText()); report(clip === '<html data-trail="yarn">', 'gallery: Copy copies the attribute', clip);
  const before = await page.getAttribute('#wear img', 'src'); await page.hover('[data-name=paws]'); const lightPic = await page.getAttribute('#wear img', 'src');
  await page.click('#theme'); await page.hover('[data-name=paws]'); const darkPic = await page.getAttribute('#wear img', 'src');
  await page.reload(); const kept = await page.evaluate(() => document.documentElement.dataset.theme);
  report(before !== lightPic && lightPic !== darkPic && kept === 'dark', 'gallery: the dark switch redraws the pictures and is remembered', `after reload ${kept}`);
  report(errors.length === 0, 'gallery: no console or page errors', errors.slice(0, 3).join('; '));
  await ctx.close();
  ({ ctx, page } = await open(EX + '/trails.html', { viewport: { width: 375, height: 700 }, hasTouch: true, isMobile: true }));
  const phone = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth, !document.getElementById('hint').hidden, document.querySelectorAll('.stp-trail').length]);
  report(phone[0] <= 375 && phone[2] && phone[3] === 0, 'gallery: no sideways scroll at 375 px, and a phone is told why nothing follows', phone.join()); await ctx.close();
  ({ ctx, page } = await open(EX + '/trails.html', { reducedMotion: 'reduce' }));
  const hint = await page.textContent('#hint'); report(/reduced motion/.test(hint) && await page.evaluate(() => !document.querySelector('.stp-trail')), 'gallery: with reduced motion it says so and nothing moves', hint); await ctx.close();
} catch (e) {
  report(false, 'sparkle trails smoke test ran to the end', String(e.message || e).split('\n')[0]);
} finally {
  await browser.close(); server.close(); fs.rmSync(TMP, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
