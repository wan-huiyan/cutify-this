# README pieces

Drawn SVG files for a GitHub README: 10 dividers, 10 badges and 6 banners. Open `index.html` to see them all
on light and dark (live: https://wan-huiyan.github.io/cutify-this/plugins/pop-that-readme/skills/pop-that-readme/examples/pieces/index.html).

They work through a plain `<img>`: no scripts, no fonts to load, nothing fetched. The motion is CSS inside the
file and only runs for people who have not asked their system for less motion.

## Use one

Copy the file into your repo, for example `docs/readme/`, and point at it:

```html
<img src="docs/readme/cat-walk.svg" width="100%" alt="">
<img src="docs/readme/cat-approved.svg" height="24" alt="Cat approved">
```

A divider is decoration, so its `alt` stays empty. A badge or banner carries words, so its `alt` repeats them.

## Put your name on a banner

```bash
node make-banner.mjs frog-pond "Tiny Tide Clock" --line "Tells you when the sea is in" --out docs/readme/banner.svg
node make-banner.mjs --list
```

Needs Node, no packages. A long name shrinks or breaks over two lines; over 60 characters it stops and says so.
The letters use whatever rounded or system font the reader has, so leave the words as text and check the result once.

## What is here

| Kind | Size | Files |
|---|---|---|
| `dividers/` | 800 x 72 | `bunting` `cat-walk` `ducks-in-a-row` `paper-plane` `sleepy-bunny` `snail` `tea-string` `toy-train` `vine` `washing-line` |
| `badges/` | 24 high | `built-after-dark` `calm-motion` `cat-approved` `docs-inside` `good-first-issue` `keyboard-friendly` `no-dependencies` `prs-welcome` `still-baking` `works-offline` |
| `banners/` | 1200 x 300 | `bee-meadow` `capybara-bath` `cat-window` `frog-pond` `mug-desk` `penguin-fishing` |

## Choosing

- One banner at the top, one divider design for the whole page. Two different walking animals is a zoo.
- Two or three badges at most, and only for things that are true and do not change by themselves. Tests, coverage
  and version numbers stay on a live badge service.
- `works-offline`, `calm-motion`, `keyboard-friendly` and `no-dependencies` are claims. Check them before you add them.

## Changing or adding one

- Characters have a white edge under the dark outline (the same shapes again, in white and wider). Keep it, or the
  outline disappears on GitHub's dark page. Plain lines use a mid-tone that shows on both.
- Do not use `prefers-color-scheme` inside the file: it follows the reader's system, not the theme they picked on GitHub.
- Put the resting picture in the normal attributes and the motion inside
  `@media (prefers-reduced-motion:no-preference)`. A CSS `transform` replaces a `transform` attribute on the same
  element, so place things with an outer `<g>` and move an inner one.
- For a badge, change the text, the `textLength` next to it (about 7 px a character) and the three widths.
- Then run `node tests/readme_pieces_smoke.mjs` from the repo root and look at `index.html`.
