#!/usr/bin/env node
/* Put your project name on one of the banners. No packages, no browser: it reads banners/<name>.svg and swaps the words.
 *   node make-banner.mjs frog-pond "Tiny Tide Clock" --line "Tells you when the sea is in" > banner.svg
 *   node make-banner.mjs frog-pond "Tiny Tide Clock" --out docs/banner.svg
 *   node make-banner.mjs --list
 * A long name shrinks or breaks over two lines. Over 60 characters it stops and says so. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'banners');
const FONT = "ui-rounded,'SF Pro Rounded','Segoe UI',system-ui,Roboto,'Helvetica Neue',Arial,sans-serif";
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tidy = s => s.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\ufffe\uffff]|\p{Surrogate}/gu, ' ').replace(/\s+/g, ' ').trim();

/* Widths in em, rounded up from DejaVu Sans Bold, the widest font a reader is likely to have (Linux): leave room instead of squeezing the letters. */
const em = s => [...s].reduce((w, c) => w + (/[ijl.,:;'|!\s]/.test(c) ? .42 : /[ftr()\-/]/.test(c) ? .5 : /[mwMW@%]/.test(c) ? 1.11 : /[A-Z&#+=<>~]/.test(c) ? .88 : c.codePointAt(0) > 0x2e7f ? 1.1 : .72), 0);
const fit = (s, room, max) => Math.min(max, Math.floor(room / em(s)));

/* The words of a banner: the name on one line or two, whichever comes out bigger, then the short line under it. */
export function words({ x, w, ink }, name, line) {
  let rows = [name], size = fit(name, w, 88);
  if (size < 70) name.split(' ').forEach((_, i, all) => { if (!i) return;
    const two = [all.slice(0, i).join(' '), all.slice(i).join(' ')], s = Math.min(...two.map(t => fit(t, w, 76)));
    if (s > size) { rows = two; size = s; } });
  const small = line ? Math.min(32, fit(line, w, 32)) : 0, gap = line ? 26 : 0;
  let y = 150 - (rows.length * size * 1.08 + gap + small) / 2 + size * .84;
  const t = (s, size, weight) => `<text x="${x}" y="${Math.round(y)}" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`;
  const out = rows.map(r => { const s = t(r, size, 700); y += size * 1.08; return s; });
  if (line) { y += gap + small * .84 - size * .84; out.push(t(line, small, 500)); }
  return `<g id="words" data-x="${x}" data-w="${w}" fill="${ink}" font-family="${FONT}">${out.join('')}</g>`;
}

export function banner(svg, name, line = '') {
  name = tidy(name); line = tidy(line);
  const g = svg.match(/<g id="words" data-x="(\d+)" data-w="(\d+)" fill="([^"]+)"[\s\S]*?<\/g>/), label = esc(line ? `${name}: ${line}` : name);
  return svg.replace(g[0], () => words({ x: +g[1], w: +g[2], ink: g[3] }, name, line))
    .replace(/aria-label="[^"]*"/, () => `aria-label="${label}"`).replace(/<title>[^<]*<\/title>/, () => `<title>${label}</title>`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const all = fs.readdirSync(DIR).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4)).sort();
  const stop = m => { console.error(m); process.exit(2); };
  const args = process.argv.slice(2), opt = {}, pos = [];
  if (args.includes('--list')) { console.log(all.join('\n')); process.exit(0); }
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) { pos.push(args[i]); continue; }
    if (!['--line', '--out'].includes(args[i]) || args[i + 1] === undefined) stop(`${args[i]} is not an option, or has no value after it`);
    opt[args[i].slice(2)] = args[++i];
  }
  const [scene, name] = pos;
  if (pos.length !== 2 || !tidy(name)) stop('usage: make-banner.mjs <banner> "Project name" [--line "What it does"] [--out file.svg] | --list');
  if (!all.includes(scene)) stop(`no banner called "${scene}". Try: ${all.join(' ')}`);
  if ([...tidy(name)].length > 60) stop('that name is over 60 characters. Use a shorter one and put the rest in --line');
  if ([...tidy(opt.line || '')].length > 80) stop('--line is over 80 characters. Keep it to one short sentence');
  const small = +(banner(fs.readFileSync(path.join(DIR, scene + '.svg'), 'utf8'), name, opt.line).match(/font-size="(\d+)" font-weight="500"/) || [])[1];
  if (small < 28) console.error(`careful: the small line is only ${small} units tall (32 is full size). About 35 characters is the most people can read.`);
  const svg = banner(fs.readFileSync(path.join(DIR, scene + '.svg'), 'utf8'), name, opt.line);
  if (opt.out) { fs.mkdirSync(path.dirname(path.resolve(opt.out)), { recursive: true }); fs.writeFileSync(opt.out, svg); console.log(`wrote ${opt.out}`); }
  else process.stdout.write(svg);
}
