#!/usr/bin/env bash
# check-all.sh - run every cheap, offline, deterministic check the bundle has, one line each.
#
#   bash scripts/check-all.sh
#
# Output: PASS / FAIL / SKIP + name per check, then "N checks passed, M skipped" (and "K failed" when any).
# Exit 1 if anything FAILed. SKIP means "could not run here" and is never counted as a pass.
# The one skip that could hide a gap in CI (browser smoke test not set up) is turned into a FAIL when CI is set.
#
# Env overrides (used to prove checks can fail, see tests/repo_consistency.py): MARKETPLACE_JSON, README_PATH.
# One-time setup for the browser smoke test:  npm install --prefix tests && npx --prefix tests playwright install chromium

set -u
ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
cd "$ROOT" || exit 2
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
PY=${PYTHON:-python3}
export PYTHONDONTWRITEBYTECODE=1

PASSED=0; FAILED=0; SKIPPED=0
indent() { sed 's/^/        /' | head -"${1:-12}"; }
pass() { printf 'PASS  %s\n' "$1"; PASSED=$((PASSED + 1)); }
fail() { printf 'FAIL  %s\n' "$1"; FAILED=$((FAILED + 1)); [ -n "${2:-}" ] && printf '%s\n' "$2" | indent; return 0; }
skip() { printf 'SKIP  %s  (%s)\n' "$1" "$2"; SKIPPED=$((SKIPPED + 1)); }
skip_unless_ci() { # a missing browser setup must not turn the CI badge green
  if [ -n "${CI:-}" ]; then fail "$1" "would be skipped ($2) but CI must run it"; else skip "$1" "$2"; fi; }

# check NAME cmd...  -> PASS when the command exits 0
check() { local name=$1; shift; local out; out=$("$@" 2>&1); local rc=$?
  if [ $rc -eq 0 ]; then pass "$name"; else fail "$name" "exit $rc: $(printf '%s\n' "$out" | tail -8)"; fi; }

# Syntax check a set of JS files. Files using import/export are copied to .mjs so node parses them as modules.
js_syntax() { local name=$1; shift; local bad="" n=0 f
  for f in "$@"; do n=$((n + 1)); local t=$f
    if grep -qE '^(import|export) ' "$f"; then t="$TMP/esm$n.mjs"; cp "$f" "$t"; fi
    node --check "$t" >/dev/null 2>"$TMP/err" || bad="$bad$f: $(head -1 "$TMP/err")"$'\n'
  done
  if [ -z "$bad" ]; then pass "$name ($n files)"; else fail "$name" "$bad"; fi; }

# browser_suite LABEL FILE -> one PASS/FAIL line per assertion the Playwright test prints; exit 2 = setup missing.
browser_suite() { local label=$1 file=$2 out rc lines l
  if [ ! -d tests/node_modules/playwright ]; then
    skip_unless_ci "$label" "Playwright not installed: npm install --prefix tests && npx --prefix tests playwright install chromium"; return; fi
  out=$(node "$file" 2>&1); rc=$?
  if [ $rc -eq 2 ]; then skip_unless_ci "$label" "$(printf '%s' "$out" | head -1)"; return; fi
  lines=$(printf '%s\n' "$out" | grep -E '^(PASS|FAIL)  ' || true)
  if [ -z "$lines" ]; then fail "$label" "exit $rc: $(printf '%s\n' "$out" | tail -5)"; return; fi
  while IFS= read -r l; do
    case "$l" in PASS*) pass "${l#PASS  }" ;; *) fail "${l#FAIL  }" ;; esac
  done <<< "$lines"
  [ $rc -ne 0 ] && [ -z "$(printf '%s\n' "$lines" | grep '^FAIL')" ] && fail "$label: exited $rc with no FAIL line" "$(printf '%s\n' "$out" | tail -5)"
  return 0
}
TAB=plugins/cutify-that-tab/skills/cutify-that-tab
SPK=plugins/sparkle-that-page/skills/sparkle-that-page
TERM=plugins/cutify-that-terminal/skills/cutify-that-terminal
HATCH=plugins/hatch-that-world/skills/hatch-that-world
POP=plugins/pop-that-readme/skills/pop-that-readme
BUD=plugins/adopt-that-buddy/skills/adopt-that-buddy

echo "== cutify-that-tab"
check "tab: check-favicon.py --self-test (23 fixtures, every FAIL/WARN/UNCHECKED path fires)" "$PY" $TAB/scripts/check-favicon.py --self-test

# Sweep every shipped example. The _dark file is tested as the pair of its light twin, never alone.
sweep() {
  local f base rc n=0 unchecked="" bad=""
  for f in $TAB/examples/*.svg; do
    base=$(basename "$f" .svg)
    case "$base" in *_dark) continue ;; esac
    n=$((n + 1))
    if [ -f "$TAB/examples/${base}_dark.svg" ]; then "$PY" $TAB/scripts/check-favicon.py "$f" --dark "$TAB/examples/${base}_dark.svg" >"$TMP/fav" 2>&1; rc=$?
    else "$PY" $TAB/scripts/check-favicon.py "$f" >"$TMP/fav" 2>&1; rc=$?; fi
    case $rc in
      0) ;;
      3) unchecked="$unchecked $base" ;;
      *) bad="$bad$base (exit $rc)"$'\n' ;;
    esac
  done
  local want="blob_cheer blob_love_rays blob_sparkles" got
  got=$(printf '%s\n' $unchecked | sort | tr '\n' ' ' | sed 's/ $//')
  [ "$got" = "$want" ] || bad="${bad}UNCHECKED set changed: expected [$want] got [$got]"$'\n'
  if [ -z "$bad" ]; then pass "tab: favicon sweep, $n examples, 0 FAIL, only blob_cheer/blob_love_rays/blob_sparkles UNCHECKED (expected)"
  else fail "tab: favicon sweep of $n examples" "$bad"; fi
}
sweep

# Mood favicons live in examples/moods/ (kept out of the starter sweep): every one must PASS, none UNCHECKED.
moods_sweep() { local f n=0 bad=""
  for f in $TAB/examples/moods/*.svg; do n=$((n + 1))
    "$PY" $TAB/scripts/check-favicon.py "$f" >"$TMP/fav" 2>&1 || bad="$bad$(basename "$f") (exit $?)"$'\n'
  done
  if [ $n -gt 0 ] && [ -z "$bad" ]; then pass "tab: mood favicons, $n files, all PASS"; else fail "tab: mood favicon sweep ($n files)" "$bad"; fi; }
moods_sweep
check "tab: buddy icons match their source drawings" node $TAB/scripts/make-buddy-icons.mjs --check
js_syntax "tab: node --check examples/moods/*.js" $TAB/examples/moods/*.js
browser_suite "tab: mood favicon browser test" tests/tab_moods_smoke.mjs
browser_suite "tab: favicon builder browser test" tests/tab_builder_smoke.mjs

echo "== sparkle-that-page"
js_syntax "sparkle: node --check examples/*.js" $SPK/examples/*.js
js_syntax "sparkle: node --check site/*.js (ES modules)" site/*.js
browser_suite "sparkle: headless browser smoke test" tests/sparkle_smoke.mjs
browser_suite "sparkle: wand cursor test" tests/sparkle_wands_smoke.mjs
browser_suite "sparkle: wand gallery test" tests/sparkle_wands_gallery_smoke.mjs
browser_suite "sparkle: twinkling dust test" tests/sparkle_dust_smoke.mjs
browser_suite "sparkle: pointer trails test" tests/sparkle_trails_smoke.mjs
browser_suite "sparkle: confetti test" tests/sparkle_confetti_smoke.mjs
browser_suite "sparkle: floaters test" tests/sparkle_floaters_smoke.mjs
browser_suite "sparkle: scroll companion test" tests/sparkle_scroll_smoke.mjs
browser_suite "sparkle: slider buddy test" tests/sparkle_buddy_smoke.mjs
browser_suite "site: the page that shows everything, in three browsers" tests/site_home_smoke.mjs
browser_suite "site: copy my setup and the extras, in three browsers" tests/site_setup_smoke.mjs
browser_suite "site: Aurora landing page test" tests/site_aurora_smoke.mjs
browser_suite "site: Bubblegum landing page test" tests/site_bubblegum_smoke.mjs
browser_suite "site: effect bridge quick-click test" tests/site_bridge_smoke.mjs

echo "== adopt-that-buddy"
js_syntax "buddy: node --check buddy.js and still.mjs" $BUD/examples/*.js $BUD/scripts/*.mjs
browser_suite "buddy: page jobs, picker and SVG export test" tests/buddy_adopt_smoke.mjs
check "buddy: slider_buddy.js carries the same drawings (sync_core.mjs --check)" node scripts/sync_core.mjs --check

echo "== inspire-that-deck"
browser_suite "deck: element gallery test" tests/deck_gallery_smoke.mjs

echo "== cutify-that-terminal"
check "terminal: bash -n verify-glyphs.sh" bash -n $TERM/scripts/verify-glyphs.sh
if command -v zsh >/dev/null 2>&1; then check "terminal: zsh -n zshrc-starship-split.sh" zsh -n $TERM/examples/zshrc-starship-split.sh
else skip "terminal: zsh -n zshrc-starship-split.sh" "zsh not installed"; fi
bash $TERM/scripts/verify-glyphs.sh --self-test >"$TMP/glyph" 2>&1; rc=$?
case $rc in
  0) pass "terminal: verify-glyphs.sh --self-test" ;;
  3) skip "terminal: verify-glyphs.sh --self-test" "needs Ghostty on macOS; exit 3 = UNCHECKED, nothing verified" ;;
  *) fail "terminal: verify-glyphs.sh --self-test" "exit $rc: $(tail -6 "$TMP/glyph")" ;;
esac

echo "== hatch-that-world"
js_syntax "hatch: node --check scripts/*.cjs" $HATCH/scripts/*.cjs

# sketch_board.cjs: three distinct sketches must PASS and write a board; a blank one and a colour-swap clone must FAIL
# with the right message (exit 1), and a missing file with exit 2. Each failing case proves the check can fire.
SKB="node $HATCH/scripts/sketch_board.cjs"; SKF=tests/fixtures/sketches
sketch_case() { local name=$1 want_rc=$2 want_msg=$3; shift 3; local out rc
  out=$(PWC="$ROOT/tests/node_modules/playwright" $SKB "$@" --out "$TMP/board" 2>&1); rc=$?
  if [ $rc -eq 2 ] && [ "$want_rc" != 2 ] && printf '%s' "$out" | grep -q 'no Chrome'; then skip_unless_ci "$name" "no Chrome / Chromium for Playwright"; return; fi
  if [ $rc -eq "$want_rc" ] && printf '%s' "$out" | grep -q "$want_msg"; then pass "$name"
  else fail "$name" "expected exit $want_rc with '$want_msg', got exit $rc: $(printf '%s\n' "$out" | tail -4)"; fi; }
if [ ! -d tests/node_modules/playwright ]; then
  skip_unless_ci "hatch: sketch_board.cjs fixtures" "Playwright not installed: npm install --prefix tests && npx --prefix tests playwright install chromium"
else
  rm -f "$TMP/board.png"
  sketch_case "hatch: sketch_board passes three distinct sketches" 0 "BOARD OK" $SKF/paper.html $SKF/ink.html $SKF/lantern.html
  [ -s "$TMP/board.png" ] && pass "hatch: sketch_board wrote the board PNG" || fail "hatch: sketch_board wrote the board PNG" "no $TMP/board.png"
  rm -f "$TMP/board.png"
  sketch_case "hatch: sketch_board FAILS a blank sketch (BLANK)" 1 "BLANK: .*blank.html" $SKF/paper.html $SKF/blank.html $SKF/lantern.html
  sketch_case "hatch: sketch_board FAILS a colour-swap clone pair (CLONE)" 1 "CLONE: .*look like the same sketch" $SKF/paper.html $SKF/paper-swap.html $SKF/lantern.html
  sketch_case "hatch: sketch_board FAILS a missing file (exit 2)" 2 "MISSING sketch file" $SKF/paper.html $SKF/ink.html $SKF/nope.html
  [ ! -e "$TMP/board.png" ] && pass "hatch: sketch_board writes no board when a check fails" || fail "hatch: sketch_board writes no board when a check fails" "board.png exists"
fi

echo "== pop-that-readme"
check "pop: record_gif.py --self-test (cursor path starts, ends on target, stays in view, same seed same path)" "$PY" $POP/examples/record_gif.py --self-test
check "pop: check_readme.py --self-test (a tidy README is clean, every slip is caught)" "$PY" $POP/examples/check_readme.py --self-test
check "pop: this README has no broken, empty or huge picture, no dead link inside the repo, no missing alt text" "$PY" $POP/examples/check_readme.py README.md
js_syntax "pop: node --check pieces/make-banner.mjs" $POP/examples/pieces/*.mjs
browser_suite "pop: README pieces test" tests/readme_pieces_smoke.mjs

echo "== repo consistency"
check "repo: marketplace.json valid; versions match plugin.json and SKILL.md" "$PY" tests/repo_consistency.py versions
check "repo: every plugin listed, one SKILL.md each, name matches folder" "$PY" tests/repo_consistency.py skills
check "repo: README relative links and images point at files that exist" "$PY" tests/repo_consistency.py readme-links

echo
if [ $FAILED -gt 0 ]; then echo "$PASSED checks passed, $SKIPPED skipped, $FAILED FAILED"; exit 1; fi
echo "$PASSED checks passed, $SKIPPED skipped"
