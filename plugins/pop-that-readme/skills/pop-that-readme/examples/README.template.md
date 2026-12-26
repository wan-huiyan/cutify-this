<!-- pop-that-readme — fill-in template. Replace every <PLACEHOLDER>, delete unused
     sections, then run the quality checklist in SKILL.md. -->

<!-- Title. The banner carries the name and the promise in one line; make it with
     node SKILL_FOLDER/examples/pieces/make-banner.mjs bee-meadow "Name" --line "What it does" --out docs/readme/banner.svg
     Corporate repo, or a project with its own art? Use a plain title instead: a centred h1 with the name and one emoji. -->
<h1 align="center"><img src="docs/readme/banner.svg" width="100%" alt="<PROJECT-NAME>"/></h1>

<!-- Opening: keep ONE of the three, by what a visitor needs to see (SKILL.md, "First: what does a visitor need to see?").
     Nothing to show at all? Use the static fallback: <img src="docs/hero.svg" width="520" alt="..."/> -->

<!-- A. How it looks: a GIF of it moving, linked to a live page (record it with examples/record_gif.py).
     Several styles? Put the gallery table here instead: one GIF tile per style, each with a caption and an "open live" link. -->
<p align="center">
  <a href="<LIVE-DEMO-URL>"><img src="docs/readme/hero.gif" width="720" alt="<WHAT MOVES, IN ONE SENTENCE>" /></a>
  <br/><sub><WHAT THE READER IS WATCHING.> <a href="<LIVE-DEMO-URL>">Try it live →</a></sub>
</p>

<!-- B. What it does: a small film, 3 to 7 captioned steps (references/small-films.md). -->
<p align="center">
  <img src="docs/readme/how-it-works.svg" width="800" alt="<EVERY STEP, IN ONE PARAGRAPH>" />
  <br/><sub><WHAT IT SHOWS, IN ONE LINE.> The project in it is made up.</sub>
</p>

<!-- C. That it works better: before and after, both real. -->
<table>
<tr><th width="50%">Before</th><th width="50%">After</th></tr>
<tr>
<td><img src="docs/readme/before.png" width="100%" alt="<THE PROBLEM YOU CAN SEE>" /></td>
<td><a href="<LIVE-DEMO-URL>"><img src="docs/readme/after.gif" width="100%" alt="<THE SAME THING, FIXED>" /></a></td>
</tr>
</table>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/<OWNER>/<REPO>" alt="license"></a>
  <a href="https://github.com/<OWNER>/<REPO>/commits"><img src="https://img.shields.io/github/last-commit/<OWNER>/<REPO>" alt="last commit"></a>
  <a href="https://github.com/<OWNER>/<REPO>/releases"><img src="https://img.shields.io/github/v/release/<OWNER>/<REPO>" alt="release"></a>
  <a href="https://claude.com/claude-code"><img src="https://img.shields.io/badge/Claude_Code-skill-orange" alt="Claude Code"></a>
</p>

> **<ONE BOLD SENTENCE: what it does + for whom, concretely — verbs + a specific.>**


<!-- one divider design for the whole page, copied from examples/pieces/dividers/ -->
<img src="docs/readme/divider.svg" width="100%" alt=""/>

## ✨ What it does

<1–2 short paragraphs: the concrete problem someone hits, and the honest payoff.
Lead with the pain, land on the result. Every claim gets a number or a specific.>

| <emoji> Ingredient | Why it matters |
|---|---|
| <emoji> **<feature one>** | <the concrete benefit + a number/specific> |
| <emoji> **<feature two>** | <…> |
| <emoji> **<feature three>** | <…> |

## Why this exists

<The 1–2 non-obvious facts that justify the project. What was broken / missing.>

## Quick start

```bash
<the single most important command — install or first-run>
```

<details><summary><variant install: shell form / git clone / other></summary>

```bash
<alternate commands>
```
</details>

## Usage

```
You: <a realistic request>

<project>: <what it does in response>
```

## 💛 Built with love

<!-- Keep only if others contributed. -->
<p align="center">
  <a href="https://github.com/<OWNER>/<REPO>/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=<OWNER>/<REPO>" alt="contributors" />
  </a>
</p>

## Limitations

- **<What it is NOT.>** <e.g. not a corporate brand mark; SVG-only; small sample.>
- **<Where it's weak / out of scope.>**
- **<A known caveat the honest reader should hear.>**

## License

<LICENSE, e.g. MIT> — see [LICENSE](LICENSE).
