---
name: adopt-that-buddy
description: Put a small drawn character (a buddy) on a web page, app, deck or README, with a mood, clothes and a job. Use when someone asks for a mascot, a character, a cute illustration, a friendly empty state, loading, error, offline or success screen, a login form with an animal that covers its eyes, a mascot that peeks over a card, a cute toast, an avatar or character picker, or says "make it cuter", "add a buddy", "add a little animal". 40 characters (cat, bunny, fox, panda, capybara, axolotl, boba, avocado, cactus, robot and more), 15 moods, clothes and props, all drawn in code. Sliders and progress bars with a character are in sparkle-that-page; browser-tab icons are in cutify-that-tab.
metadata:
  author: Huiyan Wan
  version: 1.0.1
---

# Adopt that buddy

One file, `examples/buddy.js`: no images, no build, no packages. Open `examples/adopt.html` to dress one and copy the line.

## Pick the job first

| The page has… | Use | Markup |
|---|---|---|
| an empty list, an error, a wait, a success | a buddy with a ready-made mood and prop | `<span data-buddy="fox" data-spot="empty" data-say="No invoices match that search"></span>` |
| a sign-in or sign-up form | a guard: reads along, covers its eyes for the password | `<form data-buddy-guard="panda">` |
| a card worth a second look | a peek over its top edge on hover and keyboard focus | `<div data-buddy-peek="bunny">` |
| news to tell ("Saved") | a toast with a face | `AdoptThatBuddy.toast('Saved', { buddy: 'star' })` |
| people or teams to tell apart | a picker that remembers the choice | `AdoptThatBuddy.picker(el, { key: 'my-buddy' })` |
| a deck, README, email or app without JavaScript | a plain SVG file | `node scripts/still.mjs fox --mood wow --edge "#fff" > fox.svg` |
| a slider or progress bar | `slider_buddy.js` in sparkle-that-page | `<input type="range" data-buddy="cat">` |

If none fits, one still buddy beside the thing it talks about is enough.

**Spots** (`data-spot`): empty, loading (walks), error, offline, done, saved, welcome, locked, denied, thanks, upgrade, learn, music, coffee, magic, birthday, winter.

## Dress it

`data-mood`, `data-wear` (any mix of clothes and props, separated by commas or spaces), `data-sign` (up to 6 letters on the `sign` prop),
`data-say` (a speech bubble), `data-size` (px, default 96), `data-walk`. Change an attribute later and the buddy changes. `data-mood` and
`data-wear` win over what the spot sets.

The names, always current: `node scripts/still.mjs --list`.

## Use it well

1. **One buddy per screen, in one voice.** Choose the character once for the product and keep it. A page with six different animals is a
   sticker sheet. (Pickers and galleries are the exception.)
2. **The mood follows the facts.** `party` for a real milestone, not for every save. Bad news gets `worried` or `sad` and plain words; never
   a joke, a hat or a dance beside a failed payment or lost work.
3. **The words carry the message.** A buddy is hidden from screen readers. Write the message as text too; `data-say` and toasts already are.
4. **Give it room.** 96 px or more for an empty state, 48 to 64 beside a line of text, 24 at the smallest. Under 32 px use `--plain --no-feet`.
5. **Keep it out of dense work.** Not in table rows, not beside numbers people compare, not on a legal or medical page.
6. **On dark pages** the ink outline melts into the background. That is fine above about 64 px; for small ones, or on a photo, export with
   `--edge "#fff"` for a sticker edge.

## Wire it in

```html
<script src="buddy.js"></script>
<span data-buddy="cat"></span>
```

It starts by itself and picks up elements added later. In a single-page app call `AdoptThatBuddy.destroy()` on teardown. In React, render the
`<span data-buddy>` and leave its children alone: buddy.js fills it. A guard or a peek sets `position: relative` on its element if it had
none, and sits in the space above: leave about 90 px over a guarded form, and check no parent has `overflow: hidden`.

Colours: `calendar` takes the page's `--accent`. The others keep their own.

## Check before you say it is done

- Look at it on the real page: light and dark, 375 px wide, and with reduced motion on (the face changes, nothing moves).
- Tab through the form: the buddy never takes focus or covers a field.
- Turn JavaScript off: the page still says everything it needs to.

## Draw a new one

`references/draw-a-buddy.md` has the grid, the parts and the mistakes already made. After any change to the drawings in the cutify-this repo,
run `node scripts/sync_core.mjs` from the repo root: `slider_buddy.js` carries a copy of the same block.
