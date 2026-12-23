# Drawing a pointer trail

Read this before you draw a new trail for `examples/sparkle_trail.js`, or before you judge one. A trail is whatever
follows or falls from the pointer. People see it out of the corner of their eye while they are trying to do something
else, so it has to be nameable in a glance, stay out of the way, and stop when the hand stops.

See them all: open `examples/trails.html`. It draws every trail on a light and a dark page and lets you wear each one.

## The quality bar

- **Nameable at its real size.** Pieces are 16 to 40 px. If you need the enlarged picture to know what it is, redraw it.
- **Different in shape from the others.** Two trails that differ only in colour are one trail.
- **Works on light and on dark pages.** Outlined pieces use warm ink (`#2b201b`): on a dark page the outline melts away and
  the fill carries the shape, so the fill alone must still be the right shape. Pieces with no fill of their own (prints,
  seeds, dashes, thread) have a `pair`: one colour for light pages, one for dark.
- **Never in the way.** The layer ignores the mouse. Followers stop about 30 px short of the pointer and fade out after
  a pause, so nothing sits on the thing being read.
- **Sparse.** One drawn piece per 22 to 46 px of travel. `data-trail-density="storm"` halves that gap; followers ignore it.
- **Rests.** When the last piece is gone and the followers have settled, no animation frames run. Naps and fade-outs after
  that use one timer and a CSS opacity transition.
- **Off for reduced motion and touch.** `start()` does nothing there.

## The trails

`data-trail` picks one. An unknown name falls back to `sparkle`.

| Group | Name | What it does | The trap |
|---|---|---|---|
| Follow | `ducklings` | Three in a row, each different (tuft, leaf, eggshell). They step out one at a time and hop on a click. | With a pointed beak they were chicks. The bill has to be flat, wide and turned up. |
| Follow | `train` | Engine, wagon of oranges, wagon with a seedling, puffs of steam. | Tilt it with the track, but flip it to face left instead of turning it upside down. |
| Follow | `kitten` | Runs in two poses, sits when you stop, curls up after 0.9 s. | A run needs legs far apart and legs together. Two similar poses look like sliding. |
| Follow | `plane` | Points where it flies, leaves a dashed line, loops on a click. | Only the plane may turn all the way round. Mirror it when it flies left or its keel ends up on top. |
| Follow | `yarn` | Rolls exactly as far as it travels and leaves its thread. | Each thread piece is one full wave as long as the gap, so the pieces join up. |
| Follow | `ribbon` | A bow under the pointer with one tail that swings and hangs. | A flat strip reads as a noodle. The band narrows where it twists, and the darker back shows past each twist. |
| Print | `paws` | Left, right, left, right, turned the way you go. One big paw on a click. | Without the side step they read as a dotted line. |
| Print | `webfeet` | A duck's prints. | Filled in solid it was a star. The toes must be darker than the skin between them. |
| Print | `hops` | A bunny's tracks: long back feet in front, small front feet behind. | One set per hop, 46 px apart. Closer than that they are just spots. |
| Drift | `bubbles` | Wobble up and pop: a quick swell, not a fade. | Keep the fill see-through and the highlight off-centre, or it is a button. |
| Drift | `petals` | Two petals and a whole blossom, tumbling. | Squash them less than 40 % as they turn or they become slivers. The blossom is what names the trail. |
| Drift | `leaves` | Maple, ginkgo and beech, rocking as they fall. | Three outlines, not one leaf in three colours. |
| Drift | `notes` | Single and paired notes, bobbing up. | Draw the ink under the whole note first, then the colour, so stem and head share one outline. |
| Drift | `dandelion` | Seeds that hang and float off. | Few thick hairs make an umbrella. Nine thin ones with a dot at each tip read as a seed. |
| Dust | `sparkle` `star` `heart` | Two per spawn, tossed and gone in under a second. | These were font characters until each system drew them its own way. |
| Dust | `pixel` | Pixel sparkles and hearts. | No turning and no shrinking: a rotated pixel is not a pixel. |
| Dust | `fairydust` | Tiny soft dots. | Retired: faint on light pages. It still works for pages that have it; use `glints`. |
| Dust | `glints` | Fine dust and thin twinkling stars, separate light and dark colours. | See "How glints works" below. |

## Colour

- `sparkle`, `star`, `heart`, `pixel` and `fairydust` use `--stp-c1` to `--stp-c6` if the page sets them, else `data-palette`.
- `glints` uses the tokens if set, else its own light or dark palette.
- `notes` and `ribbon` (first token only) use the tokens if set, else their own colours.
- Everything else keeps its own colours. A duckling in brand blue is not a duckling.

## Adding one

1. Add an entry to `TRAILS`. `box` is the size in px, `art` is a list of drawings made with the helpers above it: `o`
   (outlined path), `f` (flat path), `l` (line), `c` (ellipse), `u` (several shapes sharing one outline), `limb` (an outlined line).
2. Pick how it moves with `k`:

   | `k` | Moves like | Settings |
   |---|---|---|
   | none | dust: tossed, falls, shrinks | `grid: true` for pixel art |
   | `print` | stays, then fades | `gap`, `side` (px left and right of the path). Draw it pointing up. |
   | `drift` | floats or falls | `gap`, `vy` (minus is up), `g`, `sway`, `f` (sway speed), `rock` or `spin`, `size: [min, max]`, `ttl` in 60 Hz frames, `pop` |
   | `follow` | rides the stored path behind the pointer | `riders: [{ back, poses }]`, `wait`, `bob`, `stride`, `tilt`, `rolls`, `turns`, `drop` and `every` (what it leaves, see `DROPS`). Draw it facing right. |

3. Use presentation attributes only (`fill="…"`), never `style="…"`: a strict Content Security Policy blocks inline styles.
4. Add a line to `GROUPS` in `examples/trails.html` and to the table above.
5. Add the name to the list in `tests/sparkle_trails_smoke.mjs`, then run it and `tests/sparkle_dust_smoke.mjs`.
6. Look at it moving left, right, up, down, slowly and in one fast sweep, on a light and on a dark page.

## Still pictures

`SparkleThatPage.sparkleTrail.svg(name, dark, i)` returns drawing `i` of a trail as an SVG string, and `.pieces(name)` says
how many there are. For followers the last drawing is what they leave behind them, if anything. Both work on touch and
with reduced motion.

## How glints works

- **`data-trail="glints"` — two-grain fairy dust.** Each spawn drops one tiny round **mote** and one
  thin four-point **glint** (a small inline SVG star). Glints **twinkle**: scale and opacity swell and
  dim about every quarter of a second while they drift down slowly, then fade (the grains carry
  `data-grain="mote"` / `"glint"`). It stays DOM-span based, in the same pool, loop and idle-rest as the
  other variants (the pool is 36 glints + 44 motes = the same cap of 80), so it keeps the
  "only `transform`/`opacity` animate" rule and the existing tests; a click bursts ten grains. The
  palette follows the **page's lightness**: pale gold / pink / lilac with a soft glow on dark pages, deeper
  gold / pink / violet with **no glow at all** (crisp) on light pages. Precedence, first match wins:
  1. `--stp-c1…c6` set by the page (e.g. from `cute_chrome.css`): used on both light and dark pages.
  2. otherwise the built-in light or dark glints palette. `data-palette` is **ignored** by this variant
     (that name picks a colour set, this variant picks by lightness; set the tokens to brand it).

  How "light or dark" is decided, in this order (every step can answer): `data-theme="dark"` / `"light"`
  on `<html>` (any other value, e.g. `cupcake`, is skipped); else the computed background of `<body>`,
  then `<html>`, the first that is at least half opaque (luminance below mid-grey = dark); else, for a
  page with no background of its own, `prefers-color-scheme: dark` **and** a `color-scheme` that
  includes `dark`. The system setting alone is not enough: a light page opened on a dark system is
  still a light page. It is re-read every time the loop wakes from rest, so a theme flip
  (`sky_switch.js`, a toggle) shows on the next move with no observer to clean up. A background that is
  only an image or gradient reads as "no background": set `data-theme` there.
  No shimmer while the pointer rests, so an untouched page still makes zero frame callbacks.
  **Strict CSP:** glints are safe under `style-src 'self'` (no `'unsafe-inline'`). Every style is set
  through the CSSOM (`el.style…`), which that policy allows, and the glint's inline SVG carries no
  `style=""` attribute. A test serves it with that policy and asserts 0 `securitypolicyviolation`
  events and 0 console errors. (An earlier build put `style="display:block"` inside the SVG markup,
  and a strict CSP logged 36 "Applying inline style violates…" errors at start.)
