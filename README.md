<p align="center">
  <a href="https://wan-huiyan.github.io/cutify-this/site/aurora.html"><img src="docs/readme/hero.gif" width="880" alt="A fairy wand glides across the dark purple Aurora landing page leaving a sparkle trail, a click bursts into confetti, and the page scrolls while a cat mascot rides the scroll indicator."/></a>
  <br/><sub>sparkle-that-page running live on its own landing page: wand cursor, fairy-dust trail, a confetti burst, and the scroll buddy. <a href="https://wan-huiyan.github.io/cutify-this/site/aurora.html">Try it yourself →</a></sub>
</p>

<h1 align="center">cutify-this ✨</h1>
<p align="center"><em>Seven Claude Code skills that make the things you build cute, and check that the cute actually works.</em></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/wan-huiyan/cutify-this" alt="license"/></a>
  <a href="https://github.com/wan-huiyan/cutify-this/actions/workflows/test.yml"><img src="https://github.com/wan-huiyan/cutify-this/actions/workflows/test.yml/badge.svg" alt="tests"/></a>
  <a href="https://github.com/wan-huiyan/cutify-this/commits"><img src="https://img.shields.io/github/last-commit/wan-huiyan/cutify-this" alt="last commit"/></a>
  <a href="https://claude.com/claude-code"><img src="https://img.shields.io/badge/Claude_Code-7_skills-orange" alt="Claude Code: 7 skills"/></a>
  <img src="https://img.shields.io/badge/style-kawaii_but_tested-f472b6" alt="style: kawaii but tested"/>
</p>

> **Ask Claude to "make it cute" and get a favicon that doesn't vanish in a grey tab, page effects that switch off for people who
> asked for less motion, a terminal whose icons provably render, and a README or a whole app with the same care. Every
> skill ships with checks that can fail.**

## 🚀 Install

```bash
/plugin marketplace add wan-huiyan/cutify-this
```

Then install the ones you want (or all seven):

```bash
/plugin install cutify-that-tab@wan-huiyan-cutify-this
/plugin install sparkle-that-page@wan-huiyan-cutify-this
/plugin install adopt-that-buddy@wan-huiyan-cutify-this
/plugin install pop-that-readme@wan-huiyan-cutify-this
/plugin install cutify-that-terminal@wan-huiyan-cutify-this
/plugin install hatch-that-world@wan-huiyan-cutify-this
/plugin install inspire-that-deck@wan-huiyan-cutify-this
```

<details><summary>From a terminal instead, all seven in one go</summary>

```bash
claude plugin marketplace add wan-huiyan/cutify-this
for p in cutify-that-tab sparkle-that-page adopt-that-buddy pop-that-readme cutify-that-terminal hatch-that-world inspire-that-deck; do
  claude plugin install "$p@wan-huiyan-cutify-this"
done
```
</details>

## 🧺 Seven skills at a glance

| | Skill | Say this to Claude | You get | Try it |
|---|---|---|---|---|
| ✨ | [**sparkle-that-page**](#-sparkle-that-page--cute-page-effects) | "make this page more magical" | 11 drop-in effects (23 wands, 20 trails, 27 confetti, 22 floaters, 20 scroll companions, slider buddies, a stamp, sounds…), 3 palettes, zero dependencies | [live demo](https://wan-huiyan.github.io/cutify-this/site/aurora.html) |
| 🎀 | [**cutify-that-tab**](#-cutify-that-tab--a-cute-favicon-that-survives-the-tab) | "put something cute in the browser tab" | 1 SVG favicon from 118 starters in 8 styles, checked against 4 Chrome tab colours; a builder; icons that sleep at night | [builder](https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/builder.html) · [style gallery](https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/styles.html) |
| 🐾 | [**adopt-that-buddy**](#-adopt-that-buddy--a-character-with-a-job) | "add a little animal to this page" | 40 drawn characters with 15 moods, clothes and props, for empty states, forms, cards and toasts; or as a plain SVG | [dress one](https://wan-huiyan.github.io/cutify-this/plugins/adopt-that-buddy/skills/adopt-that-buddy/examples/adopt.html) |
| 🐛 | [**hatch-that-world**](#-hatch-that-world--your-app-as-a-little-world) | "make this dashboard cute, like the morning brief" | your data drawn as a scene, switchable worlds, a mascot with moods | [morning-fairy](https://github.com/wan-huiyan/morning-fairy) |
| 🎟️ | [**inspire-that-deck**](#️-inspire-that-deck--ideas-for-a-cute-deck-not-a-template) | "make my slides cute" | principles plus 27 deck elements shown working (tape, a stamp, an XP bar, a penguin holding your number, a jar that fills…), each with when it fits and when to skip it | [gallery](https://wan-huiyan.github.io/cutify-this/plugins/inspire-that-deck/skills/inspire-that-deck/examples/gallery.html) |
| ⌨️ | [**cutify-that-terminal**](#️-cutify-that-terminal--a-cute-terminal-that-provably-renders) | "make my terminal prettier" | a theme, a rounded Nerd Font, a Starship prompt, and a check for `?` boxes | macOS + zsh |
| 🪄 | [**pop-that-readme**](#-pop-that-readme--a-readme-that-pops) | "give my README a glow-up" | an 11-section front page in this house style, a fill-in template, and 26 drawn dividers, badges and banners | this page |

🪱 **wiggle-that-diagram** (captioned explainer animations for slide decks and reports) now lives in its own repo,
[wan-huiyan/wiggle-that-diagram](https://github.com/wan-huiyan/wiggle-that-diagram).
`/plugin install wiggle-that-diagram@wan-huiyan-cutify-this` still installs it.

<table>
<tr>
<td width="33%" align="center"><a href="#-sparkle-that-page--cute-page-effects"><img src="docs/readme/sparkle-stamp.png" alt="A PAID! rubber stamp landing on a pink button with a burst of hearts"/></a><br/><sub><b>sparkle-that-page</b>: a stamp and a burst for the big moments</sub></td>
<td width="33%" align="center"><a href="#-cutify-that-tab--a-cute-favicon-that-survives-the-tab"><img src="docs/readme/tab-builder.png" alt="The favicon builder with an orange cat sticker shown in four browser tab colours, each marked Reads"/></a><br/><sub><b>cutify-that-tab</b>: build a tab icon and see it pass on all 4 tab colours</sub></td>
<td width="33%" align="center"><a href="#-hatch-that-world--your-app-as-a-little-world"><img src="https://raw.githubusercontent.com/wan-huiyan/morning-fairy/main/docs/mascot-ticket.gif" alt="The morning brief's ticket mascot clicked five ways: a grin, heart eyes, surprise, a wink, then dizzy after five quick clicks, hopping each time as hearts or stars float up"/></a><br/><sub><b>hatch-that-world</b>: your app as a little world, with a mascot that has moods (morning-fairy)</sub></td>
</tr>
<tr>
<td align="center"><a href="https://github.com/wan-huiyan/wiggle-that-diagram"><img src="https://raw.githubusercontent.com/wan-huiyan/wiggle-that-diagram/main/demos/gallery/whiteboard.gif" alt="How an expense claim gets checked, drawn on a whiteboard: a pen draws three receipt cards (hotel $180, dinner $95, taxi $40), an expense policy box wired to each, a coloured reason for each, a manager's Approved note, an expense report with a total of $275, and a Paid tick"/></a><br/><sub><b>wiggle-that-diagram</b> (its own repo now): a diagram that explains itself, step by step</sub></td>
<td align="center"><a href="#️-cutify-that-terminal--a-cute-terminal-that-provably-renders">⌨️<br/><b>No screenshot yet</b></a><br/><sub><b>cutify-that-terminal</b>: a cute prompt, and a check that the icons really render</sub></td>
<td align="center"><a href="#-pop-that-readme--a-readme-that-pops"><img src="plugins/pop-that-readme/skills/pop-that-readme/examples/badges/robot-vouched.svg" height="24" alt="Robot vouched badge"/> <img src="plugins/pop-that-readme/skills/pop-that-readme/examples/badges/human-peeked.svg" height="24" alt="A human peeked badge"/></a><br/><sub><b>pop-that-readme</b>: this page, hand-drawn badges included</sub></td>
</tr>
</table>

## 🎨 Everything it can draw

Every picture here was drawn by the skills' own code, not mocked up. Click one to play with it live.

<table>
<tr>
<td width="50%"><a href="https://wan-huiyan.github.io/cutify-this/site/aurora.html"><img src="docs/readme/site-aurora-collection.png" alt="The Aurora landing page's collection on a dark page: 23 wand cursors, from a gold star to a cat's paw, a pencil and a dumpling in chopsticks, then 27 kinds of confetti, from hearts to cookies, ducks and letters, then the first of 22 floaters, each on its own tile"/></a></td>
<td width="50%"><a href="https://wan-huiyan.github.io/cutify-this/site/bubblegum.html"><img src="docs/readme/site-bubblegum-collection.png" alt="The Bubblegum landing page's collection on a light pink page, under the heading Pick your sparkle. Wear it right now.: a card with 23 wands and a card with 27 kinds of confetti, each with a count badge and a see-all link"/></a></td>
</tr>
<tr>
<td><sub><b>Aurora</b>, the dark landing page: all 92 designs on four shelves (wands, confetti, floaters, scroll companions). Tap one and it takes over the page.</sub></td>
<td><sub><b>Bubblegum</b>, the bright one: the same 92, drawn for a light page.</sub></td>
</tr>
<tr>
<td><a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/confetti.html"><img src="docs/readme/sparkle-confetti-motions.gif" alt="On a plain cream page, hearts, stars, leaves, paw prints, music notes and ribbons burst out in rings, shoot up in fountains, rain down from the top and pop in small clusters, then the page clears"/></a></td>
<td><a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/floaters.html"><img src="docs/readme/sparkle-floaters.gif" alt="On a dark page, glowing paper lanterns drift up, then blinking fireflies wander, then sakura blossoms and petals tumble down, then heart balloons rise on their strings"/></a></td>
</tr>
<tr>
<td><sub><b>Confetti</b> in four of its seven motions: burst, fountain, rain and pop, with six of the 27 kinds.</sub></td>
<td><sub><b>Floaters</b> on a dark page: lanterns, fireflies, sakura and heart balloons, four of the 22.</sub></td>
</tr>
<tr>
<td><a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/scroll.html"><img src="docs/readme/sparkle-scroll-companion.gif" alt="A pixel frog on a dotted rail at the right edge of the scroll gallery climbs down its rail as the page scrolls slowly, clings on during a fast flick, cheers at the very bottom, then returns to the top"/></a></td>
<td><a href="https://wan-huiyan.github.io/cutify-this/site/bubblegum.html"><img src="docs/readme/site-bubblegum-hero.png" alt="The top of the Bubblegum landing page: a giant white SPARKLE headline on hot pink, three glassy cards for sparkle trail, ambient floaters and click confetti, pixel flowers along the bottom, and a pixel cat on the scroll rail top right"/></a></td>
</tr>
<tr>
<td><sub>A <b>scroll companion</b>: the frog climbs down its rail as you read, holds on when you flick fast, and cheers at the bottom.</sub></td>
<td><sub>The top of <b>Bubblegum</b>: a carousel of the effects, with the cat scroll buddy already on its rail.</sub></td>
</tr>
<tr>
<td><a href="https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/moods/moods.html"><img src="docs/readme/tab-moods.png" alt="Twelve buddy tab icons awake and asleep on light and dark tabs: cat, bunny, chick, frog, bear, panda, fox, shiba, hamster, koala, pig and capybara; asleep they have closed eyes and a small z"/></a></td>
<td><a href="https://wan-huiyan.github.io/wiggle-that-diagram/films.html"><img src="https://raw.githubusercontent.com/wan-huiyan/wiggle-that-diagram/main/demos/films/bike-share.gif" alt="Why the station docks run empty: a city from above at 9:00 on a weekday, three train stations with rows of bike docks, station 1's docks all empty outlines, and two blocks of office docks across a river tagged full. The caption reads: Bikes ride one way: offices fill, stations empty."/></a></td>
</tr>
<tr>
<td><sub><b>cutify-that-tab</b>: a tab icon that closes its eyes after 6 pm and whenever you are on another tab.</sub></td>
<td><sub><b>wiggle-that-diagram</b> (its own repo now): a 58-second film on why the bike docks by the stations run empty by 9:00 (made-up data story).</sub></td>
</tr>
</table>

**Every gallery:** [23 wands](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/wands.html) · [20 trails](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/trails.html) · [27 confetti](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/confetti.html) · [22 floaters](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/floaters.html) · [20 scroll companions](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/scroll.html) · [40 slider buddies](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/buddies.html) · [8 favicon styles](https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/styles.html) · [27 deck elements](https://wan-huiyan.github.io/cutify-this/plugins/inspire-that-deck/skills/inspire-that-deck/examples/gallery.html) · [26 README pieces](https://wan-huiyan.github.io/cutify-this/plugins/pop-that-readme/skills/pop-that-readme/examples/pieces/index.html) · [the favicon builder](https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/builder.html) · [52 mood favicons](https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/moods/moods.html) · [3 explainer styles](https://wan-huiyan.github.io/wiggle-that-diagram/)

## 🌱 Used in the wild

<table>
<tr>
<td width="50%"><a href="https://github.com/wan-huiyan/pomodo"><img src="https://raw.githubusercontent.com/wan-huiyan/pomodo/main/docs/hero.gif" alt="Pomodo: Pomo the pixel tomato next to a small team board, where a card gets claimed, another moves to Done, and a Board updated button drops in"/></a></td>
<td width="50%"><a href="https://github.com/wan-huiyan/morning-fairy"><img src="https://raw.githubusercontent.com/wan-huiyan/morning-fairy/main/docs/done-flight.gif" alt="Tapping Done in the morning brief: a heart burst, a pen stroke crosses the card off, and the card flies down into the Resolved list"/></a></td>
</tr>
<tr>
<td><sub><b><a href="https://github.com/wan-huiyan/pomodo">Pomodo</a></b>, a team progress board, runs six of the sparkle effects, adapted: the wand, the fairy dust, the stars on a click, the tab peekaboo, the floating dust, and Pomo climbing the scroll rail (that's our scroll buddy). Its Robot vouched and A human peeked badges are the pop-that-readme ones.</sub></td>
<td><sub><b><a href="https://github.com/wan-huiyan/morning-fairy">morning-fairy</a></b>, a daily brief drawn as a little world, is where hatch-that-world's method comes from: one builder, swappable worlds, a mascot with moods. (Made-up data.)</sub></td>
</tr>
<tr>
<td><a href="https://github.com/wan-huiyan/rewind-that-call"><img src="https://raw.githubusercontent.com/wan-huiyan/rewind-that-call/main/docs/readme/how-it-works.svg" alt="A scrapbook opens. Page one, the meeting: polaroids say it opened by apologising for the slides, the big question came long before the answer, one finding stuck, and it ended on let's plan, not no. Page two, how the deck was made, from the AI's session log: most changes landed on the day of the call, the same instructions had to be given twice, some visuals went missing overnight, the presented version came together last. Page three, next time: a You list (lead with the answer, skip the apology, cut slides you'd introduce with a doubt, end by asking them to choose) and a Your AI list (treat the deadline as a freeze, check every instruction is done, never drop content quietly, build the presenting version first), then Keep these? yes, saved for next time."/></a></td>
<td><a href="https://github.com/wan-huiyan/no-ask-left-behind"><img src="https://raw.githubusercontent.com/wan-huiyan/no-ask-left-behind/main/docs/promo.gif" alt="One loop, two skills: the client's asks become a checklist, the loop runs until each ask is met, and AI clients score every slide"/></a></td>
</tr>
<tr>
<td><sub><b><a href="https://github.com/wan-huiyan/rewind-that-call">rewind-that-call</a></b>, a kind debrief after a client call, turns the call transcript and the AI's session log into a scrapbook retro, and ends on a cute cheer-up page; sparkle-that-page adds its confetti and floating petals.</sub></td>
<td><sub><b><a href="https://github.com/wan-huiyan/no-ask-left-behind">no-ask-left-behind</a></b>, two skills that loop until every client ask is answered, explains itself with a short film on its front page.</sub></td>
</tr>
</table>

---

## ✨ sparkle-that-page — cute page effects

**▶ [Live demo](https://wan-huiyan.github.io/cutify-this/) · landing pages: [Aurora (dark)](https://wan-huiyan.github.io/cutify-this/site/aurora.html) · [Bubblegum (bright)](https://wan-huiyan.github.io/cutify-this/site/bubblegum.html)**

The [full demo page](plugins/sparkle-that-page/skills/sparkle-that-page/examples/demo.html) has a **tweak drawer**: a tab on the right edge opens it, you try wands, trails, palettes and scroll buddies live, then press **Copy my setup** for the exact lines to paste into your page.

Eleven self-contained, **zero-dependency** effects: one short vanilla file each, no npm, no build. Wire them with
`<script>` / `<link>`, then choose options with `data-*` attributes on `<html>`.

<table>
<tr>
<td colspan="2" align="center"><a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/buddies.html"><img src="docs/readme/slider-buddy.gif" width="760" alt="An orange cat stands on a slider. Dragged, it dangles and swings; shaken, it gets dizzy with stars round its head; let go, it lands; pulled to the far end, it puts on a party hat."/></a></td>
</tr>
<tr>
<td colspan="2"><sub><b>New: a slider with feelings.</b> <code>&lt;input type="range" data-buddy="cat"&gt;</code> swaps the dot for a character. It dangles when you drag it, gets dizzy when you shake it, and its face follows the value. <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/buddies.html">Drag it yourself →</a></sub></td>
</tr>
<tr>
<td width="50%"><a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/buddies.html"><img src="docs/readme/slider-buddy-real.gif" alt="Four dark cards: a frog on How hungry are you, a heart on Tip that parties at 25%, a ghost on Volume that goes dizzy at 100%, and a chick that walks along an upload bar and parties when it is done"/></a></td>
<td width="50%"><a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/buddies.html"><img src="docs/readme/slider-buddy-moods.gif" alt="A cat, bunny, chick, frog, ghost, calendar, heart and star go through their faces: happy, heart-eyed, surprised, worried, partying and asleep"/></a></td>
</tr>
<tr>
<td><sub><b>On real controls</b>: you choose which faces go with which values, and a <code>&lt;progress&gt;</code> bar gets one too.</sub></td>
<td><sub><b>Six of the 15 faces</b>, on eight of the 40 characters. All drawn in code, no images to load.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/readme/sparkle-stamp.png" alt="A pink Pay invoice button with a tilted PAID! rubber stamp landing on it and a burst of pastel hearts around it"/></td>
<td width="50%"><img src="docs/readme/sparkle-secret-word.png" alt="The demo page in dark mode covered in confetti after typing the word magic, with a toast that says You found the secret word, a moon button top-left and a muted speaker bottom-left"/></td>
</tr>
<tr>
<td><sub><b>A stamp for the big moments.</b> <code>data-stamp="Paid!"</code> lands a rubber stamp on the button with a burst, and it stays put while you scroll.</sub></td>
<td><sub><b>A secret, a sky and a speaker.</b> Type <i>magic</i> for a party; the moon button flips the theme with no flash on reload; sounds stay off until you press the speaker. (Dark mode.)</sub></td>
</tr>
</table>

<p align="center">
  <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/trails.html"><img src="docs/readme/sparkle-trails.gif" width="760" alt="A mouse pointer crosses the page in waves, followed in turn by three ducklings in a row, a running ginger kitten, a small train puffing smoke, a line of paw prints, drifting petals, and a ball of yarn unrolling its thread"/></a>
  <br/><sub><b>New: something follows your mouse.</b> Ducklings, a kitten that falls asleep when you stop, a train, paw prints, petals, yarn: six of the 20 trails. <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/trails.html">Try them all →</a></sub>
</p>

<p align="center">
  <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/wands.html"><img src="docs/readme/sparkle-wands.png" width="880" alt="23 wand cursors as they look over a link, on a white page and on a dark page: star, magical, wizard, garden, cosmic, candy, crystal, moon, ocean, lollipop, pixel, a cat's paw, a scribbling pencil, a paintbrush, a butterfly net, a bubble wand, dango, a dumpling in chopsticks, a fishing rod, a mushroom, a bitten ice pop, a dandelion and a honey dipper with a bee"/></a>
  <br/><sub>All 23 wand families, as they look over a link, on a light page and a dark page. Each comes in 3 palettes, and the outline flips to suit the page. <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/wands.html">Try every wand as your cursor →</a></sub>
</p>

<p align="center">
  <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/confetti.html"><img src="docs/readme/sparkle-confetti-floaters-scroll.png" width="880" alt="27 kinds of confetti on a light page (hearts, stars, paper, cookies, strawberries, fish, letters, crowns, paper planes, ducks, butterflies and more), 22 kinds of floaters on a dark page (blossoms, lanterns, clouds, jellyfish, goldfish, umbrellas, ghosts, kites, planets, tea bags and more), and 18 scroll companions on a light page (seven pixel climbers, a sprout, rocket, caterpillar, moon, balloon, boba cup, bookworm, snail, spider, train and pufferfish)"/></a>
  <br/><sub>Every confetti and floater, and every scroll companion except the plain ring and comet bar, drawn by the effects themselves. See them move: <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/confetti.html">confetti</a> · <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/floaters.html">floaters</a> · <a href="https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/scroll.html">scroll companions</a></sub>
</p>

| | Effect | File | Variants (`data-*`) |
|---|---|---|---|
| 🪄 | Fairy-wand cursor | `fairy_cursor.js` | `data-wand` = star · magical · wizard · garden · cosmic · candy · crystal · moon · ocean · lollipop · pixel · paw · pencil · paintbrush · net · bubble · dango · dumpling · fishing · mushroom · icepop · dandelion · honey; `data-wand-palette` picks 1 of 3 each; follows light and dark pages ([see all 69](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/wands.html)) |
| ✨ | Sparkle trail | `sparkle_trail.js` | `data-trail` = ducklings · train · kitten · plane · yarn · ribbon (follow you) · paws · webfeet · hops (left behind) · bubbles · petals · leaves · notes · dandelion (drift) · sparkle · star · heart · pixel · glints · fairydust ([try them](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/trails.html)); `data-trail-density="storm"` for the dense version |
| 📜 | Scroll buddy | `scroll_indicator.js` | `data-scroll` = ring · comet · mascot (a cat, bunny, bear, frog, koala, octopus or sloth climber) · sprout · rocket · caterpillar · moon · balloon · boba · bookworm · snail · spider · train · puffer; each one moves, holds on during a fast scroll and cheers at the bottom ([see them all](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/scroll.html)) |
| 🐱 | Slider buddy | `slider_buddy.js` | `data-buddy` = any of the 40 characters in adopt-that-buddy, on an `<input type="range">` or a `<progress>`; `data-buddy-moods="sad,hmm,happy,party"`, `data-buddy-wear="crown"` ([drag them all](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/buddies.html)) |
| 👀 | Tab-title peekaboo | `tab_title_peekaboo.js` | `data-peekaboo-msg`, `data-peekaboo-favicon` |
| 🎉 | Click confetti | `click_confetti.js` | `data-confetti` = heart · star · confetti · paper · ribbon · sprinkles · petal · leaf · snow · bubble · note · paw · pixel · cookie · strawberry · cherry · mushroom · bonbon · fish · letter · crown · plane · tulip · cloud · ladybird · duck · butterfly; 3 palettes each; `data-confetti-motion` = burst · fountain · rain · pop · parachute · swirl · cannons ([see them all](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/confetti.html)) |
| 🌸 | Ambient floaters | `ambient_floaters.js` | `data-floaters` = sakura · leaves · snowflake · bubbles · dust · fairydust · fireflies · dandelion · lanterns · stars · clouds · hearts · paperplanes · jellyfish · goldfish · umbrellas · butterflies · ghosts · kites · notes · planets · teabags, in three depth layers ([see them all](https://wan-huiyan.github.io/cutify-this/plugins/sparkle-that-page/skills/sparkle-that-page/examples/floaters.html)) |
| 🎀 | Cute chrome | `cute_chrome.css` | `.stp-wobble`, `.stp-spinner`, pastel selection and scrollbar |
| ✅ | Stamp | `click_confetti.js` | `data-stamp="Done!"` on any button; the attribute's value is the stamp text |
| 🔔 | Cute sounds | `cute_sounds.js` | a speaker toggle (or your own `data-sound-toggle`); one voice per palette: candy soft square, neon sine, meadow triangle |
| 🤫 | Secret word | `secret_word.js` | `data-secret` (default `magic`); `SparkleThatPage.secretWord.finale()` for "finished everything" |
| 🌙 | Sky switch | `sky_switch.js` + a `<head>` snippet | sets `<html data-theme="light|dark">` before the first paint; leaves other theme names alone |

**Palettes:** `data-palette` = **candy** (default), **neon** (with glow), **meadow**. The CSS tokens `--stp-c1…c6`
in `cute_chrome.css` recolour the sparkle, star and heart trails, the dust floaters, the cute chrome, and confetti once `data-palette` is set.
Wands and most drawn pieces keep their own colours, so a strawberry stays red.

**Cute, but considerate.** The skill decides *how often* an effect fires before how it looks (the "delight budget",
from Emil Kowalski's [animate](https://github.com/emilkowalski/skills) skill):

| | What | Why |
|---|---|---|
| 🎯 | Confetti fires only on `[data-celebrate]` buttons by default; `data-confetti-on="*"` makes every click burst | A burst on every click of an all-day tool stops being a treat |
| 🌬️ | The trail is sparse by default (a sparkle every 24 px of movement) | A storm is for landing pages, not tools |
| ♿ | With reduced motion on, confetti becomes one small piece that fades in place; the trail and floaters stay off | "Fewer and gentler", not nothing |
| 🖱️ | Pointer effects do nothing on touch screens; overlays never block a click or a scroll | Effects never get in the way |
| 🔬 | Confetti is sharp on Retina screens and runs at the same speed on 60 Hz and 120 Hz displays | Physics is time-based, the canvas matches the screen's pixel density |
| 🔇 | Sounds are off until the visitor presses the speaker; nothing audio-related loads before that click | Nobody wants a page that beeps uninvited |
| 🔋 | The trail stops its animation loop when no dust is moving | No battery spent on an empty screen |
| 🧹 | Every effect has `SparkleThatPage.<name>.start()` and `.destroy()` | Switch effects on and off, and clean up on single-page-app route changes |

```text
You:    make the "mark as done" button feel good
Claude: [adds data-stamp="Done!" and click_confetti.js, so a click lands a stamp with a small burst;
         keeps confetti off every other click, since this is an all-day tool]
```

<sub>Prior art, if you'd rather not hand-author: [tholman/cursor-effects](https://github.com/tholman/cursor-effects),
[party.js](https://party.js.org/), [canvas-confetti](https://github.com/catdad/canvas-confetti),
[tsParticles](https://github.com/tsparticles/tsparticles). This bundle stays dependency-free so Claude can write and
wire every effect for you.</sub>

---

## 🐾 adopt-that-buddy — a character with a job

<p align="center">
  <a href="https://wan-huiyan.github.io/cutify-this/plugins/adopt-that-buddy/skills/adopt-that-buddy/examples/adopt.html"><img src="docs/readme/buddy-parade.gif" width="800" alt="Six drawn characters hop and change one after another: a cat gets a crown, a fox puts on glasses and picks up a pencil, a panda covers its eyes, a bunny becomes a wizard, a shiba wears a santa hat and scarf, a robot holds up a sign that says Hi"/></a>
  <br/><sub>Six at a time out of 40. <a href="https://wan-huiyan.github.io/cutify-this/plugins/adopt-that-buddy/skills/adopt-that-buddy/examples/adopt.html">Dress one yourself</a> and copy the line, or save it as an SVG.</sub>
</p>

```html
<script src="buddy.js"></script>
<span data-buddy="fox" data-spot="empty" data-say="No invoices match that search"></span>
```

<p align="center">
  <img src="docs/readme/buddy-guard.gif" width="800" alt="A panda sits on a sign-in form. It reads along while an email is typed, covers its eyes with its paws while the password is typed, and hops when Sign in is pressed; then a bunny peeks over the card next to it"/>
  <br/><sub><code>&lt;form data-buddy-guard="panda"&gt;</code> reads along and covers its eyes for the password. <code>data-buddy-peek="bunny"</code> hides behind a card.</sub>
</p>

| Job | How |
|---|---|
| An empty list, a wait, an error, a success | `data-spot="empty"`, `loading`, `error`, `done` and 13 more: each sets a mood and a prop |
| A form | `data-buddy-guard` |
| A card | `data-buddy-peek` |
| A message | `AdoptThatBuddy.toast('Saved', { buddy: 'star' })`, announced to screen readers |
| Choose your own | `AdoptThatBuddy.picker(element)`, a real radio group that remembers |
| A deck, a README, an app without JavaScript | `node scripts/still.mjs fox --mood wow --edge "#fff" > fox.svg` |

One file, nothing to load. The skill also says when to leave them out: one buddy per screen, no party hats next to bad news.

---

## 🎀 cutify-that-tab — a cute favicon that survives the tab

<p align="center">
  <a href="https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/styles.html"><img src="docs/readme/styles.png" width="820" alt="One cat drawn in eight favicon styles, each shown at 16 px in light and dark browser tabs plus a 64 px enlargement."/></a>
  <br/><sub>One cat, eight styles, each in a real tab chip on Chrome's four tab colours. <a href="https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/styles.html">Open the gallery →</a></sub>
</p>

One SVG file in the browser tab, instead of the 12-file pack a favicon generator gives you. Chrome, Edge and Firefox have supported
`<link rel="icon" type="image/svg+xml">` for years; Safari since Safari 26 (2025), so keep a PNG fallback if older Safari matters.

| | Feature | The specifics |
|---|---|---|
| 🐾 | **118 starters** | 40 drawn buddies with an ink outline and a white edge, 56 pixel-art mascots, and 22 emotion blobs |
| 🎨 | **8 styles** | buddy sticker, kawaii pixel, 1-bit silhouette, Game Boy, NES outline, die-cut sticker, chibi blob, riso two-ink: each with rules written to survive 16 px |
| 🎲 | **Shows choices first** | 3 buddies that fit your product, plus one in another style if the brief suggests it, each run through the checker; you pick |
| ✅ | **A checker that can fail** | `check-favicon.py` scores the icon against Chrome's 4 tab colours, its edge margin and crisp edges: PASS, FAIL or UNCHECKED, with a 21-case self-test. None of the 118 starters fails it |
| 🛠️ | **A favicon builder** | `builder.html`: pick one of 40 buddies, or a pixel subject (6) × style (6) × colour, see it at real size on all 4 tab colours with a live pass/fail from the same rule as the checker, then copy or download the SVG |
| 😴 | **Icons that sleep** | `examples/moods/`: a sleep face for all 40 buddies and 10 pixel mascots, plus sad and starry for the cat; `favicon_mood.js` puts the icon to sleep after bedtime and while the tab is in the background, and shows page state with `CutifyTab.mood.set('sad')` |
| 🔍 | **Tab-size preview** | `preview.html` shows your icon at 16, 32 and 64 px in a real tab chip on all 4 colours, light and dark files side by side |
| 🌗 | **Dark mode that works in Chrome** | Two files and two `<link media>` tags; Chrome ignores `@media` inside a favicon SVG |
| ♻️ | **Replacing an icon?** | Bump `?v=2` on the link. Browsers cache favicons by URL, and a hard refresh won't clear it |
| 📚 | **Sources to study, not copy** | Lospec, OpenMoji, Twemoji, Fluent Emoji, Kenney, Phosphor, with their licences checked |

<table>
<tr>
<td width="50%"><a href="https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/builder.html"><img src="docs/readme/tab-builder.png" alt="The favicon builder: a style list, a grid of characters (cat, bunny, chick, frog, bear and more), and the cat sticker shown at real size in four browser tabs, each marked Reads with its colour difference"/></a></td>
<td width="50%"><a href="https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/moods/moods.html"><img src="docs/readme/tab-moods.png" alt="Twelve buddy tab icons awake and asleep on light and dark tabs: cat, bunny, chick, frog, bear, panda, fox, shiba, hamster, koala, pig and capybara; asleep they have closed eyes and a small z"/></a></td>
</tr>
<tr>
<td><sub><b>The builder.</b> Pick a character, or a pixel subject × style × colour, checked live on all four tab colours. <a href="https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/builder.html">Try it →</a></sub></td>
<td><sub><b>Bedtime.</b> After 6 pm, and whenever you're on another tab, the icon closes its eyes. <a href="https://wan-huiyan.github.io/cutify-this/plugins/cutify-that-tab/skills/cutify-that-tab/examples/moods/moods.html">See them all →</a></sub></td>
</tr>
</table>

```
You:    the browser tab is a blank square. can you put something cute in there?
Claude: [picks 3 buddies that fit the app and draws one NES outline icon, runs the checker,
         shows you all four at real tab size]
You:    the NES one
Claude: [writes static/favicon.svg, wires the <link>, checks it on all 4 tab colours] Done. It passes on all four.
```

<details><summary>🖼️ All 118 starters</summary>

<p align="center">
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_avocado.svg" width="48" height="48" alt="avocado"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_axolotl.svg" width="48" height="48" alt="axolotl"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_bear.svg" width="48" height="48" alt="bear"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_bee.svg" width="48" height="48" alt="bee"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_boba.svg" width="48" height="48" alt="boba"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_bulb.svg" width="48" height="48" alt="bulb"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_bunny.svg" width="48" height="48" alt="bunny"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_cactus.svg" width="48" height="48" alt="cactus"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_calendar.svg" width="48" height="48" alt="calendar"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_capybara.svg" width="48" height="48" alt="capybara"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_cat.svg" width="48" height="48" alt="cat"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_chick.svg" width="48" height="48" alt="chick"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_cloud.svg" width="48" height="48" alt="cloud"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_dino.svg" width="48" height="48" alt="dino"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_egg.svg" width="48" height="48" alt="egg"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_fox.svg" width="48" height="48" alt="fox"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_frog.svg" width="48" height="48" alt="frog"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_ghost.svg" width="48" height="48" alt="ghost"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_hamster.svg" width="48" height="48" alt="hamster"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_heart.svg" width="48" height="48" alt="heart"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_koala.svg" width="48" height="48" alt="koala"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_letter.svg" width="48" height="48" alt="letter"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_moon.svg" width="48" height="48" alt="moon"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_mug.svg" width="48" height="48" alt="mug"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_mushroom.svg" width="48" height="48" alt="mushroom"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_octopus.svg" width="48" height="48" alt="octopus"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_onigiri.svg" width="48" height="48" alt="onigiri"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_panda.svg" width="48" height="48" alt="panda"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_penguin.svg" width="48" height="48" alt="penguin"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_pig.svg" width="48" height="48" alt="pig"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_pudding.svg" width="48" height="48" alt="pudding"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_robot.svg" width="48" height="48" alt="robot"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_sheep.svg" width="48" height="48" alt="sheep"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_shiba.svg" width="48" height="48" alt="shiba"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_sprout.svg" width="48" height="48" alt="sprout"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_star.svg" width="48" height="48" alt="star"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_strawberry.svg" width="48" height="48" alt="strawberry"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_sun.svg" width="48" height="48" alt="sun"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_toast.svg" width="48" height="48" alt="toast"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/buddy_unicorn.svg" width="48" height="48" alt="unicorn"/>
</p>

<p align="center">
<img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_acorn.svg" width="48" height="48" alt="acorn" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_axolotl.svg" width="48" height="48" alt="axolotl" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_bear.svg" width="48" height="48" alt="bear" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_bee.svg" width="48" height="48" alt="bee" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_boba.svg" width="48" height="48" alt="boba" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_bunny.svg" width="48" height="48" alt="bunny" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_bunny_silhouette.svg" width="48" height="48" alt="bunny silhouette" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_cactus.svg" width="48" height="48" alt="cactus" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_capybara.svg" width="48" height="48" alt="capybara" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_cat_love.svg" width="48" height="48" alt="cat love" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_cat_silhouette.svg" width="48" height="48" alt="cat silhouette" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_chick.svg" width="48" height="48" alt="chick" style="image-rendering:pixelated"/>
  <br/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_cloud.svg" width="48" height="48" alt="cloud" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_cloud_silhouette.svg" width="48" height="48" alt="cloud silhouette" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_corgi.svg" width="48" height="48" alt="corgi" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_cow.svg" width="48" height="48" alt="cow" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_cupcake.svg" width="48" height="48" alt="cupcake" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_dango.svg" width="48" height="48" alt="dango" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_donut.svg" width="48" height="48" alt="donut" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_duckling.svg" width="48" height="48" alt="duckling" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_flower.svg" width="48" height="48" alt="flower" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_fox.svg" width="48" height="48" alt="fox" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_frog.svg" width="48" height="48" alt="frog" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_ghost.svg" width="48" height="48" alt="ghost" style="image-rendering:pixelated"/>
  <br/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_ghost_silhouette.svg" width="48" height="48" alt="ghost silhouette" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_ghost_silhouette_dark.svg" width="48" height="48" alt="ghost silhouette dark" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_ghost_tile.svg" width="48" height="48" alt="ghost tile" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_heart_silhouette.svg" width="48" height="48" alt="heart silhouette" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_hedgehog.svg" width="48" height="48" alt="hedgehog" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_ice_cream.svg" width="48" height="48" alt="ice cream" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_macaron.svg" width="48" height="48" alt="macaron" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_mochi_cat.svg" width="48" height="48" alt="mochi cat" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_moon.svg" width="48" height="48" alt="moon" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_mushroom.svg" width="48" height="48" alt="mushroom" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_onigiri.svg" width="48" height="48" alt="onigiri" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_otter.svg" width="48" height="48" alt="otter" style="image-rendering:pixelated"/>
  <br/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_owl.svg" width="48" height="48" alt="owl" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_pancakes.svg" width="48" height="48" alt="pancakes" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_panda.svg" width="48" height="48" alt="panda" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_penguin.svg" width="48" height="48" alt="penguin" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_pig.svg" width="48" height="48" alt="pig" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_planet.svg" width="48" height="48" alt="planet" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_pudding.svg" width="48" height="48" alt="pudding" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_puppy.svg" width="48" height="48" alt="puppy" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_quokka.svg" width="48" height="48" alt="quokka" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_rainbow.svg" width="48" height="48" alt="rainbow" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_seal.svg" width="48" height="48" alt="seal" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_sheep.svg" width="48" height="48" alt="sheep" style="image-rendering:pixelated"/>
  <br/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_shy_cat.svg" width="48" height="48" alt="shy cat" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_star_face.svg" width="48" height="48" alt="star face" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_star_silhouette.svg" width="48" height="48" alt="star silhouette" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_strawberry.svg" width="48" height="48" alt="strawberry" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_sun.svg" width="48" height="48" alt="sun" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_sushi.svg" width="48" height="48" alt="sushi" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_taiyaki.svg" width="48" height="48" alt="taiyaki" style="image-rendering:pixelated"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/pixel_tea_cup.svg" width="48" height="48" alt="tea cup" style="image-rendering:pixelated"/>
  <br/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_blush.svg" width="48" height="48" alt="blush"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_brand_grad.svg" width="48" height="48" alt="brand grad"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_bubble_heart.svg" width="48" height="48" alt="bubble heart"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_cheer.svg" width="48" height="48" alt="cheer"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_cozy.svg" width="48" height="48" alt="cozy"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_dreamy.svg" width="48" height="48" alt="dreamy"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_giggle.svg" width="48" height="48" alt="giggle"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_heart_eyes.svg" width="48" height="48" alt="heart eyes"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_kissy.svg" width="48" height="48" alt="kissy"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_love_rays.svg" width="48" height="48" alt="love rays"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_mint.svg" width="48" height="48" alt="mint"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_party.svg" width="48" height="48" alt="party"/>
  <br/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_proud.svg" width="48" height="48" alt="proud"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_sleepy.svg" width="48" height="48" alt="sleepy"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_smug.svg" width="48" height="48" alt="smug"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_sparkles.svg" width="48" height="48" alt="sparkles"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_starry.svg" width="48" height="48" alt="starry"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_surprise.svg" width="48" height="48" alt="surprise"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_thinking.svg" width="48" height="48" alt="thinking"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_wave.svg" width="48" height="48" alt="wave"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_wide_eye.svg" width="48" height="48" alt="wide eye"/>
  <img src="plugins/cutify-that-tab/skills/cutify-that-tab/examples/blob_woah.svg" width="48" height="48" alt="woah"/>
  <br/>
</p>

Each file is in [`examples/`](plugins/cutify-that-tab/skills/cutify-that-tab/examples), with its name and
vibe listed in the skill's [SKILL.md](plugins/cutify-that-tab/skills/cutify-that-tab/SKILL.md#examples-directory).
</details>

<details><summary>🩺 The four ways a favicon silently breaks (and the fixes)</summary>

| # | Failure | Looks fine in | Breaks in | Fix |
|---|---|---|---|---|
| 1 | **Tab-edge blending** | a preview on a flat dark page | Chrome's rounded tab | a 14×14 tile with a 1-cell outer margin |
| 2 | **Dark-mode mismatch** | one system theme | switching theme | two files + `<link media="(prefers-color-scheme: dark)">` |
| 3 | **Body vanishes on a light tab** | dark previews and dark tabs | Chrome's grey inactive tab `#c2c5be` | tint the body to Tailwind `*-300` or darker, or add a tile |
| 4 | **The old icon won't go away** | incognito | every returning visitor | bump `?v=N` on the `<link>` href |

Number 3 is the subtle one: `prefers-color-scheme` doesn't fix it, because Chrome is in light mode while it shows the
grey inactive tab. The checker catches 1 and 3 before you ship.
</details>

---

## 🐛 hatch-that-world — your app as a little world

<p align="center">
  <img src="https://raw.githubusercontent.com/wan-huiyan/morning-fairy/main/docs/world-tour.gif" width="720" alt="The morning brief as a little world: dragging the sun across the day and back, a click on the mascot that makes it pull a face, then switching between the garden, cosmic, candy and caterpillar worlds, switching to dark and opening the time machine"/>
  <br/><sub>Built with this method: <a href="https://github.com/wan-huiyan/morning-fairy">morning-fairy</a>'s four worlds: garden, cosmic, candy and caterpillar. (Made-up demo data.)</sub>
</p>

The method behind [morning-fairy](https://github.com/wan-huiyan/morning-fairy), written down so your next cute app
starts from it:

| | Feature | The specifics |
|---|---|---|
| 🗺️ | **The scene is the data** | Pick the axis (hours of today, the last 30 days, a funnel's stages), then map each number to a channel: a running amount → the ground's height, items → objects on it, the overall state → the mascot's mood. Missing data is drawn as missing, never as 0 |
| 🌍 | **Worlds you can swap** | A world = colour tokens + one scene drawing + one sound voice. Adding one touches nothing else: an 8-step checklist and real code in `references/world-anatomy.md` |
| 🖱️ | **Clickable, still accessible** | An invisible layer of real links placed from the drawing's geometry; keyboard order follows time order |
| 🧭 | **Pick one of three** | Before the full build it draws three genuinely different worlds (paper-cut, ink wash, lantern night and more), real screenshots of your hero scene with your real data, on one board, then stops and waits for your pick. The pick is saved in `world-picked.md`. Idea borrowed from [huashu-design](https://github.com/alchaincyf/huashu-design) |
| ✅ | **Checks that can fail** | 4 Playwright scripts, each shown failing on the old version first: `copy_identical.cjs` (copied text unchanged), `pixel_regress.cjs` (other worlds didn't move a pixel), `hit_check.cjs` (every drawn thing is clickable and lands on its row) and `sketch_board.cjs` (the three-sketch board refuses a blank sketch or a colour-swap clone) |

```text
You:    make my sales dashboard cute, like the morning brief
Claude: [picks the axis (the last 30 days) and draws it as a garden: revenue is the hill's height, deals are
         flowers, the mascot's mood follows the target; shows you an options page with your real numbers first]
```

Needs Node, Playwright and Chrome for the scripts. Pairs with sparkle-that-page and cutify-that-tab.

---

## 🎟️ inspire-that-deck — ideas for a cute deck, not a template

<p align="center">
  <a href="https://wan-huiyan.github.io/cutify-this/plugins/inspire-that-deck/skills/inspire-that-deck/examples/gallery.html"><img src="docs/readme/deck-gallery.png" width="760" alt="The Buddies set, nine deck elements: a penguin holding a sign that says 90 visitors, a queue of chicks where one chick is 30 visitors, a frog on a path with stops, worried toast before and party toast after, a capybara with a quote, a weather report, a sleeping bunny for parked work, a show of hands, and a jar filling up to £140 of £200"/></a>
  <br/><sub>Nine of the 27 pieces. Every word is made up (a weekend bake sale). <a href="https://wan-huiyan.github.io/cutify-this/plugins/inspire-that-deck/skills/inspire-that-deck/examples/gallery.html">Open the gallery →</a></sub>
</p>

A mood board for your AI, not a deck to fill in. It gives the principles for choosing a cute element, and a live
gallery of single pieces in three sets, each shown working on its own. Your agent builds the deck from **your**
content, then borrows a piece only where a slide has a moment it fits.

| | Feature | The specifics |
|---|---|---|
| 🧭 | **Start from the point** | 8 principles: one star element per slide, hard news stays plain, motion is a bonus, drawn SVG never emoji, real buttons for anything you click |
| 📌 | **Scrapbook pieces** | washi tape, a pinned polaroid, a sticky note that slaps on, torn paper for a quote, white-edged stickers, a stamp on a decision, a checklist you tick live, a receipt, a ticket stub, ribbon bookmarks |
| 🎮 | **Cozy quest pieces** | a bobbing pixel mascot, a dialogue box that types itself, an XP bar you fill by clicking, inventory slots, a loot reveal, a rest-stop campfire |
| 🐧 | **Buddy pieces** | a penguin holding your number, a queue as a chart, a path with stops, before and after, a weather report, a jar that fills |
| 📝 | **Three notes on every piece** | the moment it **fits**, when to **skip it**, and what it must **keep** (a reduced-motion version, contrast, a text count beside a bar) |
| ✅ | **Checks that can fail** | a browser test (31 checks): every piece has its notes, the clickable ones answer a keyboard, nothing moves with reduced motion on, no emoji inside a picture |

```text
You:    make my team retro deck cute
Claude: [writes each slide's point first, then picks three pieces from the gallery: a stamp on the one decision,
         torn paper for a customer's quote, a sticky note for next time; rebuilds them in your deck's colours]
```

---

## 🪱 wiggle-that-diagram — make a diagram explain itself

<p align="center">
  <a href="https://wan-huiyan.github.io/wiggle-that-diagram/films.html"><img src="https://raw.githubusercontent.com/wan-huiyan/wiggle-that-diagram/main/demos/films/library.gif" width="560" alt="What happened when a library branch closed: a padlocked branch beside three bookcases whose gold spines show the rise in loans since June, 18 at Branch A, 11 at Branch B, 2 at the farther Branch C. The caption reads: Loans rose most at the branches nearest Northgate."/></a>
</p>

This one has moved to its own repo: **[wan-huiyan/wiggle-that-diagram](https://github.com/wan-huiyan/wiggle-that-diagram)**. It turns a "how it works"
diagram into a captioned, looping explainer for a slide deck or report, in three styles, paced so people can read it.
It makes explainers for decks and reports rather than cute things, so it lives on its own. The install command here still works, and the
[live films](https://wan-huiyan.github.io/wiggle-that-diagram/) are there too.

---

## ⌨️ cutify-that-terminal — a cute terminal that provably renders

Every terminal-ricing guide ends with "install a Nerd Font, paste this config, enjoy". None of them check. So the
prompt comes back with `?` boxes where the icons should be, and **nothing errored anywhere**: a font name that matches
nothing falls back silently, and a terminal that never got the font just draws boxes.

| | Lever | What it gets you |
|---|---|---|
| 🖥️ | **Terminal** | Ghostty if you have no preference; honest one-liners on iTerm2, kitty, WezTerm and Warp so you can disagree |
| 🎨 | **Theme** | 463 built into Ghostty; `ghostty +list-themes` previews them live. Nothing to install |
| 🔤 | **Font** | A rounded face does more for "cute" than any palette: Maple Mono NF, or Comic Mono if you mean it |
| ❯ | **Prompt** | Starship with the git branch, a dirty-tree mark, and a `❯` that turns red when the last command failed |
| ✅ | **The check** | `verify-glyphs.sh` asks Ghostty which font draws each icon in your real prompt. Exit `0` PASS, `1` FAIL, `3` UNCHECKED, plus `--self-test` to prove the FAIL path still fires |

**The finding it's built on:** Ghostty bundles its own Symbols Nerd Font as a fallback, so icons render in Ghostty even
when your `font-family` is wrong. The terminal you configured looks perfect; only the *other* one shows boxes.

```text
You:    make my terminal prettier
Claude: [suggests a theme and a rounded font, backs up ~/.zshrc and shows the diff, sets up Starship,
         then runs verify-glyphs.sh on your real prompt] PASS: every icon is drawn by the Nerd Font.
```

> ⚠️ **One of these is not like the others.** The other skills drop a file into your project and you undo them by
> deleting it. This one **installs software and edits your `~/.zshrc`**, so it backs the file up first, shows you the
> diff, only appends, and gives you the undo in the same breath. macOS + Homebrew + zsh only.

---

## 🪄 pop-that-readme — a README that pops

The skill behind *this* page. It gives Claude a recipe and a fill-in template for a cute, high-signal front page:

| | Feature | The specifics |
|---|---|---|
| 🧱 | **An 11-section recipe** | hero → badges → one bold promise → captioned demo → why → feature table → install → usage → contributors → limitations → footer |
| 🖼️ | **Ready-made heroes** | an ASCII box hero that works anywhere, and a copy-paste pixel-SVG hero |
| ✍️ | **Voice rules** | the promise is one bold sentence; every claim earns a number; emoji as signposts, not decoration; a real limitations section |
| ☑️ | **A pre-ship checklist** | first screen has the hero, 3+ badges and the promise; a visual project's first screen moves; every GIF links live and fits the budget; no 404 badges; badges are honest |
| 🎞️ | **Show it moving** | a visual project's first screen is a GIF of it moving, linked to a live page; several styles get a gallery, one GIF tile each; `record_gif.py` records it at or under 4 MB a GIF |
| 🤖 | **Hand-drawn status badges** | drawn pills for claims no service can measure, never a fake live metric; sized to sit in a shields.io row, readable on GitHub light and dark; 3 examples to copy |

<p align="center">
  <img src="plugins/pop-that-readme/skills/pop-that-readme/examples/badges/robot-vouched.svg" height="24" alt="Robot vouched: an agent saw it work in a browser"/>
  <img src="plugins/pop-that-readme/skills/pop-that-readme/examples/badges/human-peeked.svg" height="24" alt="A human peeked: a person looked at it before it shipped"/>
  <img src="plugins/pop-that-readme/skills/pop-that-readme/examples/badges/fuelled-by-tea.svg" height="24" alt="Fuelled by tea"/>
  <br/><sub>The three example badges, hand-drawn SVG, 1–1.5 KB each. A picture can't go red, so tests and coverage stay live badges.</sub>
</p>

<p align="center">
  <img src="plugins/pop-that-readme/skills/pop-that-readme/examples/pieces/dividers/toy-train.svg" width="640" alt="A toy train pulling a chick, a frog and a bear along a track"/><br/>
  <img src="plugins/pop-that-readme/skills/pop-that-readme/examples/pieces/dividers/washing-line.svg" width="640" alt="Socks, shirts, mittens and a hat on a washing line"/><br/>
  <img src="plugins/pop-that-readme/skills/pop-that-readme/examples/pieces/banners/capybara-bath.svg" width="560" alt="A banner: a capybara with an orange on its head, dozing in a hot spring beside the words Your project"/><br/>
  <sub><b>New: 26 drawn pieces</b>: 10 dividers, 10 badges, and 6 banners that take your project's name. They move gently and hold still under reduced motion. <a href="https://wan-huiyan.github.io/cutify-this/plugins/pop-that-readme/skills/pop-that-readme/examples/pieces/index.html">See them all →</a></sub>
</p>

```text
You:    give my README a glow-up, it's a wall of text
Claude: [reads the repo, drafts the hero, badge row, one bold promise and a feature table,
         moves the long install notes into a fold, and adds a limitations section]
```

---

## ✅ Checks

```bash
bash scripts/check-all.sh
```

One script runs every check, on every push and pull request (the **tests** badge above). Today it runs 937 checks:

- **Favicons:** the checker's 21-fixture self-test, then every starter SVG on the four Chrome tab colours (0 fail; the
  3 known blobs it can't measure must stay UNCHECKED).
- **Mood favicons:** all 52 pass the checker, and a browser test (89 checks) fakes the clock and a hidden tab to
  prove the icon sleeps at bedtime, wakes at 07:00, and lets a page-state face win.
- **Builder:** a browser test (38 checks) shows the page's pass/fail agrees with `check-favicon.py` on all 132
  builder icons and on 192 shipped files and fixtures, and that copy and download give the right file.
- **Sparkle:** a real Chromium clicks, types and scrolls around the demo and checks 73 things, among them: confetti
  only on celebrate buttons by default; the trail's animation loop stops when idle; the stamp lands and follows its
  button; no sound system exists before the speaker is pressed; the secret word works on the page but not in a text
  box; the theme is set before the first paint; and reduced motion makes everything calmer. Each check was shown to
  fail when its feature is broken.
- **Wands and dust:** all 69 wands render with the click point on the gem; the outline follows the page (a white site
  in dark mode still gets dark ink); a page's own wand art is never overwritten; the twinkling dust stays quiet
  under a strict Content-Security-Policy.
- **Confetti, floaters and scroll companions (367 checks):** every family and palette is drawn as a shape, never a font
  character, and stays visible on a white page and a dark one; each follows the page's theme live; the seven confetti
  motions and the floaters' depth layers move the way they say; the scroll companions track progress and hold on
  during a fast scroll; and the old names still work. Each check was shown to fail when its feature is broken.
- **Buddies on a page (31 checks):** every character, mood and garment draws whole, the form guard and toasts never block a click, and `destroy()` leaves the page as it was.
- **Slider buddies (35 checks):** the buddy stays under the pointer from end to end, the keyboard, events, form reset and focus ring of the
  real input still work, right-to-left and disabled sliders behave, and reduced motion changes only the face.
- **Landing pages (55 checks):** both landing pages offer every family and draw the whole collection with the real
  effects; a tap puts that design on the page; the shelves really appear when scrolled to; a double-click or five
  quick taps leave one copy of each effect running, not several; and nothing scrolls sideways on a phone.
- **Deck gallery (31 checks):** all 27 pieces carry their three notes; the XP bar, checklist and chest answer a click
  and a keyboard; nothing animates with reduced motion on; no emoji inside a picture; no sideways scroll on a phone.
- **Pointer trails (56 checks):** every trail draws on light and dark, followers stay clear of the pointer, and nothing runs while the mouse rests.
- **README pieces (22 checks):** every divider, badge and banner loads, moves, stops under reduced motion, and takes your name.
- **Syntax:** every shipped script parses (JavaScript, Python, bash, zsh).
- **Repo:** marketplace versions match each plugin, skill names match, and every link in this README points at a real
  file.

The terminal glyph check is skipped on machines without Ghostty, so CI does not cover it.

## 🙈 Limitations

- **Claude Code first.** The skills are written for Claude Code. Other agents can read the `SKILL.md` files, but the
  install commands and some steps assume Claude Code.
- **Favicons are SVG only.** No `.ico` fallback, no `apple-touch-icon` or PWA icons; for a polished brand mark, use a
  designer. Most browsers reject animation inside a favicon.
- **The favicon checker is an early warning, not proof.** Its pass mark is calibrated on 5 field cases, and it can't
  measure tile-less blobs (3 starters come back UNCHECKED). Look at the real tab before you ship.
- **The terminal skill is macOS + Homebrew + zsh.** The ideas port to Linux; the commands don't.
- **hatch-that-world needs tools:** Node, Playwright and Chrome.
- **"Cute" is still judged by eye.** Every check here proves something that can fail (contrast, pacing, glyphs, clicks),
  never that it's charming. Look at it.

## 💛 Credits

- **[huashu-design](https://github.com/alchaincyf/huashu-design)** by 花叔 (alchaincyf, MIT): the "add options, not
  bans" idea behind cutify-that-tab's style exploration.
- **[animate](https://github.com/emilkowalski/skills)** by Emil Kowalski: the "should it animate at all" frequency
  gate behind sparkle-that-page's delight budget.
- **[tholman/cursor-effects](https://github.com/tholman/cursor-effects)**: the effect vocabulary (fairy dust,
  snowflake, bubble) sparkle-that-page names its variants after.
- **[huashu-design](https://github.com/alchaincyf/huashu-design)** by 花叔 (MIT), again: the arc path, settling
  hand-wobble and two-ring click ripple behind pop-that-readme's drawn pointer in `record_gif.py`.
- **[Lospec](https://lospec.com/palette-list/dmg-nso)**: the Game Boy greens.

Made by Huiyan Wan with **Claude** (Anthropic) in Claude Code. Version history:
[cutify-that-tab](plugins/cutify-that-tab/skills/cutify-that-tab/CHANGELOG.md) and
[sparkle-that-page](plugins/sparkle-that-page/skills/sparkle-that-page/CHANGELOG.md), and the `## Changelog` section at the
end of the `SKILL.md` for
[cutify-that-terminal](plugins/cutify-that-terminal/skills/cutify-that-terminal/SKILL.md#changelog) and
[pop-that-readme](plugins/pop-that-readme/skills/pop-that-readme/SKILL.md#changelog). For the other skills, see the
[commit history](https://github.com/wan-huiyan/cutify-this/commits/main); wiggle-that-diagram's history moved with it.

## License

MIT, see [LICENSE](LICENSE).
