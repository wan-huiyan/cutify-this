# Drawing a new buddy

A buddy is one entry in `LOOKS` in `examples/buddy.js`. The moods, clothes, walking and SVG export work on it without more code.

## The grid

A 64 x 64 box. The feet stand at y 57, the body fills about x 10 to 54 and y 16 to 56. Ears, horns and leaves may go above 0.

| Field | What it is |
|---|---|
| `kind` | animal, food, plant, sky or thing (used by pickers) |
| `c`, `p`, `a` | main colour, feet, arms (`a` falls back to `p`) |
| `line` | a track colour for sliders when `c` is too pale to see |
| `top` | the y where a hat sits; `hatk` shrinks hats (the frog's eyes are up there) |
| `eye` | `[half the gap between the eyes, y]` |
| `mouth` | y of the mouth. Keep 9 units of body below it: the open mouth is 7.5 tall |
| `cheek` | `[half gap, y]`, only when the default (`eye gap + 7`, `eye y + 6`) falls off a narrow body |
| `brow` | lowers the eyebrows when a cap or topping sits just above the eyes |
| `beak`, `wide` | a beak in place of a mouth; a wide frog mouth |
| `feet: 0`, `arm: 0`, `float: 1` | none; none; bobs in place of stepping |
| `back`, `body` | SVG strings: behind the body, and the body itself. `class="by-o"` paints main colour with the ink outline |
| `box` | `[left, top, right, bottom]` of the whole drawing, measured in a browser. The SVG export crops to it |

Helpers: `o` outlined shape, `f` flat shape, `st` line, `e` / `eo` ellipse, `limb` an outlined line (tails, handles), `both` draws the left
half and mirrors it, `puffs` a cloud of circles with one outline.

## What makes one work

- **Name it from the outline.** One feature does the job: the capybara's orange, the bee's wings, the boba's straw. Two is plenty.
- **The face is the same for everyone.** Don't draw a new one; move it.
- **Ink `#2b201b`, 2.6 wide**, 2.0 to 2.4 for small parts. Flat colour, at most one highlight, no gradients.
- **No part made of ink alone.** Antennae and stems drawn as a dark line vanish on a dark page. Use `limb`, which has a coloured core.

## Look at all 15 moods

Draw the whole row at 84 px on a light and a dark page, then at 32 and 24 px. Things that went wrong, so look for them:

- the blush floated beside a narrow body (boba, cactus, star): set `cheek`
- eyebrows vanished under a cap (mushroom, pudding, mug): set `brow`
- the outline ate a thin point (unicorn horn): make it wider and its stroke thinner
- paws over the eyes read as big eyes until they had arms attached
- hats covered the frog's eyes: set `hatk`
- the exported SVG cut off tails and wings: measure `box`, don't guess it
