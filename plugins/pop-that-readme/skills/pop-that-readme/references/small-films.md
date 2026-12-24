# Small films for a README

For a tool whose value is what it **does**. A clip of the output leaves the reader asking what went in and why it matters;
a film of 3 to 7 captioned steps answers that in the time it takes to scroll past. Two to learn from:

- [rewind-that-call](https://github.com/wan-huiyan/rewind-that-call): a scrapbook opens on what happened in a call, turns
  to how the deck was made, and ends on two lists for next time, ticked one by one. 38 seconds, 113 KB, drawn in the same
  style as the decks the tool makes.
- [wiggle-that-diagram](https://github.com/wan-huiyan/wiggle-that-diagram): the static diagram on the left, the loop made
  from it on the right. The pair is the argument; neither half works alone.

## Three ways to make one

| | Use it when | What the README shows | Size |
|---|---|---|---|
| **A. Animated SVG** | the story is captions and a few drawn things that appear, move and change | the SVG itself, in an `<img>` | 50 to 150 KB |
| **B. A wiggle loop** | there is a mechanism to follow (a book travels from shelf to van to desk), or you want it in a slide too | a GIF linked to the live loop | 0.4 to 1 MB |
| **C. A long film** | one to three minutes, or an MP4 is needed | a short GIF linked to the MP4 | 2 to 4 MB |

Start with A. It is the lightest, it stays sharp, and it needs nothing installed to watch.

**A. Animated SVG.** CSS keyframes inside an SVG play in a README `<img>` with no script. Copy
[`pop_film.py`](https://github.com/wan-huiyan/cutify-this/blob/main/docs/readme/scenes/pop_film.py), the script behind this
skill's own film: every time is in seconds, one helper turns them into keyframes, and it refuses to write a film with a
caption that leaves too fast. To make your own, copy the script with the `fonts/` folder beside it, set `OUT` at the top, and
replace the drawings (its cat comes from adopt-that-buddy; `BUDDY` points at that skill's `scripts/still.mjs`). Then:

```bash
uv run --with fonttools --with brotli python pop_film.py
```

Inside an `<img>`, outside fonts and scripts never load, so it embeds only the letters used.

**B. A wiggle loop.** [wiggle-that-diagram](https://github.com/wan-huiyan/wiggle-that-diagram) is a separate skill. Ask it
to "animate this diagram": its default is one live HTML loop with a caption per step. Publish the page, then film it, from your own
repo (this gave a 440 KB GIF from a 35-second loop; `WIGGLE` is that skill's folder):

```bash
uv run --with playwright python WIGGLE/scripts/style-c/gif.py loop.html \
  --out docs/readme/loop.gif --width 640 --fps 5
```

**C. A long film.** Ask wiggle for "an explainer film"; it renders a silent MP4. Then make the GIF:

```bash
ffmpeg -i docs/demo.mp4 -vf "fps=8,scale=800:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" docs/demo.gif
```

Install wiggle for B or C:

```bash
/plugin marketplace add wan-huiyan/wiggle-that-diagram
/plugin install wiggle-that-diagram@wan-huiyan-wiggle-that-diagram
```

## What makes it work

**1. Tell the user's story, not the mechanism.** Write three to seven beats from the
reader's side: the situation they are in, what the tool looks at, what they get, what they
keep. A first draft that showed the tool fixing a misheard number was true but told the
wrong story; the tool's point was the retro around it. Ask the owner "what is this for, in
one sentence?" and check every beat serves that sentence.

**2. Real in shape, invented in content.** "Insight 1" sells nothing, so start from a real run of the tool: what kind of
thing went in, what kind of thing came out, where the surprise was. Then invent everything a reader sees: names, quotes,
numbers, setting. If the real run was private (a client, a colleague), swapping the names is not enough. Have someone who
did not write the film compare it with the source beat by beat, as SKILL.md asks for demos, and start over if the story can
be recognised. Say in the frame that it is made up. Last, list every visible string in the finished file and scan it for names.

**3. Draw it in the project's own current style.** If the tool produces decks in a
scrapbook look, the intro is a scrapbook. A style picked for its own sake (a cassette tape,
a retro terminal) reads as dated or unrelated; the reader should recognise the intro when
they open the real output.

**4. Write the shot list before drawing.** One line per shot: seconds, what is on screen, the caption. One caption says
one thing. Each stays up for at least `max(4.5 seconds, words / 3 + 1.5)`. Keep the loop to 30 to 40 seconds and hold the
last picture a few seconds before it starts again.

**5. Show it, then say it.** A character who gets sleepy and walks off says "this page is dull" faster than the sentence.
Let the caption name what the picture is already doing.

**6. Keep the frame honest and steady.**

- **No camera zoom.** Keep the whole frame in view all the time. A push-in that looked fine
  in the editor cropped every page's title on GitHub, and the owner noticed at once.
- **`@media (max-width)` inside the SVG measures the image, not the screen.** A
  "phone layout" rule fires whenever the README shows the image under that width, on any
  device. Do not use it to crop or zoom; design one frame that reads at about 400 px wide.
- **Reduced motion:** freeze on the most complete frame, e.g.
  `@media (prefers-reduced-motion:reduce){*{animation-delay:-35s!important;animation-play-state:paused!important}}`.
- **Pictures are drawn** (see SKILL.md): no emoji anywhere in the SVG.
- **The first frame says something.** It is what people see while it loads, and wherever motion is off.
- **Say what is made up**, inside the frame: "crumbly is made up".

**7. Look at it the way visitors will.** Take 16 frames spread over the loop, plus one on each side of every cut, and look
at them on one sheet: nothing cut off, no empty beat between shots, no title drawn twice while two versions swap. Then look
at it inside an `<img>` at 800 px and at 390 px wide, in Chrome, Safari and Firefox (or Playwright's three engines), and once with
reduced motion on, opening the SVG directly. After the push, look at the live README.

```html
<p align="center">
  <img src="docs/readme/how-it-works.svg" width="800" alt="Say every beat in one paragraph: who arrives, what they ask for, how it ends."/>
  <br/><sub>What it shows, in one line. The project in it is made up.</sub>
</p>
```
