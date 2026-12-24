// "Copy my setup" and the Extras on site/index.html: the copied lines, pasted into a blank page, must start what the visitor
// switched on, with the same settings. Chromium runs every check; Firefox and WebKit run the "does it work here" ones when
// Playwright has them. ENGINES=webkit runs one only.
// Exit 0 = pass, 1 = fail, 2 = Playwright or Chromium is missing.
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
let pw; try { pw = await import('playwright'); } catch { console.log('Playwright not installed'); process.exit(2); }
const ROOT = process.env.SITE_ROOT || path.resolve(import.meta.dirname, '..'), P = path.join(ROOT, 'plugins'), SPARKLE = path.join(P, 'sparkle-that-page/skills/sparkle-that-page'), TAB = path.join(P, 'cutify-that-tab/skills/cutify-that-tab/examples');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.css': 'text/css', '.webp': 'image/webp' };
let blank = '';   // the visitor's own page, with the copied lines in it
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), n = u.replace('/static/', '');
  const f = u.startsWith('/static/') ? [path.join(SPARKLE, 'examples', n), path.join(TAB, n)].find(existsSync) : path.join(ROOT, u);
  if (u === '/blank.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(blank); }
  try { const d = readFileSync(f); r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'text/plain' }); r.end(d); } catch { r.writeHead(404); r.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;
let bad = 0; const ok = (good, what, got = '') => { if (!good) bad++; console.log(`${good ? 'PASS' : 'FAIL'}  setup: ${what}${good || got === '' ? '' : ` (got ${typeof got === 'string' ? got : JSON.stringify(got)})`}`); };

async function open(browser, opts = {}, errs = [], init) {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light', ...opts }), p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() > 399) errs.push(r.status() + ' ' + r.url()); });
  if (init) await p.addInitScript(init);
  await p.goto(ORIGIN + '/site/index.html'); await p.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 20000 }); return p;
}
const tap = (p, shelf, name) => p.click(`#${shelf} [data-name="${name}"]`);
const code = p => p.textContent('#code'), told = p => p.textContent('#now');
const until = (p, fn, arg) => p.waitForFunction(fn, arg, { timeout: 5000 }).then(() => true, () => false);
// what is running: the live effects and every data-* setting they read
const STATE = () => { const S = window.SparkleThatPage || {}, d = { ...document.documentElement.dataset }; for (const k of ['ready', 'theme']) delete d[k];
  return { running: Object.keys(S).sort(), settings: Object.fromEntries(Object.entries(d).sort()), icon: document.querySelector('link[rel=icon]').href.split('/').pop(), trim: [...document.styleSheets].some(s => /cute_chrome/.test(s.href || '')), drawn: ['.stp-trail', 'canvas.stp-confetti', 'canvas.stp-floaters', '[data-stp-scroll]', '[data-sound-icon]'].filter(q => document.querySelector(q)) }; };
const EVERYTHING = [['wands', 'paw'], ['trails', 'sparkle'], ['confetti', 'cookie'], ['floaters', 'dust'], ['scroll', 'bear'], ['tabs', 'pixel_fox'], ['extras', 'speaker'], ['extras', 'magic'], ['extras', 'peekaboo'], ['extras', 'pastel'], ['extras', 'sun and moon']];

try {
  await Promise.all((process.env.ENGINES || 'chromium firefox webkit').split(' ').map(async engine => {
    let b; try { b = await pw[engine].launch(); } catch (e) { if (engine === 'chromium') { console.log('no Chromium for Playwright: ' + e.message.split('\n')[0]); process.exit(2); } console.log(`${engine} is not installed for Playwright: left out`); return; }
    const errs = [], p = await open(b, engine === 'chromium' ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}, errs);
    ok(await p.isDisabled('#copy') && /Nothing is switched on/.test(await code(p)), `${engine}: with nothing on there is nothing to copy, and the page says so`);

    // switch on one of everything, change the colours and the trail, paste the lines into a blank page
    for (const [s, n] of EVERYTHING) await tap(p, s, n);
    const dense = await code(p); ok(/data-trail-density="storm"/.test(dense) && !/data-palette/.test(dense), `${engine}: the dense trail you see is the one you copy, and no colours are named until you choose some`);
    await p.selectOption('#palette', 'neon'); await p.selectOption('#density', 'sparse');
    await until(p, () => ['fairyCursor', 'sparkleTrail', 'clickConfetti', 'ambientFloaters', 'scrollIndicator', 'sounds', 'secretWord', 'tabPeekaboo', 'skySwitch'].every(k => window.SparkleThatPage[k]) && !document.documentElement.dataset.trailDensity); await p.waitForTimeout(500);
    const live = await p.evaluate(STATE), lines = await code(p), got = [];
    const html = /^<html([^>]*)>$/m.exec(lines), head = /<!-- Inside the head: -->\n([\s\S]*?)\n<!-- Just/.exec(lines), body = lines.match(/^<script src=.*$/gm);
    blank = `<!doctype html><html${html?.[1]}><head><meta charset="utf-8"><title>mine</title>${head?.[1]}</head><body><p style="height:300vh">my page</p>${body?.join('')}</body></html>`;
    const mine = await p.context().newPage(); mine.on('pageerror', e => got.push(e.message)); mine.on('response', r => { if (r.status() > 399) got.push(r.url()); });
    await mine.goto(ORIGIN + '/blank.html'); await mine.waitForTimeout(400); const there = await mine.evaluate(STATE);
    ok(live.running.length === 9 && live.drawn.length === 5 && live.trim && live.settings.palette === 'neon' && JSON.stringify(there) === JSON.stringify(live) && !got.length, `${engine}: the copied lines start the same effects on a blank page, with the same settings, icon and trim`, { live, there, got });
    await mine.close();

    await p.click('#stop'); const off = await until(p, () => { const S = window.SparkleThatPage; return !document.querySelector('.stp-trail,.stp-confetti,.stp-floaters,[data-stp-scroll],[data-sound-icon],#trim') && Object.keys(S).join() === 'skySwitch'; });
    ok(off && await p.isDisabled('#copy') && await p.isHidden('#bar') && !(await p.$$('.tile[aria-pressed="true"]')).length && await p.evaluate(() => document.documentElement.dataset.theme === 'light' && !document.documentElement.dataset.palette && !document.getElementById('palette').value && !document.getElementById('density').value), `${engine}: Turn off stops the extras too, empties the setup, and puts the colours and the light page back`, await p.evaluate(STATE));

    // each extra, on its own
    const dark = () => p.evaluate(() => document.documentElement.dataset.theme), was = await dark();
    await tap(p, 'extras', 'sun and moon'); const flipped = await dark(), sky = await code(p); await tap(p, 'extras', 'sun and moon');
    ok(was !== flipped && await dark() === was && sky.includes('sky_switch.js') && sky.includes('localStorage.getItem("stp:theme")'), `${engine}: the sun and moon tile flips the page and back, and its lines carry the no-flash part`, [was, flipped]);
    await p.click('#theme'); ok(await dark() !== was && await p.isHidden('#bar'), `${engine}: the Light / dark button still works, and is not part of the setup`); await p.click('#theme');
    await tap(p, 'extras', 'peekaboo'); await until(p, () => window.SparkleThatPage.tabPeekaboo);
    const title = await p.evaluate(() => { const t = document.title, seen = h => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); return document.title; }; return [t, seen(true), seen(false)]; });
    ok(/come back/.test(title[1]) && title[0] === title[2], `${engine}: the tab says "come back" while you are away, then its own name again`, title); await tap(p, 'extras', 'peekaboo');
    await tap(p, 'extras', 'magic'); await until(p, () => /secret party/i.test(document.querySelector('.stp-toast')?.textContent || '')); await until(p, () => !document.querySelector('.stp-toast').textContent);
    await p.keyboard.type('magic'); ok(await until(p, () => /found the secret/i.test(document.querySelector('.stp-toast')?.textContent || '')), `${engine}: once the secret word is on, typing it throws the party`); await tap(p, 'extras', 'magic');
    ok(await until(p, () => !window.SparkleThatPage.secretWord && !window.SparkleThatPage.tabPeekaboo) && await p.isHidden('#bar'), `${engine}: a second tap switches an extra off`);

    // the clipboard says no: the lines are selected, so one key press copies them
    await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('blocked')) }, configurable: true }); document.execCommand = () => false; });
    await tap(p, 'wands', 'moon'); await p.click('#copybar'); await until(p, () => /Selected/.test(document.getElementById('now').textContent));
    const sel = await p.evaluate(() => getSelection().toString().replace(/\s+/g, ' ').trim()), want = (await code(p)).replace(/\s+/g, ' ').trim();
    ok(sel === want && /Ctrl\+C/.test(await told(p)), `${engine}: with the clipboard blocked, the lines are selected and the page says which keys to press`, sel.slice(0, 80));
    ok(!errs.length, `${engine}: no errors and no missing files`, errs.slice(0, 4));

    if (engine === 'chromium') {
      const q = await open(b, { permissions: ['clipboard-read', 'clipboard-write'] }, errs, () => { window.__ac = 0; const A = window.AudioContext; window.AudioContext = class extends A { constructor() { super(); window.__ac++; } }; });
      await tap(q, 'wands', 'wizard'); await q.click('#copybar'); await until(q, () => /Copied/.test(document.getElementById('now').textContent));
      const one = await q.evaluate(() => navigator.clipboard.readText());
      ok(one === await code(q) && /data-wand="wizard"/.test(one) && (one.match(/<script/g) || []).length === 1 && !/data-(trail|confetti|floaters|scroll|palette)/.test(one), 'one wand copies one script and nothing else', one);
      ok(await until(q, () => /wizard wand/.test(document.getElementById('now').textContent)), 'after "Copied" the bar goes back to saying what is on');
      const quiet = await q.evaluate(() => window.__ac); await tap(q, 'extras', 'speaker'); const loud = await until(q, () => window.SparkleThatPage.sounds?.enabled() && window.__ac === 1);
      ok(quiet === 0 && loud, 'nothing makes a sound until the speaker tile is tapped', quiet);
      await q.click('#speaker'); ok(await until(q, () => /Sounds are off/.test(document.getElementById('now').textContent)) && !await q.evaluate(() => window.SparkleThatPage.sounds.enabled()), 'the speaker in the bar mutes, and says so');
      const doors = await q.$$eval('section .row > a, #extras a.tile', l => l.map(a => a.href)), shut = []; for (const u of doors) if (u.startsWith(ORIGIN) && !(await q.request.get(u)).ok()) shut.push(u); ok(doors.length > 10 && !shut.length, 'every shelf links to a gallery that opens', shut);
      await q.selectOption('#palette', 'neon'); await q.goto(ORIGIN + '/site/README.md'); await q.goBack(); await q.waitForFunction(() => document.documentElement.dataset.ready === '1'); ok(await q.evaluate(() => document.getElementById('palette').value === (document.documentElement.dataset.palette || '')), 'after Back, the Colours box and the page agree');
      const slow = await b.newPage(); await slow.route('**/sky_switch.js*', async r => { await new Promise(s => setTimeout(s, 1500)); r.continue(); }); slow.on('pageerror', e => errs.push(e.message)); await slow.goto(ORIGIN + '/site/index.html'); await slow.click('#extras [data-name="sun and moon"]');
      ok(await until(slow, () => document.documentElement.dataset.theme === 'dark') && !errs.length, 'a tap on the sun and moon before its file has arrived still counts', errs); await slow.close();
      // every name on the five shelves becomes a setting its effect knows
      const wrong = await q.evaluate(async () => { const { setupLines, loadArt } = await import('./sparkle-bridge.js'), bad = [], climb = (await loadArt('scroll')).mascots; let n = 0;
        for (const [shelf, key, attr] of [['wands', 'cursor', 'wand'], ['trails', 'trail', 'trail'], ['confetti', 'confetti', 'confetti'], ['floaters', 'floaters', 'floaters'], ['scroll', 'scroll', 'scroll']]) for (const t of document.querySelectorAll(`#${shelf} .tile`)) { n++; const v = t.dataset.name, l = setupLines({ [key]: v }); if (!l.includes(key === 'scroll' && climb.includes(v) ? `data-scroll="mascot" data-scroll-mascot="${v}"` : `data-${attr}="${v}"`)) bad.push(shelf + ' ' + v); }
        return n > 100 ? bad : ['only ' + n]; });
      const long = await q.evaluate(async () => (await import('./sparkle-bridge.js')).setupLines({ cursor: 'paw', trail: 'kitten', confetti: 'cookie', sounds: 1, secret: 1, trim: 1, sky: 1 }).split('\n').filter(l => l.length > 118)); ok(!long.length, 'no copied line runs off the edge of the box', long);
      ok(!wrong.length, 'every wand, trail, confetti, floater and scroll companion copies under its own name', wrong);
      // no effect file is left off the page
      const files = readdirSync(path.join(SPARKLE, 'examples')).filter(f => /\.(js|css)$/.test(f)), page = readFileSync(path.join(ROOT, 'site/index.html'), 'utf8'), bridge = readFileSync(path.join(ROOT, 'site/sparkle-bridge.js'), 'utf8');
      const lost = files.filter(f => !bridge.includes(`'${f}'`) && !page.includes(f) && !(f === 'slider_buddy.js' && page.includes('buddies.html'))); ok(files.length > 10 && !lost.length, `all ${files.length} effect files can be tried from this page`, lost);
      const snip = s => /<script>(\(function\(\)\{var r=[\s\S]*?)<\/script>/.exec(s)?.[1]; ok(snip(page) && snip(page) === snip(readFileSync(path.join(SPARKLE, 'SKILL.md'), 'utf8')), 'the no-flash lines are the ones SKILL.md gives');
      const e3 = [], blocked = await open(b, {}, e3, () => { const boom = () => { throw new Error('storage is off'); }; Storage.prototype.getItem = boom; Storage.prototype.setItem = boom; });
      await tap(blocked, 'extras', 'speaker'); await tap(blocked, 'extras', 'sun and moon'); await blocked.waitForTimeout(300); ok(!e3.length && /cute_sounds/.test(await code(blocked)), 'works when the browser blocks storage', e3); await blocked.close();

      const e4 = [], ph = await open(b, { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }, e4);
      for (const [s, n] of EVERYTHING) { await ph.locator(`#${s} [data-name="${n}"]`).tap(); await ph.waitForTimeout(60); } await ph.waitForTimeout(500);
      const fit = await ph.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), b = r('#bar'), floating = !!document.querySelector('.stp-sound'); return { sideways: document.documentElement.scrollWidth - innerWidth, left: b.left, right: innerWidth - b.right, small: ['#speaker', '#copybar', '#stop'].filter(q => r(q).height < 44 || r(q).width < 44 || r(q).right > b.right || r(q).left < b.left), floating }; });
      ok(fit.sideways <= 0 && fit.left >= 0 && fit.right >= 0 && !fit.small.length && !fit.floating, 'phone: the bar fits with its three buttons, and nothing scrolls sideways', fit);
      await ph.click('#stop'); await ph.locator('#wands [data-name="paw"]').tap(); await until(ph, () => /needs a mouse/.test(document.getElementById('now').textContent)); const cut = await ph.$eval('#now', n => [n.scrollWidth - n.clientWidth, n.scrollHeight - n.clientHeight]); ok(cut[0] <= 1 && cut[1] <= 1, 'phone: a message in the bar can be read to its end', cut);
      await ph.close(); const deep = await open(b, { viewport: { width: 375, height: 812 } }); await deep.click('#nav a[href="#setup"]'); await deep.waitForTimeout(2500);
      const top = await deep.$eval('#setup', e => Math.round(e.getBoundingClientRect().top)); ok(top > -10 && top < 160, 'phone: the "Your setup" link lands on it, also while pictures above are still loading', top); await deep.close();
      const calm = await open(b, { reducedMotion: 'reduce' }, e4), still = await calm.evaluate(() => { const h = [...document.querySelectorAll('#extras span')].find(s => s.shadowRoot); return getComputedStyle(h.shadowRoot.querySelector('.stp-spinner')).animationName; });
      await tap(calm, 'extras', 'magic'); await calm.waitForTimeout(500); ok(still === 'none' && !await calm.$('.stp-secret-confetti') && /secret party/i.test(await calm.textContent('.stp-toast')) && !e4.length, 'reduced motion: the dots rest, and the secret word is a quiet message', [still, ...e4]); await calm.close();
    }
    await b.close();
  }));
  // the site as GitHub Pages builds it: the old demo's two addresses lead to this page, and no page links to a missing file
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'cutify-pages-')), yml = readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
  const run = /\n( +)run: \|\n([\s\S]*?)\n +- uses:/.exec(yml)[2].replace(/^ {10}/gm, ''); for (const d of ['site', 'plugins', 'docs']) symlinkSync(path.join(ROOT, d), path.join(tmp, d));
  execFileSync('bash', ['-c', run], { cwd: tmp }); const S = path.join(tmp, '_site'), EX = 'plugins/sparkle-that-page/skills/sparkle-that-page/examples/';
  const moved = ['demo.html', EX + 'demo.html'].filter(f => !/url=https:\/\/wan-huiyan\.github\.io\/cutify-this\/site\/"/.test(readFileSync(path.join(S, f), 'utf8'))); ok(!moved.length && existsSync(path.join(S, 'site/index.html')), 'both addresses of the old demo lead to this page', moved);
  const dead = []; for (const f of ['site/index.html', ...readdirSync(path.join(S, EX)).filter(f => f.endsWith('.html')).map(f => EX + f)]) for (const [, h] of readFileSync(path.join(S, f), 'utf8').matchAll(/<a [^>]*href="([^"#$:]+)["#]/g)) if (!existsSync(path.join(S, path.dirname(f), h))) dead.push(f + ' -> ' + h);
  ok(!dead.length, 'on the published site, no gallery links to a missing page', dead); rmSync(tmp, { recursive: true, force: true });
} catch (e) { ok(false, 'the test ran to the end', e.message.split('\n').slice(0, 4).join(' ')); }
server.close(); process.exit(bad ? 1 : 0);
