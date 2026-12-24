# Changelog — cutify-that-tab

Newest first. The skill itself is in `SKILL.md`; diagnosis and field-testing detail is in
`references/troubleshooting.md`.

## v1.15.3 (2026-12-24)

- The favicon builder shows its focus ring in Safari too when you move between characters with the arrow keys.

## v1.15.2 (2026-12-24)

- Seven icons redrawn, with the same names, so pages that use them need no change: `pixel_bear`, `pixel_corgi`, `pixel_fox`,
  `pixel_owl`, `pixel_onigiri`, `pixel_tea_cup` and `blob_love_rays`. The sleeping bear, corgi and fox match them.

## v1.15.1 (2026-12-23)

- Retired from the README and the starter lists: 15 gradient blobs whose faces blur at 16 px, and `pixel_star_silhouette`
  (it looks like `pixel_star_face`). The files stay in `examples/`. 102 starters are left: 40 buddies, 55 pixel, 7 blobs.

## v1.15.0 (2026-12-23)

- **Buddy sticker style**, now the recommended default: the 40 characters of `adopt-that-buddy` redrawn for 16 px as
  `examples/buddy_<name>.svg` (thicker ink, white edge, larger eyes on whole pixels, no tails or feet), each with a
  sleeping twin in `examples/moods/`. `scripts/make-buddy-icons.mjs` regenerates them.
- `check-favicon.py` measures outlined stickers (new `outline` check, 6 new fixtures, 23 in all) instead of reporting
  UNCHECKED. The builder's JavaScript port does the same.
- **Redrawn pixel mascots**, same filenames: dango, hedgehog, taiyaki, capybara, quokka, puppy, otter, seal, macaron,
  boba, pudding. Each now has its own silhouette.
- `pixel_mochi_cat` and its moods have pointed ears (square ones read as a pig). `pixel_shy_cat` is redrawn the same way. The cat, bunny and cloud silhouettes
  gained `_dark` twins, because charcoal vanishes on a dark tab.
- Builder: opens on the buddies, one sentence before the controls, controls before the preview on phones, and an
  optional sleeping twin with its markup. `styles.html` shows eight styles and all buddies, `moods.html` every sleeping
  buddy, `preview.html` a buddy picker.
- SKILL.md: no longer says "three techniques"; the gradient blobs are described as the older look.

## v1.14.1 (2026-12-21)

- Description lists what the skill ships now (7 styles, gallery, builder, moods, checker), not only the three techniques.
- Browser support corrected: Safari supports SVG favicons from Safari 26 (2025), not Safari 12 (caniuse `link-icon-svg`).
- `examples/styles.html` no longer scrolls sideways on phones: below 800px each style shows two tab colours per row, each labelled.

## v1.14.0 (2026-11-06)

- **Favicon builder** (`examples/builder.html`): pick a subject (6) × style (6) ×
  colour and see the 16×16 SVG at real size on the four Chrome tab colours, with a
  64 px enlargement; the page's own tab icon follows the pick. Copy or download the
  SVG (and the dark pair for 1-bit silhouettes). Each tab colour gets a badge from a
  JavaScript port of `check-favicon.py`; its test checks the port agrees with the
  Python checker on all 132 builder renders and on 108 shipped files and fixtures.
  Chibi blob is left out (vector, not a 16×16 cell map).
- **Mood and sleep favicons** (`examples/moods/`): a sleep face for 10 mascots (mochi
  cat, bunny, bear, frog, fox, chick, panda, corgi, axolotl, ghost), plus sad and
  starry faces for the mochi cat; all 12 pass `check-favicon.py`. `favicon_mood.js`
  puts the icon to sleep after bedtime (`data-bedtime`, default 18–7) and while the
  tab is in the background, and `CutifyTab.mood.set('sad')` shows page state. Works
  alongside sparkle-that-page's tab peekaboo. `moods.html` shows every pair. Idea
  from morning-fairy's sleeping tab icon. Only 10 of the 56 pixel starters have a
  sleep face so far.
- New fixture `scripts/fixtures/tile_transform.svg` (a tile with a transform, which
  the checker reports as UNCHECKED).

## v1.13.0 (2026-10-29)

- **Style vocabulary** (`references/styles.md`): seven named styles that survive a
  16 px tab — kawaii pixel, 1-bit silhouette, Game Boy (Lospec `dmg-nso` greens),
  NES outline, die-cut sticker, chibi blob, riso two-ink — each with hard rules and a
  "16 px trap", plus the styles that don't survive 16 px (thin line icons,
  cross-stitch, 3D clay, painterly).
- **Five new specimens**, the same cat in each style: `style_gameboy_cat`,
  `style_nes_cat`, `style_diecut_cat`, `style_chibi_cat`, `style_riso_cat` (all pass
  `check-favicon.py`), and `examples/styles.html` showing all seven on the four
  Chrome tab colours.
- **Exploration step** in Step 1: draw 6 candidates across at least 3 styles (styles
  chosen by a real random draw), drop checker FAILs, show the 3 most different, and
  record the user's pick in the SVG.
- **Sources to study, not copy** — Lospec, OpenMoji, Twemoji, Fluent Emoji, Kenney,
  Phosphor — with licences read from each project's own LICENSE or site on
  2026-10-29. Noto Emoji left out: its README and root LICENSE disagree.

## v1.12.1 (2026-10-28)

- **All shipped examples now pass `scripts/check-favicon.py`** (issue #7): 74 PASS,
  0 FAIL, 3 UNCHECKED (`blob_cheer`, `blob_love_rays`, `blob_sparkles` have no tile,
  so the checker cannot find a body). Each fixed file was also checked by eye in
  `examples/preview.html` against the four Chrome tab colours.
- **R1 retints** (body vanished on a light tab): `pixel_axolotl`, `pixel_macaron`,
  `pixel_tea_cup` (`#fbcfe8` → `#f9a8d4`), `pixel_puppy` (`#fde68a` → `#fcd34d`),
  `pixel_cat_love` (`#9ca3af` → `#6b7280`), `pixel_seal` (`#9ca3af` → `#64748b`),
  `pixel_cloud` (sky-300 → sky-400), `pixel_ice_cream` (`#6ee7b7` → `#34d399`),
  `pixel_ghost` (white → violet-300 `#c4b5fd`).
- **R2 tiles** (white is the mascot's identity, so it sits on a mid-tone tile):
  `pixel_cow` (green-400), `pixel_panda` (emerald-500), `pixel_sheep` (lime-400),
  `pixel_onigiri` (orange-400), `pixel_sushi` (cyan-400), `pixel_rainbow` (sky-400;
  clouds moved in, blue band darkened).
- **Margin redraws** (art touched the viewBox edge): `pixel_boba`,
  `pixel_bunny_silhouette`, `pixel_cactus`, `pixel_cupcake`,
  `pixel_star_silhouette`, `pixel_sun` (rays thinner, `#fbbf24`).
- The Technique C recipe in SKILL.md drew a white `#fff` head, two lines above the
  rule that white vanishes; it now uses the skill's own field-tested colours
  (`#f9a8d4` head, `#ec4899` ears, `#db2777` blush).

## v1.12.0 (2026-10-28)

- **Contradictions fixed.** The "pick colors that read on both backgrounds
  (white/cream fills work for both)" gotcha contradicted the v1.4 finding
  (white body vanishes on Chrome's light inactive tab `#c2c5be`) and v1.6
  (pale `*-50` tints vanish on the cream active tab); it now points at the R1
  rule (`*-300` tints or darker, two-file `<link media>` for dark mode).
  Recolor path **R4** now recommends the two-file `<link media>` recipe, not
  CSS-in-SVG `@media` (which Chrome ignores in favicons, v1.5); the
  "file-level previews" caveat and the silhouette-variant pairing note no
  longer present CSS-in-SVG as the recommended path (it stays documented, as
  Firefox/Safari-only, in the browser-support matrix). "Options A/B/C/D" and
  "Technique B/C/D" corrected to A/B/C (Technique D was removed in v1.7). The
  stale "Open extensions (planned v1.5+)" section was removed (the
  apple-touch-icon note already lives in Step 3; the animated-favicon note is
  now a Common gotcha).
- **SKILL.md split** (933 lines to under 350): the changelog moved to this
  file; the R1-R4 silhouette diagnosis, the "why two files" explanation and
  browser-support matrix, the two-margin-rule rationale and visible-cells
  table, the browser-tab mock, the Chrome tab colour list and the field-testing
  narratives moved to `references/troubleshooting.md`. SKILL.md keeps the
  steps, the three techniques with their canonical recipes, and one-line
  pointers.
- **New shipped checks** (added by a follow-up step in the same release):
  `examples/preview.html` (tab-strip mock at 16/32/64 px against the four
  Chrome tab colours; loads any SVG by query string or file picker) and
  `scripts/check-favicon.py` (XML parses, `crispEdges` on pixel art, edge
  margin, body-vs-tab colour difference, optional `?v=` check on the `<link>`;
  exit 0 pass / 1 fail / 3 unchecked; `--self-test` proves the failures still
  fire). The colour check uses CIEDE2000 >= 22.5, not the WCAG luminance ratio:
  the skill's own field data (white vanished on `#c2c5be` at WCAG 1.75, pink-300
  read there at 1.04) cannot be separated by any luminance threshold. These replace the throwaway `/tmp/favicon_preview.html`
  advice.


- **v1.11.0 (2026-06-02):** Added **Step 3b — cache-bust the `<link>`
  href when REPLACING an existing favicon.** Corrects the long-standing
  gap where the skill's only cache advice was "hard-refresh / incognito
  / caches 24h" — which does NOT fix the common case of a *changed*
  favicon staying stale on the live tab for returning users. The
  deterministic fix is a `?v=N` version query on the icon href (new URL
  = new cache key = forced re-fetch for all users, shipped in the HTML).
  Updated the "Common gotchas" bullet and the Verification checklist to
  point at it. Source: field testing 2026-06-02 — a deployed
  monkey→butterfly favicon swap was correctly served by the server
  (verified via image-SHA ancestry) but every browser kept the cached
  monkey in the tab; `favicon.svg` → `favicon.svg?v=2` shipped the fix
  to all users in one line. Prior guidance had repeatedly mis-attributed
  this to "Chrome being stubborn" with no real remedy.
- **v1.10.0 (2026-05-28):** Big catalog expansion. Dropped 4 mascots
  that didn't land (`blob_hugg`, `pixel_cat_meow`, `pixel_hyper_cat`,
  `pixel_monkey`). Added 50 originals across five families: 15 animals
  (panda, penguin, fox, owl, pig, duckling, cow, puppy, seal, otter,
  hedgehog, axolotl, capybara, corgi, quokka), 10 sweets/food (donut,
  cupcake, ice cream, boba, macaron, pancakes, onigiri, sushi, taiyaki,
  pudding), 10 nature/objects (mushroom, rainbow, star face, moon, sun,
  flower, cactus, tea cup, planet, acorn), 5 silhouettes (cat, bunny,
  heart, star, cloud), and 10 emotion blobs (sparkles, giggle, blush,
  dreamy, proud, party, cozy, wave, bubble heart, thinking). Examples
  catalog now 22 blob + 56 pixel = 78 SVGs.

- **v1.9.0 (2026-05-28):** Added 10 new starter mascots inspired by a
  Slack emoji wishlist (IP-protected characters skipped — designs are
  original): pixel `sheep`, `cat_meow`, `cat_love`, `shy_cat`,
  `hyper_cat`, `monkey`; blob `hugg`, `woah`, `cheer`, `love_rays`
  (the last has no face — pure radiating heart). Examples catalog
  updated.

- **v1.8.0 (2026-05-27):** Expanded Technique B emotion vocabulary. Replaced
  `blob_mint.svg`'s generic happy face with a wink (kept mint gradient).
  Added 5 new emotion blobs: `blob_heart_eyes.svg` (in love),
  `blob_smug.svg` (smirk), `blob_surprise.svg` (gasping with O mouth),
  `blob_starry.svg` (amazed with 4-point star eyes), `blob_kissy.svg`
  (wink + puckered lips). Skill now ships 9 gradient-blob variants
  covering 9 distinct emotions. Useful for picker UIs where the user
  selects mood/personality before color palette.
- **v1.7.0 (2026-05-27):** Removed Technique D (text sticker — initials on
  a pastel chip) — too utilitarian for a "make it cute" skill. Added 6
  new pixel-art (Technique C) examples to widen the mascot vocabulary:
  bunny (peach + pink ears), bear (brown + cream snout), chick
  (yellow + orange beak/feet), bee (striped + sky-blue wings),
  strawberry (red + seeds + face), cloud (sky-blue + pink blush). All
  6 follow the existing pixel_mochi_cat / pixel_ghost style: 16×16
  viewBox, `shape-rendering="crispEdges"`, ~10-15 `<rect>` elements.
- **v1.6.0 (2026-05-27):** Tightened the R1 contrast guidance after a
  two-iteration ship failure in field testing. The previous R1 copy
  ("soft pastel contrasts on light + dark + grey tabs") was too
  generous — `*-50` tier Tailwind pastels (e.g. `#fbcfe8` pink-50) sit
  within ~5% luminance of Chrome's cream active tab (`~#f0f2e8`) and
  vanish on it, even though they read fine on grey-sage inactive tabs
  and on dark mocks. New explicit threshold: body tint should be ≥30
  lightness points below the brightest tab background it has to
  survive (Tailwind `*-300` for cream/white active tabs). Added the
  "if user still can't see it after R1, go 2 shades darker, don't
  abandon R1 for R2" heuristic. Source: field testing iter 1 (pink-50,
  failed) → iter 2 (pink-300, shipped).
- **v1.5.0 (2026-05-27):** Flipped the dark-mode recommendation from
  v1.3. **Chrome does NOT evaluate CSS-in-SVG `@media
  (prefers-color-scheme: dark)` for favicons** (it treats favicon SVGs
  as image-type resources, which don't see system color-scheme inside).
  Firefox and Safari do. The v1.3 claim that "Chrome ignores `media`
  on `<link rel="icon">`" was based on outdated reports — Chrome HAS
  supported it since Chrome 92 (2021). New canonical recipe: **two
  hardcoded-fill SVG files + two `<link rel="icon">` tags**, the dark
  one with `media="(prefers-color-scheme: dark)"`. Added a browser-
  support matrix table. Source: field testing (user reported the v1.3
  recipe stayed charcoal in Chrome dark mode; switching to two files
  fixed it immediately).
- **v1.4.0 (2026-05-27):** Added Step 4 "Diagnose: silhouette
  disappeared into the tab background" subsection. New failure mode
  distinct from tab-edge blending (v1.2) and dark-mode mismatch (v1.3):
  pure-white mascot body vanishes on light-mode inactive tabs (Chrome
  uses `#c2c5be` grey-sage). The dark-mode `prefers-color-scheme`
  recipe does NOT fix this because Chrome is technically in light mode.
  New decision tree (R1 tint body / R2 colored tile / R3 dark outline
  / R4 stack with prefers-color-scheme) with when-to-pick guidance.
  Sample-the-tab-background workflow + side-by-side preview pattern
  for all 4 variants in one HTML mock. Source: field testing follow-up.
- **v1.3.0 (2026-05-27):** Added C-variant 2 (single-color silhouette
  with cut-out eyes — the GitHub-octocat style: split body rects to
  leave gaps where eyes go; tab background shows through). Added a new
  "Dark-mode adaptation via CSS-in-SVG" section: single-file
  `@media (prefers-color-scheme: dark)` inside SVG works in Chrome /
  Firefox / Safari, sidesteps Chrome's broken `<link media>` honoring.
  Added file-preview caveat: `<img src=*.svg>` inherits system theme,
  so dark-mode rendering can't be previewed from a light-mode system
  without inlining the SVG with hardcoded fills. New example:
  `pixel_ghost_silhouette.svg`. Resolved "Dark-mode-aware favicons"
  open extension. Source: field testing.
- **v1.2.0 (2026-05-27):** Corrected the C-variant tile-sizing rule.
  Previous v1.1 recipe (flush 14-wide tile + 14-wide body, rx=3.5 on
  16×16 viewBox) blended with Chrome's tab chrome at live tab size.
  New recipe: **14×14 inset tile (1-cell outer margin) + 12-wide
  mascot body inside** — the "two-margin rule." Added explicit warning
  that file-level previews against a flat dark `<body>` miss the
  tab-edge blending failure mode; live-browser verification is
  mandatory for tiled stickers. Updated `examples/pixel_ghost_tile.svg`
  to the post-fix design. Source: field testing.
- **v1.1.0 (2026-05-27):** Added Technique C-variant for pixel art on a
  rounded tile background. Promoted iterate-with-preview loop from a
  verification step to a first-class authoring pattern. New example:
  `pixel_ghost_tile.svg`. **Superseded by v1.2** for the sizing rule.
  Source: field testing.
- **v1.0.0 (2026-05-27):** Initial skill.
