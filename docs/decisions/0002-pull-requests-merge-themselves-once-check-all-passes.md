# 0002 — Pull requests merge themselves once `check-all` passes, after a second reader for code

- **Status:** Accepted
- **Date:** 2026-11-13; point 3 added 2026-12-24

This covers pull requests from the maintainer and the agents working for them. A contributor's pull request is read first, and
the maintainer decides.

## Context
Pull requests with green checks waited for somebody to ask whether they could be merged. Auto-merge ends that, but `main` had no
protection at first, so `gh pr merge --auto` merged #27 (wiggle-that-diagram moves to its own repo) six minutes before its
checks had finished.

## Decision
1. `main` changes only through a pull request whose branch is up to date and whose `check-all` check passes (the job in
   `.github/workflows/test.yml`). It needs no approval, and admins aren't exempt.
2. Nobody asks whether to merge. Turn on auto-merge and let it land: `gh pr merge <n> --auto --squash`. If another merge gets in
   first, the branch falls behind and auto-merge waits: `gh pr update-branch <n>`.
3. **For a change to code, a second reader answers before auto-merge goes on:** a person or an agent that didn't write the
   change and reads its diff. Code is whatever a plugin ships or runs, so a `SKILL.md`, a script, a page or a workflow. #58 (a
   stamp stays on its button) went in with green checks and an automatic review that found nothing, before that reader had
   answered. It broke two things that no check covered, and #59 (a stamp follows a button that moves) repaired them the same
   day.

## Consequences
- Whoever renames the `check-all` job changes the required check in the settings of `main` just before merging the rename.
  Otherwise every merge waits for a check that never reports.
- Without the protection, `--auto` merges at once again. An admin sees whether it's on with
  `gh api repos/wan-huiyan/cutify-this/branches/main/protection --jq '.required_status_checks.checks'`.
  If that says "Branch not protected", wait for `check-all` to pass and then merge without `--auto`.
- A branch is deleted only once `gh api repos/wan-huiyan/cutify-this/pulls/<n> --jq .merged` prints `true`.
