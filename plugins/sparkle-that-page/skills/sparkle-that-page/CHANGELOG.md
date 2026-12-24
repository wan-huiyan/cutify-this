# Changelog — sparkle-that-page

Newest first. The skill itself is in `SKILL.md`.

- **v1.9.3** (2026-12-24) — Click cases that 1.9.2 got wrong, each with a browser check. Confetti fires when the page swaps the
  label inside the button on the click ("Copy" becomes "Copied!"). A button that gets `data-stamp` and is hidden by the same click is
  stamped where it was. A `<label>` with a checkbox gets one stamp and one chime, not two, and with a selector such as
  `data-confetti-on=".done"` its text no longer fires when it is unticked, if the page sets the class in a click handler (a `change`
  handler runs too late for the click to see it).
- **v1.9.2** (2026-12-24) — 1.9.1 broke two things, fixed here. A stamp again follows a button that the page moves on the same click.
  Confetti again fires after the page's own click handler, so `data-confetti-on=".done"` bursts when a click marks something done
  (1.9.1 burst when it was unmarked). A hidden or removed button still gets its stamp where it was. New browser checks for each case.
- **v1.9.1** (2026-12-24) — A stamp (`data-stamp`) stays where its button was when the page hides or removes the button on the
  same click. It used to land in the top-left corner. Found on TodoMVC's "Clear completed" button.
- **v1.9.0** (2026-12-24) — `examples/demo.html` is retired. Everything it did is on the
  [live page](https://wan-huiyan.github.io/cutify-this/site/), which shows every effect: sounds, the secret word, the tab that says
  "come back", the pastel trim and the sun and moon switch are now tiles there, and **Copy my setup** gives the lines for
  whatever you switched on, confetti and tab icon included. Both old addresses lead there. Not carried over: your picks are
  no longer remembered after a reload. Two fixes: `cute_sounds.js` no longer throws in Firefox when sounds are switched off
  right after being switched on, and the message from `secret_word.js` no longer shrinks to an empty pill as it fades. The galleries link to the live page, and "Verify" now means your own page.
- **v1.8.2** (2026-12-24) — The demo page's tweak drawer keeps the keyboard inside it in Safari: Shift+Tab used to jump to the page behind.
- **v1.8.1** (2026-12-24) — The effect tests were run in Firefox and in Safari's engine (not on a real iPhone). In Firefox, `bubble` confetti had lost its outline and
  nearly vanished on white: fixed. In Safari, pressing Enter on a button dropped a trail there: fixed. The `crystal` wand and
  the `bear` and `balloon` scroll companions are redrawn under the same names, and the spring `leaf` is a little darker.
- **v1.8.0** (2026-12-24) — A slider buddy's sign can say something: `data-buddy-wear="sign" data-buddy-sign="Thanks"`, up to 6
  letters. A sign without words was blank; it now says `Hi`, as in `adopt-that-buddy`.
- **v1.7.2** (2026-12-23) — The `sign` a slider buddy can hold no longer covers an eye: it is held out beside the face, on all
  40 characters.
- **v1.7.1** (2026-12-23) — The `fairydust` trail is retired: it is faint on light pages, and `glints` does it better. It is out
  of the pickers, and `data-trail="fairydust"` still works. The `fairydust` floater is a different effect and stays.
- **v1.7.0** (2026-12-23) — Much bigger libraries, drawn in one ink-outlined style. Wands 11 → 23 (paw, pencil, dumpling,
  honey…), confetti 13 → 27 (cookies, ducks, letters…) and three motions (`parachute`, `swirl`, `cannons`), floaters
  12 → 22 (jellyfish, kites, tea bags…), scroll companions 11 → 20 looks (boba, bookworm, snail, train…), trails 6 → 20
  (ducklings, a kitten, a train, paw prints…) with a gallery and a guide, slider buddies 8 → 40 with 21 things to wear.
  Redrawn under the same names: the font-character trails, leaves, snowflake, dust, fairydust, petal, and the magical,
  cosmic and moon wands. The comet bar is one flat pink. Every old name still works. The files grew: trail 41 KB,
  scroll 45 KB, floaters 44 KB, unminified.
  Fixed: a slider buddy stays on its slider inside a scrolled box or when the page grows above it; loading a file twice no
  longer leaves a copy that `destroy()` cannot stop; switching reduced motion on mid-visit stops the trail, floaters and bobs.
- **v1.6.0** (2026-12-23) — Slider buddies. `slider_buddy.js` puts a character on any `<input type="range">` or `<progress>`:
  8 of them, 11 faces that follow the value (`data-buddy-moods`), and they dangle, whee, get dizzy, land and take a pat.
  The input stays the real one. New gallery `examples/buddies.html` and `tests/sparkle_buddy_smoke.mjs`.
- **v1.5.0** (2026-11-20) — A tweak drawer on the live demo. A tab on the right edge opens a
  pull-out panel: wand, trail and density, palette, scroll buddy, petals and sounds, grouped, each a labelled
  control. Everything changes the page live, is remembered under one `stp:tweaks` key, and
  **Copy my setup** hands you the exact `<html>` attributes and `<script>` lines for your choices
  (tested by putting them in a blank page). Esc and a close button close it, Tab stays inside, it follows
  light and dark, fits a 390 px phone and skips the slide under reduced motion. The effect files are
  unchanged. New `tests/sparkle_tweaks_smoke.mjs`. Idea credited to huashu-design's Tweaks panel.
- **v1.4.0** (2026-11-11) — Confetti, floaters and the scroll companion get the wand
  treatment: each has a guide in `references/` that tells an agent what makes a good one and
  where to look (licences checked at the source), a gallery page, and far more to pick from.
  Every shape is now drawn as a path instead of a font character or emoji, so it looks the same
  on every system, and every family follows the page's light or dark theme, live. Confetti: 13
  families (paper that flips, curly ribbons, sprinkles, leaves, snow, bubbles that pop, notes,
  paws…), 3 palettes each, four motions (`burst`, `fountain`, `rain`, `pop`) and
  `burst(x, y, { family, palette, motion })`. Floaters: 12 families on one canvas (fireflies,
  dandelion seeds, lanterns, stars, clouds, hearts join the six), three depth layers, and snow
  that shows on white. Scroll: nine new companions (a cat, bunny, bear or frog climber, sprout,
  rocket, caterpillar, moon, balloon) with four states each (`is-moving`, `is-holding`,
  `is-end`) and `data-stp-progress`. Old names and the API still work.
- **v1.3.0** (2026-11-11) — Wands that point the way. The wand cursor is redrawn as
  11 families with different silhouettes (star, magical, wizard, garden, cosmic, candy,
  crystal, moon, ocean, lollipop, pixel), 3 palettes each (`data-wand-palette`), 40 px
  with the click point on the gem and a brighter twin over clickables. The outline
  follows the page, not the system: `data-theme`, then the page background, then the
  colour scheme, the same rule as the trail, repainted live. A page's own
  `--stp-wand` art is never overwritten. Old names still work. New
  `references/wands.md` teaches an agent the anatomy, the families, the quality bar and
  where to look (licences checked at the source). New `examples/wands.html` shows all
  33 wands on light and dark pages; hover one to wear it. New `data-trail="glints"`:
  two-grain fairy dust (motes + twinkling four-point glints) with light and dark
  palettes, safe under a strict CSP. Ideas from morning-fairy's per-world wands.
- **v1.2.0** (2026-11-06) — Ideas back from pomodo, which ships 6 of these effects, plus
  three new effects. Every effect keeps starting on load and gains `start()` next to
  `destroy()` (idempotent; scripts in `<head>` wait for the body). The trail stops its
  animation loop when no dust is moving. The wand glows over things you can click
  (base wand set inline, so a strict CSP only loses the glow). The scroll buddy cheers
  at the bottom (`is-end`). New `data-stamp="Done!"`: a rubber stamp lands with a
  burst and stays on its button while you scroll; `clickConfetti.active()`. New
  `cute_sounds.js` (oscillators only, no AudioContext before the opt-in click, one
  voice per palette), `secret_word.js` (type "magic" for a party; `finale()`), and
  `sky_switch.js` with a no-flash `<head>` snippet that leaves other `data-theme`
  values alone. The browser smoke test grows from 6 to 70 assertions, each new one
  shown to fail when its feature is broken.
- **v1.1.0** (2026-10-28) — Delight budget + animation fixes. New "Step 0 · how
  often will it fire?" (frequency gate, credited to `animate` in
  emilkowalski/skills). Click confetti now fires only on `[data-celebrate],
  [data-confetti]` by default (`data-confetti-on="*"` = every click) and shows a
  single fading glyph under reduced motion; sparkle trail is sparse by default
  (`data-trail-density="storm"` restores the old rate); `.stp-wobble` is gentler
  and hover-gated. Scroll comet/mascot animate `transform` only; confetti canvas
  honors `devicePixelRatio`; confetti / trail / floaters physics is time-based
  (no 2× speed on 120 Hz); palettes come from `--stp-c1…c5` CSS tokens with the
  JS arrays as fallback.
- **v1.0.0** (2026-06-17) — Initial skill: 7 zero-dependency page effects
  (fairy-wand cursor, sparkle trail, scroll-depth indicator, tab-title
  peekaboo, click confetti, ambient floaters, cute-chrome touches), each with
  variants incl. pixel-art; a `candy`/`neon`/`meadow` palette system; a live
  `demo.html`; and a baked-in `prefers-reduced-motion` / touch-no-op / teardown
  accessibility contract.
