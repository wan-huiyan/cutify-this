#!/usr/bin/env node
/* Write buddies as plain SVG files (tab icons, decks, READMEs, apps without JavaScript). No packages, no browser.
 *   node still.mjs fox --mood wow --wear "crown,gift" --edge "#fff" > fox.svg
 *   node still.mjs all --edge "#fff" --out stickers/        one file per buddy
 *   node still.mjs --list                                   the names of every buddy, mood, wear, prop and spot
 * --sign "Hi" (up to 6 letters)   --size 128   --plain (no Zs, hearts or confetti from the mood)   --no-feet (reads better as a tab icon) */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
new Function(fs.readFileSync(path.join(here, '../examples/buddy.js'), 'utf8'))(); const A = globalThis.AdoptThatBuddy;
const stop = m => { console.error(m); process.exit(2); };
const argv = process.argv.slice(2), flags = new Set(['--plain', '--no-feet', '--list', '--help']), opt = {}, names = [];
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (flags.has(a)) opt[a.slice(2)] = true; else if (!a.startsWith('--')) names.push(a);
  else if (!['--mood', '--wear', '--sign', '--edge', '--size', '--out'].includes(a)) stop(`no option called ${a}`); else if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) stop(`${a} needs a value`); else opt[a.slice(2)] = argv[++i]; }
if (opt.size !== undefined && !(+opt.size > 0)) stop('--size needs a number above 0'); if (opt.edge && !/^(#[\da-f]{3,8}|[a-z]+)$/i.test(opt.edge)) stop('--edge needs a colour such as "#fff" or white');
if (opt.list) { for (const k of ['buddies', 'moods', 'wear', 'hold', 'spots']) console.log(`${k} (${A[k].length}): ${A[k].join(' ')}`); process.exit(0); }
if (!names.length || opt.help) { console.error('usage: still.mjs <buddy|all> [--mood m] [--wear "a,b"] [--sign Hi] [--edge "#fff"] [--size 128] [--plain] [--no-feet] [--out folder] | --list'); process.exit(2); }
const bad = (list, v, what) => { if (v && !list.includes(v)) { console.error(`no ${what} called "${v}". Try: ${list.join(' ')}`); process.exit(2); } };
const pick = names.includes('all') ? A.buddies : names; pick.forEach(n => bad(A.buddies, n, 'buddy')); bad(A.moods, opt.mood, 'mood'); (opt.wear || '').split(/[\s,]+/).filter(Boolean).forEach(w => bad([...A.wear, ...A.hold], w, 'wear or prop'));
const draw = n => A.still(n, { mood: opt.mood || 'happy', wear: opt.wear || '', says: opt.sign || 'Hi', edge: opt.edge || '', fx: !opt.plain, feet: !opt['no-feet'], size: +opt.size || 128 }) + '\n';
if (opt.out) { fs.mkdirSync(opt.out, { recursive: true }); for (const n of pick) fs.writeFileSync(path.join(opt.out, n + '.svg'), draw(n)); console.log(`${pick.length} files in ${opt.out}`); }
else if (pick.length > 1) { console.error('more than one buddy: add --out <folder>'); process.exit(2); } else process.stdout.write(draw(pick[0]));
