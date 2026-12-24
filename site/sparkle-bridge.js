/* sparkle-bridge.js — drives sparkle-that-page's REAL effect modules from the pages in site/, and writes the lines to copy.
 *
 * The repo modules (plugins/.../examples/*.js) are auto-init IIFEs: each reads its config
 * from <html data-*> once on load, self-runs, and registers window.SparkleThatPage.<name>
 * with a .destroy(). They are NOT factories — you don't call them with options. So we drive
 * them the way a visitor's own page would:
 *   set data-* on <html>  →  inject the module <script>  →  call .destroy() to stop.
 * That reuses the shipped modules verbatim (rather than the prototype's sparkle-fx.js).
 *
 * Deployment note: EFFECTS_DIR points at the canonical modules via a repo-relative path,
 * so the site must be served from at/above the repo root (GitHub Pages from root is fine).
 * If the site ever ships standalone, copy the six modules + cute_chrome.css into site/assets/
 * and repoint EFFECTS_DIR. */

export const EFFECTS_DIR = new URL(
  '../plugins/sparkle-that-page/skills/sparkle-that-page/examples/',
  import.meta.url
).href;

/* Internal key  →  { module file, window.SparkleThatPage property, <html> data-attr, variant map }.
 * `win` is used as BOTH the destroy lookup and the data-stp marker so they can never desync.
 * Variant maps translate the prototype's variant names to the modules' real ones. */
export const EFFECT_SPECS = {
  trail:    { file: 'sparkle_trail.js',      win: 'sparkleTrail',    attr: 'trail',
              variants: { sparkle: 'sparkle', star: 'star', heart: 'heart', pixel: 'pixel', fairydust: 'fairydust', glints: 'glints', paws: 'paws', webfeet: 'webfeet', hops: 'hops', bubbles: 'bubbles', petals: 'petals', leaves: 'leaves', notes: 'notes', dandelion: 'dandelion', ducklings: 'ducklings', train: 'train', kitten: 'kitten', plane: 'plane', yarn: 'yarn', ribbon: 'ribbon' } },
  confetti: { file: 'click_confetti.js',     win: 'clickConfetti',   attr: 'confetti',
              variants: { heart: 'heart', star: 'star', confetti: 'confetti', paper: 'paper', ribbon: 'ribbon', sprinkles: 'sprinkles', petal: 'petal', leaf: 'leaf', snow: 'snow', bubble: 'bubble', note: 'note', paw: 'paw', pixel: 'pixel', cookie: 'cookie', strawberry: 'strawberry', cherry: 'cherry', mushroom: 'mushroom', bonbon: 'bonbon', fish: 'fish', letter: 'letter', crown: 'crown', plane: 'plane', tulip: 'tulip', cloud: 'cloud', ladybird: 'ladybird', duck: 'duck', butterfly: 'butterfly' } },
  cursor:   { file: 'fairy_cursor.js',       win: 'fairyCursor',     attr: 'wand',
              variants: { heart: 'heart', star: 'star', magical: 'magical', wizard: 'wizard', garden: 'garden', cosmic: 'cosmic', candy: 'candy', crystal: 'crystal', moon: 'moon', ocean: 'ocean', lollipop: 'lollipop', pixel: 'pixel', paw: 'paw', pencil: 'pencil', paintbrush: 'paintbrush', net: 'net', bubble: 'bubble', dango: 'dango', dumpling: 'dumpling', fishing: 'fishing', mushroom: 'mushroom', icepop: 'icepop', dandelion: 'dandelion', honey: 'honey' } },
  // "stars" meant the dust sparkles before 1.4 added a real stars family; "dust" is that old look now
  floaters: { file: 'ambient_floaters.js',   win: 'ambientFloaters', attr: 'floaters',
              variants: { snow: 'snowflake', sakura: 'sakura', leaves: 'leaves', snowflake: 'snowflake', bubbles: 'bubbles', dust: 'dust', fairydust: 'fairydust', fireflies: 'fireflies', dandelion: 'dandelion', lanterns: 'lanterns', stars: 'stars', clouds: 'clouds', hearts: 'hearts', paperplanes: 'paperplanes', jellyfish: 'jellyfish', goldfish: 'goldfish', umbrellas: 'umbrellas', butterflies: 'butterflies', ghosts: 'ghosts', kites: 'kites', notes: 'notes', planets: 'planets', teabags: 'teabags' } },
  // the climbers are data-scroll="mascot" plus data-scroll-mascot (see `climbers`)
  scroll:   { file: 'scroll_indicator.js',   win: 'scrollIndicator', attr: 'scroll',
              variants: { cat: 'mascot', bunny: 'mascot', bear: 'mascot', frog: 'mascot', koala: 'mascot', octopus: 'mascot', sloth: 'mascot', ring: 'ring', comet: 'comet', sprout: 'sprout', rocket: 'rocket', caterpillar: 'caterpillar', moon: 'moon', balloon: 'balloon', boba: 'boba', bookworm: 'bookworm', snail: 'snail', spider: 'spider', train: 'train', puffer: 'puffer' },
              climbers: { cat: 'cat', bunny: 'bunny', bear: 'bear', frog: 'frog', koala: 'koala', octopus: 'octopus', sloth: 'sloth' } },
  tab:      { file: 'tab_title_peekaboo.js', win: 'tabPeekaboo',
              moods: { shy:    ['come back! 🥺', '🥺'],
                       love:   ['miss you 💕', '💕'],
                       sleepy: ['zzz… 😴', '😴'],
                       ghost:  ['boo! 👻', '👻'] } },
  sounds:   { file: 'cute_sounds.js',        win: 'sounds' },
  secret:   { file: 'secret_word.js',        win: 'secretWord' },
  sky:      { file: 'sky_switch.js',         win: 'skySwitch' },
};

/* The <html data-*> settings one effect runs with, as { name: value }; '' means "take it off".
 * startFx puts them on the page and setupLines writes them out, so what you copy is what you saw. */
export function settingsFor(key, variant, { sparse = false } = {}) {
  const spec = EFFECT_SPECS[key], out = {};
  if (spec.attr) out[spec.attr] = spec.variants[variant] || Object.values(spec.variants)[0];
  if (spec.climbers) out.scrollMascot = spec.climbers[variant] || '';
  if (spec.moods) [out.peekabooMsg, out.peekabooFavicon] = spec.moods[variant] || spec.moods.shy;
  if (key === 'floaters') out.floatersCount = '28';
  // These pages promise a dense trail and "every click bursts", so they opt in to both
  // (the shipped defaults are a sparse trail, and confetti only on [data-celebrate] / [data-confetti]).
  if (key === 'trail') out.trailDensity = sparse ? '' : 'storm';
  if (key === 'confetti') out.confettiOn = '*';
  return out;
}

let _n = 0;
const wanted = new Set();  // keys a page has started and not stopped

/* Inject (or re-inject) a module's <script>. `key` is the window.SparkleThatPage property name,
 * used as the data-stp marker too. The ?v= cache-bust guarantees the same file re-executes on
 * re-inject (honored over http; ignored over file://). Resolves to the module instance, or null
 * if the module no-opped on this device (e.g. touch / reduced-motion guards). */
export function injectEffect(file, key) {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = EFFECTS_DIR + file + '?v=' + (++_n);
    s.setAttribute('data-stp', key);
    s.onload = () => {
      const api = (window.SparkleThatPage && window.SparkleThatPage[key]) || null;
      keepArt(key, api);
      resolve(api);
    };
    s.onerror = () => resolve(null);
    document.body.appendChild(s);
  });
}

export function destroyEffect(key) {
  const api = window.SparkleThatPage && window.SparkleThatPage[key];
  if (api && api.destroy) { try { api.destroy(); } catch (e) {} }
  if (window.SparkleThatPage) delete window.SparkleThatPage[key];
  document.querySelectorAll('script[data-stp="' + key + '"]').forEach((s) => s.remove());
}

/* One queue per effect: every start, stop and loadArt for a key waits for the one before it, so only
 * one copy of a module is ever loading. Without it, a double-click starts a second copy while the first
 * is still loading; stopFx cannot destroy a copy that has not run yet, and both end up live
 * (double confetti on every later click, stacked floater layers, a stuck wand). */
const queues = {};
function inTurn(win, job) {
  const run = (queues[win] || Promise.resolve()).then(job);
  queues[win] = run.catch(() => {});
  return run;
}

/* High-level start/stop used by both pages. Sets the data-* the module reads, then injects it.
 * Resolves once the effect is running (or has declined to run on this device). */
export function startFx(key, variant, opts) {
  const spec = EFFECT_SPECS[key];
  if (!spec) return Promise.resolve();
  wanted.add(key);
  return inTurn(spec.win, async () => {
    destroyEffect(spec.win);
    const ds = document.documentElement.dataset;
    for (const [k, v] of Object.entries(settingsFor(key, variant, opts))) if (v) ds[k] = v; else delete ds[k];
    await injectEffect(spec.file, spec.win);
  });
}

export function stopFx(key) {
  const spec = EFFECT_SPECS[key];
  wanted.delete(key);
  if (!spec) return Promise.resolve();
  return inTurn(spec.win, () => destroyEffect(spec.win));
}

/* The drawing half of each module, kept after the effect is stopped, so a page can show the same
 * pictures the gallery pages show (wands, confetti pieces, floaters, scroll companions) whether or
 * not that effect is running. Only the pure parts are kept: they draw, they never start anything.
 *   cursor   → svg(family, palette, dark, on), families, palettes
 *   confetti → draw(ctx, family, palette, dark, x, y, size, i), colors(), families, palettes, motions,
 *              burst(x, y, { family, palette, motion }) only while confetti is running
 *   floaters → preview(canvas, family, { palette, dark, scale }), families, palettes
 *   scroll   → svg(family, state, dark, { mascot, progress, cell }), families, mascots, states */
const ART = {};
const ART_KEYS = ['svg', 'draw', 'colors', 'preview', 'families', 'palettes', 'motions', 'mascots', 'states', 'variants'];

function keepArt(win, api) {
  if (!api) return;
  const kept = {};
  ART_KEYS.forEach((k) => { if (api[k] !== undefined) kept[k] = api[k]; });
  if (Object.keys(kept).length) ART[win] = kept;
}

/* Resolves to the drawing functions for an effect key ('cursor', 'confetti', 'floaters', 'scroll').
 * If the module was never loaded on this page it is loaded once and stopped straight away. */
export function loadArt(key) {
  const spec = EFFECT_SPECS[key];
  if (!spec) return Promise.resolve(null);
  if (ART[spec.win]) return Promise.resolve(ART[spec.win]);
  return inTurn(spec.win, async () => {
    if (ART[spec.win]) return ART[spec.win];
    const live = window.SparkleThatPage && window.SparkleThatPage[spec.win];
    if (live) { keepArt(spec.win, live); return ART[spec.win] || null; }
    await injectEffect(spec.file, spec.win);
    // loaded only for its pictures: stop it, unless the page has asked for this effect to run
    if (!wanted.has(key)) destroyEffect(spec.win);
    return ART[spec.win] || null;
  });
}

/* the live API (burst, active…) while an effect runs, else null */
export function liveFx(key) {
  const spec = EFFECT_SPECS[key];
  return (spec && window.SparkleThatPage && window.SparkleThatPage[spec.win]) || null;
}

/* The lines that put the same setup on someone else's page. `picks` is { effect key: variant }, plus
 * icon (a cutify-that-tab file name) and trim (true for cute_chrome.css). */
export function setupLines(picks, { palette = '', sparse = false, skyHead = '' } = {}) {
  const keys = Object.keys(EFFECT_SPECS).filter((k) => picks[k]), at = '/static/', attrs = {}, head = [];
  if (!keys.length && !picks.icon && !picks.trim) return '';
  if (palette && (keys.length || picks.trim)) attrs.palette = palette;
  for (const k of keys) Object.assign(attrs, settingsFor(k, picks[k], { sparse }));
  const list = Object.entries(attrs).filter(([, v]) => v).map(([k, v]) => ` data-${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}="${v}"`).join('');
  if (picks.icon) head.push(`<link rel="icon" type="image/svg+xml" href="${at}${picks.icon}.svg">`);
  if (picks.trim) head.push(`<link rel="stylesheet" href="${at}cute_chrome.css">`);
  if (picks.sky && skyHead) head.push(`<script>${skyHead}</script>`,
    '<!-- The sun and moon only switch data-theme. Your CSS does the rest; here is a start: -->',
    '<style>[data-theme="dark"]{color-scheme:dark} [data-theme="dark"] body{background:#1d1720;color:#f6ebe1}</style>');
  const out = ['<!-- My cutify-this setup, from https://wan-huiyan.github.io/cutify-this/site/', `     Copy the files named below to ${at} (or change the paths). They live in github.com/wan-huiyan/cutify-this:`];
  if (keys.length || picks.trim) out.push('     plugins/sparkle-that-page/skills/sparkle-that-page/examples/');
  if (picks.icon) out.push('     plugins/cutify-that-tab/skills/cutify-that-tab/examples/  (the tab icon)');
  out[out.length - 1] += ' -->';
  if (list) out.push('<!-- Add these to the html tag of your page: -->', `<html${list}>`);
  if (head.length) out.push('<!-- Inside the head: -->', ...head);
  if (keys.length) out.push('<!-- Just before </body>: -->', ...keys.map((k) => `<script src="${at}${EFFECT_SPECS[k].file}"></script>`));
  if (picks.confetti) out.push('<!-- Every click bursts, as on the page you tried. On a page people use all day, take out data-confetti-on="*"', '     and put data-celebrate on the few buttons that deserve it. -->');
  if (picks.trim) out.push('<!-- For the loading dots: <span class="stp-spinner"></span> -->', '<!-- For a button that wobbles under the mouse: class="stp-wobble" -->');
  if (picks.sounds) out.push('<!-- Sounds stay off until a visitor presses the speaker. After that, buttons marked', '     data-celebrate chime. This needs click_confetti.js. -->');
  if (picks.secret) out.push('<!-- Typing the word magic sets off the party. When someone finishes everything,', '     call SparkleThatPage.secretWord.finale() for a longer one. -->');
  return out.join('\n');
}

/* prototype-only helper: eases an element toward the cursor when the pointer is near it. */
export function magnetic(el, opts) {
  opts = opts || {};
  const strength = opts.strength || 5, padding = opts.padding || 150;
  if (matchMedia('(hover: none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return function () {};
  }
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, running = true;
  function onMove(e) {
    const r = el.getBoundingClientRect();
    const within = e.clientX > r.left - padding && e.clientX < r.right + padding &&
                   e.clientY > r.top - padding && e.clientY < r.bottom + padding;
    if (within) {
      tx = (e.clientX - (r.left + r.width / 2)) / strength;
      ty = (e.clientY - (r.top + r.height / 2)) / strength;
    } else { tx = 0; ty = 0; }
  }
  function loop() {
    cx += (tx - cx) * 0.1; cy += (ty - cy) * 0.1;
    el.style.transform = 'translate(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px)';
    if (running) raf = requestAnimationFrame(loop);
  }
  addEventListener('mousemove', onMove, { passive: true });
  raf = requestAnimationFrame(loop);
  return function () {
    running = false;
    cancelAnimationFrame(raf);
    removeEventListener('mousemove', onMove);
    el.style.transform = '';
  };
}
