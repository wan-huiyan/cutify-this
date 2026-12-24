# Before and after, on an app these skills did not build

![Two copies of TodoMVC side by side. Three todos are added and ticked. The copy on the right has a small calendar icon in its tab, and hearts burst from each box as it is ticked. The copy on the left has a grey globe and no hearts.](before-after.gif)

The app is [TodoMVC](https://github.com/tastejs/todomvc)'s `javascript-es5` example at commit `ff43b02`, MIT
([licence](TodoMVC-LICENSE.md)). 20 seconds. The tab strips are drawn by the recording script, because a headless browser has
none; the icon in the right-hand tab is the app's real [`favicon.svg`](favicon.svg).

## What was added

[`change.diff`](change.diff) is the whole change to the app's `index.html`, plus two files copied beside it:

- `favicon.svg`: `buddy_calendar.svg` from `cutify-that-tab`, unchanged. `check-favicon.py` on it: 4 PASS, 0 FAIL. The skill
  says to show three choices and let the user pick; nobody was there to pick, so the calendar was taken.
- `click_confetti.js` from `sparkle-that-page`, unchanged, limited to a box that has just been ticked
  (`data-confetti-on=".todo-list .toggle:checked"`).

The red lines and the cross around a ticked row are the app's own focus and hover styles. They show only on the right because
one mouse clicks the left copy first and then the right one.

## Where following the skill went wrong

`sparkle-that-page` suggests `data-stamp` for "done" buttons, so `data-stamp="Done!"` was first put on **Clear completed**.
The stamp landed half off the top-left corner of the window. The app hides that button in its own click handler, and the
effect reads the button's position after that, when a hidden element reports `0, 0`. The stamp was taken out of this recording.
Since version 1.9.2 `sparkle-that-page` reads the position first, so the stamp stays where the button was, and follows it if
it moves.

## Record it again

```bash
git clone https://github.com/tastejs/todomvc.git /tmp/todomvc && git -C /tmp/todomvc checkout ff43b02
python3 docs/before-after/record.py /tmp/todomvc   # needs playwright with chromium, ffmpeg and patch
```

The script stops with an error if the three boxes are not ticked on both sides or a page throws.
