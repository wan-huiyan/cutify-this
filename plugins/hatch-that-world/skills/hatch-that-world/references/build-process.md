# Working on a big builder that changes often

Read this when the page's builder is one large file that changes round after round, or when agents do the changes.
A small new page does not need it: the short steps under "The build process" in `SKILL.md` are enough.

These are the habits that kept a 6,000-line single file from breaking.

- **Every look in the brief** (the worlds, the mascot, the caterpillar) was chosen from an options page the owner
  ticked and pasted back.
- **A dated plan file per change** (`YYYY-MM-DD-plan-<thing>.md`) with the owner's words, what it is, the rules,
  and the checks.
- **One agent at a time on the shared file**, top tier, because the builder is one big file and two agents would
  overwrite each other. Name the backups `<file>.bak-<round>-before-<thing>`, and back up fixtures too. While one
  agent runs, write the next plan; dispatch the next only when the first has reported and been checked.
- **Always state agent count and tier** before launching any.
- **A report is not a look.** A report that says "PASS" is not the same as having seen it; one look caught a detached
  head, another a sign floating in the sky.
- **When usage or time runs short**, tell the running agent to stop at a working state (tests green, or restore its
  backup) and write `PROGRESS.md`; copy plans and check scripts out of `/tmp` into a durable handoff folder.
