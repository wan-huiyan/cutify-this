---
name: pop-that-readme
description: Use when writing, reviewing or upgrading a GitHub or open-source project's README so it pops — a cute, high-signal front page instead of a wall of text. Triggers on "write a README", "make my README pretty/cute/pop", "polish/redo my repo's README", "review my README's layout", "my README is too long", "README template", "repo front page", "add badges / a hero banner / an install section / a demo GIF", "a small film for my README", "how it works animation", "GIF gallery", "open-source my project's readme", "give my repo a glow-up". Picks the opening that fits (a GIF of it moving, a small film of what it does, or a before and after), then builds a badge row, a bold one-line promise, a feature table, a copy-paste install block and an honest limitations section. Ships a fill-in template, a page recorder, a checker for broken or blank pictures, dead links inside the repo and cut-off code, and drawn banners, badges and dividers. Skip for terse internal repos, strict brand templates, or non-README docs (API refs).
---

# Pop That README ✨

Turn a flat, wall-of-text README into a **cute, high-signal front page** people
actually read and screenshot — the polished house style behind repos like
`cutify-this`, `show-and-tell`, and `agent-review-panel`. One template, a baked-in
hero, and a section recipe. Pop, don't pad.

## Problem

A project is good but its README is a grey wall: no hero, no badges, a vague
one-liner, a giant prose dump, and the install command buried at the bottom.
Visitors bounce in seconds. The fix isn't *more* words — it's a **scannable,
characterful front page**: a hero that shows the thing, a value prop you grasp in
one line, an emoji table you skim, and an install block you can copy without
scrolling.

## Context / Trigger conditions

Use when **any** of:

- "Write / generate / redo / polish my README", "make my README pop / cute / pretty".
- "Give my repo a front page / a glow-up", "my README is just a wall of text".
- "Add a hero banner / badges / a feature table / a demo GIF / an install section".
- Open-sourcing a repo and it needs a README that earns a star.

**Skip** if: a terse internal-only repo (a one-paragraph README is correct), a strict
corporate brand template you must follow, or the doc is an API reference / tutorial /
changelog (different shape — see `frontend-design` / technical-writing).

## First: what does a visitor need to see?

Pick the opening by what would convince someone, not by what is easiest to record. **One opening per README.**
A second proof belongs further down, in the section it proves.

| The project's value is… | Open with | Worked example |
|---|---|---|
| **how it looks** (a page, a deck, a theme, a game) | a **GIF of it moving**, linked to the live thing. Several styles: a gallery, one tile each | [cutify-this](https://github.com/wan-huiyan/cutify-this) |
| **what it does for you** (it reads your notes and writes a debrief; it turns one thing into another) | a **small film**: what goes in, what happens, what you get. 3 to 7 captioned steps, 30 to 40 seconds | [rewind-that-call](https://github.com/wan-huiyan/rewind-that-call), a scrapbook whose pages turn |
| **that it works better** (a clearer diagram, a caught mistake, a faster result) | **before and after**, side by side, both real, with the command that shows the difference | [wiggle-that-diagram](https://github.com/wan-huiyan/wiggle-that-diagram), the dull diagram beside the loop it became |
| **what it prints** (a command line tool, a checker) | **before and after**, with its real output as text the reader can copy, or a picture drawn from that output. `record_gif.py` films web pages, not terminals | none yet; do not put it on top of a README whose project is about looks |

**Several tools in one repo?** Open with what they share, moving. One tool's proof goes in that tool's section, however good it is: a
visitor who sees it first thinks the repo is only that tool. (Several *styles* of one tool are different: those open with a gallery.) And never open a friendly project on red error text. (This repo did both
for three days: a favicon failing its check, above the clip of everything the bundle draws.)

The test: cover the text around it. If the opening alone does not say what the project is for, it is the wrong one. A GIF of
a tool's *output* fails this for a tool whose point is the *process*; that is when to make the film.
How to make one, three ways: [`references/small-films.md`](references/small-films.md).

## The recipe — section order (top to bottom)

A README pops when it's **scannable and front-loads value**. Use this order and drop
sections that don't apply. The opening, the badges and the one-sentence promise all sit on the first screen; their order
among themselves is yours (a clip or a gallery reads best right under the title; a before/after, when it **is** the opening, right under the promise).

| # | Section | Why it's there |
|---|---|---|
| 1 | **Title banner, then the opening** (your name on a drawn banner, or a plain title + emoji; then the picture you picked above: GIF, small film, or before/after) | First impression. See **Dress the page**. The static heroes further down are the fallback, for a project with nothing to show. |
| 2 | **Badge row** | Signals it's alive + legit (license, last-commit, version, "Claude Code skill"). |
| 3 | **Value-prop blockquote** (one bold sentence) | The single most important line. What it does + for whom, concretely. |
| 4 | **Demo gallery + `<sub>` captions** | Only if the opening did not already show it. One tile per style or variant, each linked live. Never the same picture twice. |
| 5 | **What it does / Why it exists** | The concrete problem + the honest payoff (1–2 short paras). |
| 6 | **Emoji feature/ingredient table** | The proven recipe — skimmable, one emoji + claim + why per row. |
| 7 | **Quick start / Install** (copy-paste block) | The command, reachable without scrolling far. `<details>` for variants. |
| 8 | **Usage example** | A realistic "you say X → it does Y" snippet. |
| 9 | **Contributors** ("Built with love") | `contrib.rocks` image when others helped. |
| 10 | **Limitations / honesty box** | What it's NOT, and where it's weak. Builds trust; separates it from marketing. |
| 11 | License + links | Short footer. |

## Dress the page

The bundle ships drawings for exactly this, in `examples/pieces/`: 6 banners and 10 dividers that move, 10 still badges (open `index.html`). **Use them by default** for
a personal, playful or friendly project: a README about cute things that is itself plain text between grey lines does not convince
anyone. Leave them out for a corporate or strict-brand repo, or when the project has its own mascot or art: then draw with that.

1. **One banner, as the title.** It carries the name and the one-line promise, so it replaces the text title and tagline; it does not sit
   above them. Keep it inside the `<h1>`, with the name in `alt`, so search and screen readers still find a title:

   ```bash
   node SKILL_FOLDER/examples/pieces/make-banner.mjs bee-meadow "Project name" --line "What it does, in a few words" --out docs/readme/banner.svg
   ```

   ```html
   <h1 align="center"><img src="docs/readme/banner.svg" width="100%" alt="Project name"/></h1>
   ```

   `bee-meadow` `capybara-bath` `cat-window` `frog-pond` `mug-desk` `penguin-fishing`: pick by what suits the project, and not the one a
   sibling repo already has, nor one this page shows as a sample. Keep `--line` to about 35 characters: a longer one shrinks until nobody can
   read it, and the script warns you. GitHub draws a thin line under the `<h1>`; that is expected.

   **It has to share the first screen** (about 900 px tall) with the clip, the badges and the promise. The banner takes 210 px, so show a 16:9
   clip at 600 to 640 px wide, or film a wide, short one (`--size 1040x480`) and show it at full width.
2. **One divider design between the big sections**, in place of every `---`: copy one file from `pieces/dividers/` to `docs/readme/` and use
   `<img src="docs/readme/toy-train.svg" width="100%" alt=""/>`. Same design all the way down.
3. **One or two drawn badges** next to the live ones, six in all so they stay on one line. A claim (`works-offline`, `no-dependencies`,
   `calm-motion`...) must be true of the whole project; a joke (`cat-approved`) needs no proof.

Showing the pieces as samples is not using them. After the render, look: does the page look like the project it describes?

## Reworking a README that has grown

An old README rarely needs more. It needs one of each thing. Before writing, list what is there, then:

- **One overview.** A table *and* a gallery *and* an intro list all summarise the same things: keep one table and one
  gallery, and cut the rest.
- **One order.** With several tools in one repo, the table, the gallery and the sections name them in the same order.
- **One picture per point.** The same picture shown twice, or two stills that prove the same thing: keep the better one. Two clips of
  different behaviour are two points: keep both.
- **Demo everything on the page.** A visitor decides in about ten seconds, and nobody opens a second page to be convinced. For a
  project whose value is how it looks, every feature that can move gets its clip in the README: the strongest first, grouped, never
  behind a link or a fold. Shorten the words, not the demos. Count the clips before and after: a drop needs the owner's yes.
  (swoosh-that-deck went from 46 clips to 1 in a tidy-up, and its owner asked what had happened to them.)
- **List every feature with its picture first: clip, still, or none.** Then film the ones that say still or none, if they can move. A real but
  dull clip gets filmed again closer up.
- **Fold what people look up** (every option, every check, the full list) into `<details>`, with the count in its
  summary line. Leave out in the open what people decide on: the promise, the install line, the limitations.
- **A cropped screenshot of an effect** is usually better as a clip. If the effect is lost in a busy page, build a small
  page that shows only it (a bill with one Pay button for a stamp effect), film that, publish it, and link the clip to it.
- **Change numbers everywhere or nowhere.** Search for every count you touch.

## Read it as a stranger, line by line

Layout checks do not read. After the last edit, go through the words once, top to bottom, and test each line against the repo:

- **Each credit once.** One line per person or project, at the end, listing everything you took from them. Not "again", not a second
  mention in the section that uses it. Search the skills and changelogs for names the credits forgot.
- **"Used by" means used.** Search the other project for your file names or its own words about you. No hit, no tile: a false claim goes
  even when a clip goes with it, and you tell the owner which one.
- **Promises about every part** ("every tool ships with…", "all of them…"): check each one. One exception makes the line false.
- **Counts:** read them from the last test run or the folder, not from the old README. A count that grows with each release is better as
  "over 1,000", or left out.
- **"New", "now", "today", "coming soon":** remove them, or they go stale.
- **The same links twice:** a line of links under a table that already has them is a second overview. Cut it.

## Show it moving

For a project whose value is how it looks. A still describes it; a GIF proves it. The
[cutify-this README](https://github.com/wan-huiyan/cutify-this) is the worked example: the
clip near the top is filmed on a live page, and clicking it opens that page.

**1. Link the clip to a live page.** The reader clicks the thing they just watched.

```html
<p align="center">
  <a href="https://OWNER.github.io/REPO/demo.html"><img src="docs/readme/hero.gif" width="720"
     alt="What moves, in one sentence: the deck flips to slide 2 and the mascot waves"/></a>
  <br/><sub>What you are watching. <a href="https://OWNER.github.io/REPO/demo.html">Try it live →</a></sub>
</p>
```

Turn GitHub Pages on so the link is live: repo **Settings → Pages → Deploy from a
branch → main / root**, or
`gh api -X POST repos/OWNER/REPO/pages -f 'source[branch]=main' -f 'source[path]=/'`.
Open the URL yourself once the Pages build finishes, before you put it in the README. If the
repo publishes with a workflow instead, it may copy only the folders it names: add your new page to it, or the link is a
404 that no local check sees.

**2. Several styles or variants: a gallery, one tile per style.** Three themes, three
decks, three cursor sets: give each its own tile with the GIF, a `<sub>` caption that
names it, and an **open live** link. Size each image by `width`, never `height`, so the
tiles keep their shape as the column narrows. Two or three tiles a row: two when a clip has small text. Pair clips of the same shape, and give
a very wide one its own row, or the row has a hole in it.

- **The gallery may stand in for the hero, and it goes on the first screen.** When there
  are several styles or variants, put the gallery right under the title and tagline,
  above the badges and the value prop. A tall static picture above a gallery pushes the
  moving thing below the fold; a title banner (it moves, and is a quarter as tall as it is wide) is fine.
- **Equal tiles:** each gallery cell `width="33%"` (or `50%`) and each `img` `width="100%"`, so the
  tiles come out the same size.
- **Phones:** GitHub does not stack a table on a phone, so three tiles in a row are about
  70–100 px wide at a 390 px screen. If the phone view matters, use one big GIF hero
  linked live with the gallery below it, or one tile per row.

```html
<table>
<tr>
<td width="33%" align="center"><a href="https://OWNER.github.io/REPO/garden.html"><img src="docs/readme/garden.gif" width="100%" alt="Garden style: flowers sprout as the slides advance"/></a><br/><sub><b>Garden</b>: flowers sprout on every slide · <a href="https://OWNER.github.io/REPO/garden.html">open live</a></sub></td>
<td width="33%" align="center"><!-- same shape: style 2 --></td>
<td width="33%" align="center"><!-- same shape: style 3 --></td>
</tr>
</table>
```

**3. Record it with `examples/record_gif.py`.** It opens the page in headless
Chromium, plays a key/click script at real speed, and encodes a looping GIF:

```bash
uv run --with playwright python SKILL_FOLDER/examples/record_gif.py deck.html docs/readme/garden.gif \
  --size 1280x720 --width 720 --lead 2 --keys "ArrowRight*14:1.9" --tail 1.5 --poster docs/readme/garden.png
# first run only: uv run --with playwright playwright install chromium   (ffmpeg must be on PATH)
```

- **The pointer.** A headless browser draws no mouse pointer, so a click would look like
  an invisible hand. When the key script has a `click=` or `move=` step, the recorder draws
  an arrow that glides to the target and ripples where it clicks (`--cursor auto`, the
  default; `--cursor off` skips it). `move=SELECTOR:secs` glides there and hovers without
  clicking, which shows a hover effect. If the page draws its own cursor (the fairy wand),
  the recorder keeps the page's and does not add an arrow. A pointer *picture* (`cursor: url(...)`, a wand or a paw) is
  drawn in place of the arrow.
- **More steps:** `scroll=#prices:1.2` glides down the page, `drag=#thumb>>160x0:1.5` drags something, `type=magic:2`
  types a word.
- **Drawn or pastel pages:** add `--flat` (no dot pattern, truer colours), and `--scale 2` for sharp small text.
- **The first frame is what people see while the GIF loads.** If it is empty, the README looks broken. The recorder warns;
  `--open-at 2.5` begins the same loop at a better moment.
- **Size budget:** each GIF at or under **4 MB** (the script's default `--max-mb`; it
  steps down frame rate, then colours, then width until it fits), and the GIFs on one
  page under about **10 MB** in total where you can. Every visitor downloads every GIF, so with many clips make each one
  smaller (`--width`, `--fps`, `--max-mb 0.5`). Do not swap a clip for a still, and do not take one off the page to hit the number.
- **Look before you ship.** Pull six evenly spaced frames and look at every one:
  `ffmpeg -i out.gif -vf "select='not(mod(n\,N))',scale=360:-2,tile=3x2" -frames:v 1 sheet.png`
  with N = frame count / 6. You are checking for blank or half-loaded frames, text cut
  off, and that the motion is actually visible. Jumping straight into a section that
  fades in on scroll films empty frames, so give each step time to settle.

**4. Private content never goes public.** If the real thing holds client names,
people, figures or internal wording, do not record it. Build a **fictional demo copy**
first (made-up names, made-up numbers, the same styles), record that, and leak-scan the
copy and the GIF's source page before either is committed (grep for every client,
person and project name you know of, plus any real figures).

- **Invent the demo, do not lightly rename it:** new names, new quotes, new numbers, a new
  setting. Before publishing, check the demo against the real source for shared phrases
  (a sentence carried over with only the names swapped still identifies it).
- **Commit with the GitHub no-reply email on a personal public repo.** Before the first
  commit, `git config user.email <id>+<login>@users.noreply.github.com` (local to that
  repo). A work email in a public commit takes a history rewrite to remove.

**5. Demo the real thing, and keep it real after every change.** The
[after-the-call README](https://github.com/wan-huiyan/after-the-call) is the worked
example: three animated decks, each the skill's own output on an invented call, each
tile linking to the working deck on GitHub Pages.

- **The demo is real output.** Run the project on an invented input and publish what it
  produced (for a skill: what the skill made), under `docs/demo/` so each **open live**
  link opens the working thing, not a mock-up drawn for the README.
- **Film the moments that show the feature.** Script the recording through them, not just
  a scroll: arrow through every slide, and click the thing that animates
  (`--keys "ArrowRight*9:1.75,click=button.xp-btn:1.0,ArrowRight*5:1.75"` fills a quest
  deck's XP bar on camera).
- **Every live demo page gets its own tab icon**, drawn from that page's mascot (see
  `cutify-that-tab`). A page without one shows the browser's grey globe, and the tab is the
  first thing a visitor sees.
- **Say it is made up** in a small label on the page and in one `<sub>` line under the
  gallery.
- **Check the story by its beats, not only its phrases.** Have an agent that did not write
  the demo compare it with the real source beat by beat: the shape of the finding, its
  time windows, the kinds of lists, who said what. Two invented stories passed a shared-
  phrase check and still retold the real call with the names swapped.
- **Any text change means re-recording** every GIF that shows it. Then pull the frame where
  the changed text appears (`ffmpeg -ss <second> -i out.gif -frames:v 1 f.png`) and look.
- **After the push, check what visitors get:** a fresh clone; the Pages build is `built` at
  your commit (`gh api repos/OWNER/REPO/pages/builds/latest --jq '.status+" "+.commit'`);
  `curl` each live demo for a sentence you changed; and the live check below.

## Check it, twice

`examples/check_readme.py` catches what a quick look misses. Each rule is there because a real README broke it.

Run it from your own repo; `SKILL_FOLDER` is the folder this file is in.

```bash
python SKILL_FOLDER/examples/check_readme.py README.md   # before the push: empty or huge pictures, dead links in the repo, no alt text,
                                                 # blank first frames, repeats, code cut off at the side, table order
uv run --with playwright python SKILL_FOLDER/examples/check_readme.py \
  --live https://github.com/OWNER/REPO/tree/BRANCH --shots shots/    # after it: what GitHub really shows
```

Push to a branch and run the live check there **before** merging. Read its list first, then look at every picture it
saves. A picture that did not load leaves only a gap, and a gap is easy to look past: once, a 0-byte GIF passed the link
check, and the page was called good from a screenshot with a hole where the clip belonged.

## Pictures are drawn, never emoji

Inside any **picture** (a diagram SVG, the hero, a badge, a social card, a demo page you
film), every icon is **hand-drawn as SVG paths**. Never put an emoji in one. An emoji is
drawn by each reader's system font, so it looks different on a Mac, on Windows and on
Linux; it cannot take your palette or line weight; and next to drawn shapes it reads as
clip-art. A row of eight emoji in coloured circles is the typical slip: redraw them as a
set.

- **One line style for the whole set:** round caps and joins, one stroke width (about 2.5
  at a 40 px icon), curves a little uneven so it looks drawn, the stroke a darker shade of
  that item's colour, at most one soft tint fill per icon.
- **Same meaning, drawn:** compass, five-petal flower, microphone, wrench and screwdriver,
  alarm clock, footprints, a noodle bowl with steam. Keep each to a few strokes so it reads
  at 1x.
- **Look at it twice, and hand over both renders.** One local HTML page, opened in
  headless Chromium (not a cropped preview), holding (1) the picture at 1x on `#ffffff`
  and on `#0d1117`, and (2) the same SVG at 4x, so every icon is big enough to judge the
  drawing. Screenshot it once and look at both halves. That is one render, a few seconds:
  "the user wanted it quick" is not a reason to skip it, because a hurried icon is the one
  that comes out unreadable. The picture is not done until you can name that render file
  and say what you saw in it.
- **Check with a character scan, not an emoji regex.** List every non-ASCII character in
  the SVG (`python3 -c "import sys;print(sorted({hex(ord(c)) for c in open(sys.argv[1]).read() if ord(c)>127}))" pic.svg`).
  Common emoji ranges miss some symbols: the alarm clock is U+23F0.
- Emoji as **text** wayfinding (a section heading, a feature-table row, a gallery caption)
  is still fine: that is type, not a picture.

## Voice & copy rules

- **Value prop = one bold sentence in a blockquote.** Concrete verbs + the audience.
  Not "a tool for productivity" → "**Turn dense technical findings into a plain-English
  HTML explainer your boss will actually read.**"
- **Every claim earns a number or a specific.** "fast" → "renders in <50ms"; "lots of
  options" → "78 starter SVGs".
- **Emoji as wayfinding, not decoration.** One per feature-row / section header, used
  consistently. Don't sprinkle. Never inside a picture (**Pictures are drawn, never emoji** above).
- **Honesty is a feature.** A real "Limitations" section (small sample, what's not
  covered) reads as confidence, not weakness.
- **Cute, not childish.** Playful copy + a real type/spacing discipline. "The cutest
  dev tool you've ever seen," not a kids' site.

## Baked-in hero recipe

The **fallback** for projects with nothing visual to show (a library, a parser, a
CLI with no interesting output): two zero-dependency heroes you can drop in. If there is
something to show, pick an opening from the table at the top instead. (For richer banners — animated pixel
scenes — hand off to the `pixel-art` and `css-animated-svg-scenes` skills; see
`examples/hero_examples.md` for both heroes in full.)

**A · ASCII box hero** (works literally anywhere, even plain-text viewers):

```
╔══════════════════════════════════════════════════╗
║                                                  ║
║            P R O J E C T   ·   N A M E           ║
║                                                  ║
║        one-line tagline that says the thing      ║
║                                                  ║
╚══════════════════════════════════════════════════╝
```
Wrap it in a fenced code block so the box-drawing characters stay aligned.

**B · Centered pixel/SVG hero** (renders on GitHub):

```html
<p align="center">
  <img src="docs/hero.svg" width="520" alt="<project> — <one-line>"/>
</p>

<h1 align="center">project-name ✨</h1>
<p align="center"><em>one-line tagline that says the thing</em></p>
```
A simple inline pixel hero (a 16×16-grid SVG of `<rect>`s with
`shape-rendering="crispEdges"`, scaled up) is enough; commit it to `docs/`. Link the
image to an interactive/animated version when you have one
(`[![alt](hero.gif)](https://…live demo…)`).

## Badge row (shields.io)

The recurring set — keep 3–5, drop what doesn't apply:

```markdown
[![license](https://img.shields.io/github/license/OWNER/REPO)](LICENSE)
[![last commit](https://img.shields.io/github/last-commit/OWNER/REPO)](https://github.com/OWNER/REPO/commits)
[![release](https://img.shields.io/github/v/release/OWNER/REPO)](https://github.com/OWNER/REPO/releases)
[![Claude Code](https://img.shields.io/badge/Claude_Code-skill-orange)](https://claude.com/claude-code)
```
Add language/test/aesthetic badges as relevant (`python-3.9--3.12`,
`actions/workflows/test.yml/badge.svg`, a `style-arcade%2Fpixel` vanity badge).

## Hand-drawn status badges (jokes and claims with no live data)

Use a drawn badge, not shields.io, for a **claim no service can measure**: "Robot
vouched" (an agent saw it work in a browser), "A human peeked", "Fuelled by tea". Never
draw a badge that imitates a live metric (tests passing, coverage, build, downloads):
a picture cannot go red, so it would lie. Those stay shields.io / Actions badges.
Rule of thumb: if the claim could become false without anyone editing the file, it must
not be a static SVG.

- **Size:** height 20-28 px (24 is the sweet spot), width under ~160 px, so it sits in
  the same row as shields.io badges. Set `width`/`height` on the `<svg>` and a matching
  `viewBox`; add `vertical-align` only if the row looks off.
- **Pattern:** a rounded pill (`rx` = half the height), a ~20 px drawn character on the
  left, a 2-3 word label on the right. Under 4 KB, hand-authored, no `<script>`, no
  `<style>` needing the page.
- **Dark and light:** GitHub shows README SVGs on `#ffffff` and `#0d1117`. Give the pill
  its own solid mid-tone fill (white text passes contrast on it) plus a 1 px
  `#fff` at 35% outline, and it reads on both with no `<picture>`. Use `<picture>` with
  `prefers-color-scheme` only if the badge is transparent or needs two palettes.
- **Text:** GitHub serves README SVGs as `<img>`, so scripts and external fonts never
  load. Use a system font stack (`-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif`)
  and pin the width with `textLength` + `lengthAdjust="spacingAndGlyphs"` so a
  wider fallback font cannot overflow the pill. Outline the text as paths only when the
  exact letterforms matter (it costs size and kills selectable text).
- **Alt text:** `<img alt="Robot vouched: an agent saw this work in a browser">` in the
  README, plus `role="img"`, `aria-label` and `<title>` inside the SVG. Say what the
  claim means, not what is drawn. Link the badge to a page that explains the claim.
- **Check it:** render at 1x and 3x on white and `#0d1117` before shipping.

Before drawing one, look in `examples/pieces/badges/`: ten are ready (**Dress the page** says how to use them).

Examples in `examples/badges/`: `robot-vouched.svg`, `human-peeked.svg`,
`fuelled-by-tea.svg`, and `examples/badges/README.md` (how to copy and recolour).

## Install block (for Claude Code skill/plugin repos)

Lead with the marketplace add; tuck variants in a `<details>`:

````markdown
```bash
/plugin marketplace add OWNER/REPO
/plugin install PLUGIN@MARKETPLACE
```

<details><summary>From a terminal, or copy the skill by hand</summary>

```bash
claude plugin marketplace add OWNER/REPO
claude plugin install PLUGIN@MARKETPLACE
```

Without the plugin system, clone elsewhere and copy the folder that holds `SKILL.md`:

```bash
git clone --depth 1 https://github.com/OWNER/REPO.git /tmp/REPO
mkdir -p ~/.claude/skills && cp -R /tmp/REPO/PATH-TO-THE-SKILL-FOLDER ~/.claude/skills/SKILL
```
</details>
````

Do not tell people to clone a repo straight into `~/.claude/skills/`: when `SKILL.md` sits in a sub-folder,
Claude Code does not find it. After filling in the copy form, run it with `HOME` set to an empty folder and check
that `SKILL.md` lands at `$HOME/.claude/skills/SKILL/SKILL.md`.

## How to apply (existing repo)

1. **Read the repo first** — `plugin.json`/`package.json`, the code, existing README.
   The value prop and feature table must be *true*; pull real numbers/specifics.
2. Copy `examples/README.template.md`, fill every `<PLACEHOLDER>`, delete unused
   sections. Don't ship a placeholder.
3. Pick the opening (table at the top) and make it: a GIF (**Show it moving**), a small film, a before/after, or the
   static fallback. Commit it to `docs/readme/`.
4. **Dress the page**: the banner with the project's own name, one divider design, a true drawn badge or two. Or say in one line why not.
5. **Preserve** anything the old README had that's still accurate (install handles,
   troubleshooting links, contributor credits) — additive, not a wipe.
6. Run `check_readme.py`, then the **quality checklist** below.

## Quality checklist (verify before shipping)

**One question first.** Look at the first screen: does it look like the thing it describes, and is the best of it already moving? If not, stop
and fix that; the rest of this list cannot save it.

- [ ] `check_readme.py` has no FAIL on the file and on the pushed branch, its WARNs were read, and every page picture it
      saved was looked at.
- [ ] The opening was picked by what a visitor needs to see (looks, does, or works better), and says it with the words covered.
- [ ] The page is dressed: a banner with this project's own name as the title, one divider design in place of `---`, true drawn badges. If not, the reason was said.
- [ ] First screen (no scroll) has: the opening, ≥3 badges, and the value-prop sentence.
- [ ] Every line was read against the repo (**Read it as a stranger**): credits once each, "used by" checked, counts from the last run.
- [ ] One overview table, one gallery, one order; no picture appears twice; lookup tables are folded.
- [ ] Value prop is **one bold sentence**, concrete, names the audience.
- [ ] Every feature-table claim has a number or a specific (no "fast / powerful / easy").
- [ ] Install command is copy-paste correct and appears above the fold-ish.
- [ ] Every GIF of something live links to it (GitHub Pages or a demo URL you opened). Every GIF is at or
      under 4 MB, every demo clip is on the page and moving (if they total over about 10 MB, they were made smaller, not removed), and six sampled frames were
      looked at (none blank, no text cut off).
- [ ] With several styles of one tool, the GIF gallery sits right under the title and tagline, with no tall static picture above it.
- [ ] Gallery cells are equal (`width="33%"` or `50%`) with no holes, and their images `width="100%"` (equal tiles); if
      the phone view matters, there is one big GIF hero or one tile per row.
- [ ] A fictional demo is invented (new names, quotes, numbers, setting), and was checked
      against the real source for shared phrases.
- [ ] On a personal public repo, every commit's author email is the GitHub no-reply
      address (`git log --format='%ae'`), set before the first commit.
- [ ] No picture contains an emoji: every SVG's non-ASCII characters were listed and none
      is an emoji or symbol glyph; each drawn icon was looked at alone at 4x and in place at
      1x on white and `#0d1117`.
- [ ] The demo is the project's real output on an invented input, hosted live; the recording
      clicks through the moments that show the feature; every live demo page has its own
      tab icon; the story was checked beat by beat against the real source by an agent that
      did not write it.
- [ ] A recording that clicks something shows a pointer gliding to it (or the page's own cursor), and
      you looked at a frame of it landing.
- [ ] After any demo text change, every GIF showing it was re-recorded and the frame with
      the change was looked at; after the push, the Pages build is `built` at your commit and
      the live README's first screen was looked at.
- [ ] If there is a small film: it tells the user's story, every caption is up for at least 4.5 seconds, the first frame
      says something, it says what is made up, it holds still for reduced motion, and frames at 800 px and 390 px were
      looked at ([`references/small-films.md`](references/small-films.md)).
- [ ] A real **Limitations** section exists (not omitted).
- [ ] Badge/owner/repo slugs resolve (no 404 shields).
- [ ] Renders cleanly on GitHub (preview it) — tables aligned, code fences closed,
      `<p align="center">` blocks balanced.
- [ ] Badges are honest: anything that implies a live measurement (tests, coverage, build,
      version) is a live shields.io/Actions badge; hand-drawn badges only carry jokes or
      claims a person or agent made, and the claim is true today.
- [ ] Contributors credited if anyone else helped (`contrib.rocks`).

## Examples directory

- `README.template.md` — the full fill-in template (every section, `<PLACEHOLDER>`s).
- `hero_examples.md` — the ASCII box hero + a worked pixel-SVG hero (the fallback), copy-and-edit.
- `record_gif.py` — records a page or deck as a looping README GIF under a size budget, with a poster PNG and a drawn pointer; it can click, drag, type and scroll (`--self-test` runs offline).
- `check_readme.py` — checks the file, and the page GitHub shows (`--self-test` breaks a README on purpose, once per rule).
- `pieces/` — 10 dividers, 10 badges, 6 banners, a gallery and `make-banner.mjs`.
- `badges/` — three hand-drawn status-badge SVGs (robot, girl peeking over a wall, teacup) + how-to.

## See also

- **`cutify-that-tab`** / **`sparkle-that-page`** — sibling skills in the `cutify-this`
  bundle (and good examples of the house style in their own READMEs).
- **`pixel-art`**, **`css-animated-svg-scenes`** — for authoring a richer animated hero.
- **`show-and-tell`** — the arcade/honesty aesthetic this recipe descends from.

## Changelog

- **v1.11.0** (2026-12-26) — Dress the page. The banners, dividers and drawn badges were mentioned once, inside the badge section, so no
  README made with this skill used them, this repo's own included. They are now a step, a row of the recipe, part of the template and a
  line of the checklist. `check_readme.py` counts a banner inside the `<h1>` as the title, not as a second opening, and warns about a
  plain title, grey lines left under a banner, and a clip hidden in a fold. `make-banner.mjs` warns when the small line gets too small to read.
  The recorder takes `:.9` as a wait and says so when something covers what it clicks. Learned from five runs of this skill on this repo.
- **v1.10.0** (2026-12-26) — One opening, meant. Several tools in one repo open with what they share, and one tool's proof stays in its own
  section. New: a line-by-line read for repeated credits, untrue "used by" tiles, stale counts and promises that cover too much.
  `check_readme.py` now warns about two openings and about a link credited twice. The table of openings was cut in two by an empty line;
  fixed. Every demo stays
  on the page. Learned from this repo's own README, which opened on a failing check and thanked the same project three times, and from
  swoosh-that-deck's, which lost 45 of its 46 clips to a tidy-up.
- **v1.9.0** (2026-12-24) — Pick the opening first: a GIF for how it looks, a small film for what it does, before and after
  for proof. Film advice moved to `references/small-films.md`, with three ways to make one. New: how to rework a README that
  has grown, and `check_readme.py`. The recorder can drag, type and scroll, shows a page's own pointer picture, and no longer
  films torn frames while it scrolls a page. Learned from rebuilding this repo's own README, and from the films on
  rewind-that-call and wiggle-that-diagram.
- **v1.8.0** (2026-12-24) — The demo-film kit (`examples/film/`) and step 5b are gone: wiggle-that-diagram makes
  the film, and one `ffmpeg` line turns its MP4 into a README GIF. The install block now copies the folder that holds
  `SKILL.md` instead of cloning a whole repo into `~/.claude/skills/`.
- **v1.7.0** (2026-12-23) — 26 drawn pieces in `examples/pieces/`: dividers, badges, and banners that take your project's name.
- **v1.6.0** (2026-11-26) — A demo film as the other way to build the intro animation
  (step 5b): the skill ships `examples/film/` (a frame-by-frame SVG film kit, a render
  script that checks every frame in node, renders stills, an MP4 and a GIF under a size
  limit, and the fonts), with the clone-an-imposter demo as the worked example. Offered when
  the story needs many moving pieces, an MP4 too, or a sibling repo's look. One checklist line.
- **v1.5.0** (2026-11-20) — An intro animation that explains the tool: a new section on
  telling the user's story in beats, real examples anonymised, the project's own style, a
  storyboard with reading time, an animated SVG with embedded font subsets, no camera zoom
  (a push-in cropped every title on GitHub), `@media` inside an SVG measuring the image
  rather than the screen, a reduced-motion freeze, and looking at frames at 800 px and
  390 px. One new checklist item. Prompted by the rewind-that-call intro, which took four
  rounds: wrong story, placeholder examples, a dated style, then titles cropped by a zoom.
- **v1.4.0** (2026-11-20) — The recorder draws a pointer. `record_gif.py` glides a drawn
  arrow to each `click=` target along a slightly wobbly arc and ripples on the click, moving
  the real mouse so hover effects and sparkle trails show too. New `move=SELECTOR:secs` step,
  `--cursor auto|on|off`, a seeded path so reruns match, no arrow on a page that draws its
  own cursor, and `--self-test`. Show it moving step 3 and the checklist say so. Idea from
  huashu-design's `cursor.jsx` (arc, settling wobble, two-ring ripple), written fresh.
- **v1.3.0** (2026-11-20) — Pictures are drawn, never emoji: a new section with a line-style
  recipe for hand-drawn icon sets, a two-scale look (each icon at 4x, the picture at 1x on
  white and `#0d1117`) and a non-ASCII character scan instead of an emoji regex (U+23F0
  slips past the usual ranges). Show it moving gains step 5, demo the real thing: real
  output on an invented input, a recording that clicks through the feature, a tab icon on
  every live demo page, a beat-by-beat fiction check, re-record after any text change, and
  checks on the live result after the push. Three new checklist items. Prompted by a README
  built with v1.2.1 whose diagram put eight emoji in coloured circles, and whose demo
  needed three rounds to stop retelling the real call.
- **v1.2.1** (2026-11-20) — Show it moving, made explicit: with several styles the GIF
  gallery may stand in for the hero and goes right under the title and tagline, above
  badges and value prop; gallery cells `width="33%"` with images `width="100%"`; GitHub
  does not stack a table on phones (three tiles are about 70–100 px wide at 390 px), so
  use one big GIF hero or one tile per row when the phone view matters; a fictional demo
  is invented, not lightly renamed, and checked against the real source for shared
  phrases; commit with the GitHub no-reply email on personal public repos. Four new
  checklist items.
- **v1.2.0** (2026-11-20) — Show it moving: a new recipe section right after the
  section order. A visual project's first screen is a GIF of it moving, linked to a live
  GitHub Pages page; several styles get a gallery table, one GIF tile each with a caption
  and an "open live" link; `examples/record_gif.py` records the GIF under a 4 MB budget
  and you look at six frames before shipping; private content is recorded only from a
  fictional demo copy. The static pixel/ASCII heroes are now the fallback. Two new
  checklist items. Prompted by a README built with this skill that showed three animated
  decks as a still SVG and a diagram.
- **v1.1.0** (2026-11-06) — Hand-drawn status badges: a recipe for drawn pill badges
  that carry claims no service can measure ("Robot vouched", "A human peeked"), never
  a fake live metric; size, dark/light, system-font and alt-text rules; three example
  SVGs in `examples/badges/`; a new "badges are honest" checklist line. Idea from the
  pomodo README's hand-drawn badges.
- **v1.0.0** (2026-06-17) — Initial skill: the house-style README recipe (11-section
  order), voice/copy rules, baked-in ASCII + pixel-SVG hero recipes, badge + install
  patterns, a fill-in template, and a pre-ship quality checklist.
