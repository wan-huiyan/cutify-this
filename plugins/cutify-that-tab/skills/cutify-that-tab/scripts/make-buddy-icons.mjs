#!/usr/bin/env node
/* Redraw the buddies of adopt-that-buddy as 16 px tab icons. No packages, no browser.
 *   node make-buddy-icons.mjs            writes examples/buddy_<name>.svg, examples/moods/buddy_<name>_sleep.svg and examples/buddy_icons.js
 *   node make-buddy-icons.mjs --check    writes nothing; exit 1 if a file differs from what would be written
 *   node make-buddy-icons.mjs --out dir  writes the SVGs (awake and asleep) to dir instead
 * Runs inside the cutify-this repo only: it reads ../../../../adopt-that-buddy/.../examples/buddy.js. The icons it makes are plain files.
 *
 * What changes on the way to 16 px: the outline gets thicker, tails, steam and feet go, the crop is tight, and the face is redrawn with
 * larger eyes that sit on whole pixels. A white sticker edge follows the ink outline, so one of the two always shows against the tab. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), EX = path.join(here, '../examples');
const SRC = path.join(here, '../../../../adopt-that-buddy/skills/adopt-that-buddy/examples/buddy.js'), MARK = '/* ---- end of buddy core ---- */';
if (!fs.existsSync(SRC)) { console.error('needs the cutify-this repo: buddy.js is not at ' + SRC); process.exit(2); }
const code = fs.readFileSync(SRC, 'utf8');
if (!code.includes(MARK)) { console.error(`buddy.js no longer has the line "${MARK}"`); process.exit(2); }
new Function(code.replace(MARK, 'globalThis.__core = { LOOKS, INK, limb, o, e, eo, st, both };' + MARK))();
const { LOOKS, INK, limb, o, e, eo, st, both } = globalThis.__core;

const EDGE = '#ffffff', NIGHT = '#5a4fcf', THICK = 1.5, RIM = 2.7;      // THICK: added to every outline. RIM: the white edge, in buddy units
/* box: left, top, right, bottom of the drawing with its white edge, in buddy units (tests/tab_moods_smoke.mjs fails if a drawing touches its crop).
   back: replaces what is drawn behind the body ('' drops a tail).   cut: [text, replacement] on the body; a text that is gone stops the script.
   gap: half the distance between the eyes, in icon pixels.   eye, mouth: move them, in buddy units.   blush: 0 leaves the cheeks out of a small face.
   lids: a colour that is painted over when asleep, [open, closed].   z: where the sleeping z goes, [column, row] of its top left icon pixel. */
const ICONS = {
  cat: { box: [5.2, 3.1, 58.8, 60.8], back: '' }, bunny: { box: [5.2, -8.8, 58.8, 60.8], back: '', cut: [['M17 21C11 6 14-4 19-4S28 6 27 20Z', 'M15 22C9 10 11 2 17.5 2S28 9 27 20Z'], ['M19.5 16C16.5 7 17.5 1 19.5 1S24 8 23.5 15.5Z', 'M18 17C14.5 11 15.5 7 17.8 7S23 11 23 16Z']] }, chick: { box: [5.2, -1.3, 58.8, 60.8], back: '' },
  frog: { box: [4.7, 4.7, 59.3, 60.8], lids: ['#fffef8', '#93d46f'], z: [11, 10] }, bear: { box: [3.7, 5.7, 60.3, 60.8] }, panda: { box: [4.2, 5.2, 59.8, 60.8] }, fox: { box: [4.7, 0.6, 59.3, 60.8], back: '' }, shiba: { box: [5.2, 3.8, 58.8, 60.8], back: '' }, hamster: { box: [5.2, 7.4, 58.8, 60.8] }, koala: { box: [-1.3, 7.2, 65.3, 60.8] },
  pig: { box: [5.2, 5.1, 58.8, 60.8], back: '' }, capybara: { box: [5.2, 2.7, 58.8, 60.8] }, penguin: { box: [5.2, 11.2, 58.8, 60.8] }, sheep: { box: [0.1, 6.6, 63.9, 64.4], cut: [['rx="13" ry="11"', 'rx="15.5" ry="12.5"']], blush: 0 }, octopus: { box: [2.2, 6.2, 61.8, 60.9] }, 
  strawberry: { box: [3.2, 3.3, 60.8, 62.3] }, avocado: { box: [4.2, 3.2, 59.8, 62.3] }, toast: { box: [2.9, 8.2, 61.1, 61.3] }, onigiri: { box: [2.9, 4.7, 61.1, 61.3] }, egg: { box: [1.6, 8.0, 63.5, 62.1], cut: [['cx="32" cy="35" rx="14" ry="13.4"', 'cx="32" cy="35" rx="17" ry="16"'], [/<path d="M22.5 31C.*$/, '']], gap: 2 },
  axolotl: { box: [-6.7, 9.3, 70.7, 60.8], back: both(limb('M14 26 6 18', '#ef6f97', 5) + limb('M12 36H2', '#ef6f97', 5) + limb('M13 46 6 52', '#ef6f97', 5)) },
  bee: { box: [-4.8, -0.2, 68.8, 60.8] }, dino: { box: [5.2, -2.8, 58.8, 60.8], back: [[17, 15, -30], [32, 9, 0], [47, 15, 30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${o('M-8 10 0-7 8 10Z', '#ffb45e')}</g>`).join('') }, unicorn: { box: [5.2, -7.2, 58.8, 60.8], back: '', cut: [['M26.5 18 31-3.5Q32-6 33-3.5L37.5 18Q32 20 26.5 18Z', 'M24 18 30.4-1Q32-4 33.6-1L40 18Q32 20 24 18Z'], ['M28.8 13.5 34.8 11M29.8 8 33.8 6.3', 'M27.5 13.5 36.5 10M29.5 6.5 34.5 4.5']] },
  boba: { box: [5.8, -5.2, 58.2, 61.3], back: limb('M39 14 42 3', '#f58fb0', 4) },
  mushroom: { box: [0.2, 2.7, 63.8, 61.8] }, pudding: { box: [5.0, -3.9, 59.0, 61.3] }, ghost: { box: [7.2, 6.2, 56.8, 61.9] }, calendar: { box: [5.2, 1.7, 58.8, 59.8] }, heart: { box: [2.2, 6.2, 61.8, 61.8] }, star: { box: [3.4, 1.7, 60.6, 57.7] }, cloud: { box: [0.6, 8.1, 64.9, 61.4] }, moon: { box: [4.2, 6.2, 59.8, 61.8] }, sun: { box: [-3.8, -1.8, 67.8, 69.8], back: Array.from({ length: 8 }, (_, i) => `<g transform="translate(32 34) rotate(${i * 45})">${o('M-8-16 0-31 8-16Z', '#ff9f5a')}</g>`).join('') }, cactus: { box: [2.8, 4.0, 61.2, 62.2] }, sprout: { box: [4.2, -2.3, 59.8, 61.3] },
  mug: { box: [7.2, 12.5, 66.4, 61.3], cut: [[/<path d="M26 13C.*$/, '']] }, letter: { box: [1.2, 12.7, 62.8, 60.3] }, bulb: { box: [5.2, 1.7, 58.8, 61.8] },
  robot: { box: [-0.7, 1.3, 64.7, 60.3], back: limb('M32 18V12', '#7ea6bf', 1.6) + eo(32, 10, 4, 4, '#ff8f7a', 2.4) + both(o('M12 30H6Q4 30 4 33V38Q4 41 6 41H12Z', '#7ea6bf', 2.4)) },
};

const n = v => +v.toFixed(2), GEO = ['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'transform'];
const attrs = tag => Object.fromEntries([...tag.matchAll(/ ([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
const flat = L => s => s.replace(/class="by-o"/g, `fill="${L.c}" stroke="${INK}" stroke-width="2.6"`).replace(/ class="[^"]*"/g, '').replace(/var\(--accent,(#\w+)\)/g, '$1');
// thicker outlines, and nothing else touched: ink lines under 2 units are detail (a petal, a seed), not outline
const thicken = s => s.replace(/<(path|ellipse|circle|rect)([^>]*)\/>/g, (tag, name, rest) => { const a = attrs(tag), w = +a['stroke-width'];
  return a.stroke === INK && w >= 2 ? `<${name}${rest.replace(/ stroke-width="[^"]*"/, ` stroke-width="${n(Math.max(3.9, w + THICK * (a.fill === 'none' || w > 5 ? 1.4 : 1)))}"`)}/>` : tag; });
// the sticker edge: the same shapes as the ink outline, RIM units wider all round
const rim = s => { const out = s.replace(/<(path|ellipse|circle|rect)([^>]*)\/>/g, (tag, name) => { const a = attrs(tag), w = +a['stroke-width'];
    if (a.stroke !== INK || w < 2 + THICK) return '';
    return `<${name}${GEO.filter(k => k in a).map(k => ` ${k}="${a[k]}"`).join('')} fill="${a.fill === 'none' ? 'none' : EDGE}" stroke-width="${n(w + 2 * RIM)}"/>`; });
  let prev, cur = out; do { prev = cur; cur = cur.replace(/<g[^>]*><\/g>/g, ''); } while (cur !== prev); return cur; };

function icon(name, asleep) {
  const L = LOOKS[name], I = ICONS[name], clean = flat(L); let body = asleep && I.lids ? L.body.replaceAll(...I.lids) : L.body;
  for (const [find, to] of I.cut || []) { const next = body.replace(find, to); if (next === body) throw new Error(`${name}: nothing matches ${find}`); body = next; }
  const art = thicken(clean((I.back ?? L.back) + body));
  const [l, t, r, b] = I.box || L.box, gap0 = .6; let size = Math.max(r - l, b - t) + 2 * gap0, u, x0;
  for (;; size += .1) { u = size / 16; x0 = 32 - Math.round((32 - (l + r - size) / 2) / u) * u; if (x0 <= l - gap0 + .01 && x0 + size >= r + gap0 - .01) break; }   // u: one icon pixel, in buddy units.
  const y0 = (t + b - size) / 2;                                                                    // x0: puts the middle of the face on a pixel edge
  const gap = (I.gap || Math.max(2, Math.round(L.eye[0] / u))) * u;
  const ey = y0 + (Math.round((L.eye[1] + (I.eye || 0) - y0) / u - .5) + .5) * u, my = Math.max(L.mouth + (I.mouth || 0), ey + 1.9 * u);
  const line = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(w)}"/>`, at = f => f(32 - gap) + f(32 + gap);
  const eyes = asleep ? at(x => line(`M${n(x - 1.15 * u)} ${n(ey - .3 * u)}Q${n(x)} ${n(ey + 1.7 * u)} ${n(x + 1.15 * u)} ${n(ey - .3 * u)}`, u))
    : at(x => `<ellipse cx="${n(x)}" cy="${n(ey)}" rx="${n(1.1 * u)}" ry="${n(1.55 * u)}" fill="${INK}"/><circle cx="${n(x + .35 * u)}" cy="${n(ey - .6 * u)}" r="${n(.38 * u)}" fill="#fff"/>`);
  const w = L.wide ? 1.9 * u : 1.05 * u, ck = L.cheek || [L.eye[0] + 7, L.eye[1] + 6];
  const mouth = L.beak ? `<path d="M${n(32 - 1.5 * u)} ${n(my)}Q32 ${n(my - 1.6 * u)} ${n(32 + 1.5 * u)} ${n(my)}Q32 ${n(my + 1.7 * u)} ${n(32 - 1.5 * u)} ${n(my)}Z" fill="#f29a3f" stroke="${INK}" stroke-width="2.2"/>`
    : asleep ? `<ellipse cx="32" cy="${n(my + .5 * u)}" rx="${n(.6 * u)}" ry="${n(.55 * u)}" fill="${INK}"/>`
    : line(`M${n(32 - w)} ${n(my)}Q32 ${n(my + 1.5 * u)} ${n(32 + w)} ${n(my)}`, .8 * u);
  const blush = I.blush === 0 ? '' : [-1, 1].map(s => `<ellipse cx="${n(32 + s * Math.max(ck[0], gap + 1.6 * u))}" cy="${n(Math.max(ck[1], ey + 1.7 * u))}" rx="${n(.95 * u)}" ry="${n(.65 * u)}" fill="#f2797c" opacity=".6"/>`).join('');
  const [zc, zr] = I.z || [11, 1], zx = x0 + (zc + .5) * u, zy = y0 + (zr + .5) * u, zd = `M${n(zx)} ${n(zy)}H${n(zx + 3 * u)}L${n(zx)} ${n(zy + 3 * u)}H${n(zx + 3 * u)}`;
  const zzz = asleep ? `<path d="${zd}" fill="none" stroke="${EDGE}" stroke-width="${n(2.3 * u)}"/><path d="${zd}" fill="none" stroke="${NIGHT}" stroke-width="${n(u)}"/><path d="M${n(zx + 2.5 * u)} ${n(zy + .7 * u)}L${n(zx + .5 * u)} ${n(zy + 2.3 * u)}" fill="none" stroke="${NIGHT}" stroke-width="${n(1.5 * u)}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x0, y0, size, size].map(n).join(' ')}" stroke-linejoin="round" stroke-linecap="round">\n<!-- ${name}${asleep ? ' asleep' : ''}, buddy style (cutify-that-tab, made by scripts/make-buddy-icons.mjs) -->\n`
    + `<g data-role="edge" stroke="${EDGE}">${rim(art)}</g>\n<g data-role="art">${art.replace(/ stroke-line(?:join|cap)="round"/g, '')}${blush}${eyes}${mouth}${zzz}</g>\n</svg>\n`;
}

const missing = Object.keys(ICONS).filter(k => !LOOKS[k]), newer = Object.keys(LOOKS).filter(k => !ICONS[k]);
if (missing.length) { console.error('buddy.js no longer has: ' + missing.join(' ')); process.exit(2); }
const files = new Map(), names = Object.keys(ICONS), [arg, out, extra] = process.argv.slice(2);
if (!(arg === undefined || (arg === '--check' && !out) || (arg === '--out' && out && !out.startsWith('--') && !extra))) { console.error('usage: make-buddy-icons.mjs [--check | --out <folder>]'); process.exit(2); }
for (const k of names) { files.set(path.join(out || EX, `buddy_${k}.svg`), icon(k, false)); files.set(path.join(out || EX, out ? '' : 'moods', `buddy_${k}_sleep.svg`), icon(k, true)); }
if (!out) files.set(path.join(EX, 'buddy_icons.js'), `/* buddy_icons.js - cutify-that-tab. The ${names.length} buddy icons and their sleeping twins as strings, for builder.html\n * (a page opened from disk cannot fetch a file). The other pages read the names. Written by scripts/make-buddy-icons.mjs: do not edit by hand. */\nwindow.CutifyTabBuddies = {\n`
  + names.map(k => `  ${k}: ${JSON.stringify({ awake: icon(k, false), asleep: icon(k, true) })}`).join(',\n') + '\n};\n');
const same = f => fs.existsSync(f) && fs.readFileSync(f, 'utf8') === files.get(f);
if (arg === '--check') { const stale = [...files.keys()].filter(f => !same(f)).map(f => path.basename(f)); console.log(stale.length ? 'out of date: ' + stale.join(' ') : `${files.size} files up to date`); process.exitCode = stale.length ? 1 : 0; }
else { if (out) fs.mkdirSync(out, { recursive: true }); for (const [f, s] of files) fs.writeFileSync(f, s); console.log(`${names.length} buddies, ${files.size} files in ${out || EX}`); }
if (newer.length) console.log('buddies without a tab icon yet: ' + newer.join(' '));
