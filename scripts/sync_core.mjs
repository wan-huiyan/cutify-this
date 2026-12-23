#!/usr/bin/env node
/* The buddy drawings live in adopt-that-buddy/examples/buddy.js. slider_buddy.js is one self-contained file, so it carries a copy.
 *   node scripts/sync_core.mjs          copy the block across        node scripts/sync_core.mjs --check    exit 1 if they differ */
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL('../plugins/' + p, import.meta.url)), FROM = at('adopt-that-buddy/skills/adopt-that-buddy/examples/buddy.js'), TO = at('sparkle-that-page/skills/sparkle-that-page/examples/slider_buddy.js');
const A = '  /* ---- buddy core:', Z = '/* ---- end of buddy core ---- */';
const cut = s => { const i = s.indexOf(A), j = s.indexOf(Z); if (i < 0 || j < 0) throw new Error('no buddy core block'); return [s.slice(0, i), s.slice(i, j + Z.length), s.slice(j + Z.length)]; };
const [, core] = cut(fs.readFileSync(FROM, 'utf8')), [head, old, tail] = cut(fs.readFileSync(TO, 'utf8'));
if (process.argv.includes('--check')) { if (old !== core) { console.error('slider_buddy.js has a different buddy core: run node scripts/sync_core.mjs'); process.exit(1); } console.log('buddy core: both copies are the same'); }
else { fs.writeFileSync(TO, head + core + tail); console.log(old === core ? 'already the same' : 'copied into slider_buddy.js'); }
