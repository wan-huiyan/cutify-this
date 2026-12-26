# 0002 — Pull requests merge themselves once `check-all` passes, after a second reader for code

- **Status:** Accepted
- **Date:** 2026-11-13; point 3 added 2026-12-24

## Context
Every pull request here ended with the question "merge when green?", and the answer was always yes. At first `main` had no
protection, so `gh pr merge --auto` merged #27 (wiggle-that-diagram moves to its own repo) six minutes before its checks had
finished.

## Decision
1. `main` changes only through a pull request whose branch is up to date and whose `check-all` check passes (the job in
   `.github/workflows/test.yml`). It needs no approval, and admins aren't exempt.
2. Nobody asks "merge when green?". Turn on auto-merge and let it land: `gh pr merge <n> --auto --squash`.
3. **For a change to code, a second reader answers before auto-merge goes on.** #58 (a stamp stays on its button) was merged on
   green before its reader had answered. It broke two things that no check covered, and #59 repaired them the same day.

## Consequences
- Whoever renames the `check-all` job changes the required check in the same pull request. Otherwise every merge waits for a
  check that never reports.
- Without the protection, `--auto` merges at once again. To see whether it's on:
  `gh api repos/wan-huiyan/cutify-this/branches/main/protection --jq '.required_status_checks.checks'`
  If that answers "Not Found", wait for `check-all` to pass and then merge without `--auto`.
- A branch is deleted only once `gh api repos/wan-huiyan/cutify-this/pulls/<n> --jq .merged` prints `true`.
