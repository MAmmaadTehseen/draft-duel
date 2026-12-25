#!/usr/bin/env bash
# Hands task prompts to Junie one at a time, checks the result, and commits what passes.
#
#   scripts/run-task.sh 01 02 03     run these tasks in order, stop at the first one that fails
#   scripts/run-task.sh --fix 03     continue with uncommitted work after a failure
#   scripts/run-task.sh --check 03   checks and commit only, after working with Junie by hand
#
# Every attempt adds a row to docs/BUILD_LOG.md. Full output goes to .tools/runs/ (not committed).
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

MODEL="${JUNIE_MODEL:-junie-lite}"   # the free tier; anything else may cost credits
ATTEMPTS="${ATTEMPTS:-2}"            # Junie runs per task before stopping for a person
RUN_TIMEOUT="${RUN_TIMEOUT:-45m}"
LOG=docs/BUILD_LOG.md
# Junie may not change what it is measured against.
PROTECTED=(tests/acceptance tests/e2e docs tools scripts .junie/AGENTS.md
  src/core/types.ts src/core/heroes.ts src/core/timing.ts
  package.json package-lock.json vite.config.ts playwright.config.ts tsconfig*.json)

die() { echo "STOP: $*" >&2; exit 1; }

mode=run
case "${1:-}" in
  --fix) mode=fix; shift ;;
  --check) mode=check; shift ;;
esac
[ $# -gt 0 ] || { sed -n '2,8p' "$0"; exit 2; }
[ "$mode" = run ] || [ $# -eq 1 ] || die "--$mode takes one task"
mkdir -p .tools/runs

run_checks() { # task number
  local n=$1 i units=() specs=()
  for i in 01 02 03 04 05; do [[ $i > $n ]] || units+=("tests/acceptance/$i"); done
  for i in 06 07 08 09 11 12 13 14 15 16; do [[ $i > $n ]] || specs+=("tests/e2e/$i"); done
  npx vitest run "${units[@]}" tests/unit && npm run -s typecheck && npm run -s build || return 1
  [ ${#specs[@]} -eq 0 ] || npx playwright test "${specs[@]}"
}

log_row() { # task, how, attempt, result
  local stat; stat=$(git add -AN . && git diff --shortstat -- . ":!$LOG" | sed 's/^ *//')
  echo "| $(date '+%Y-%m-%d %H:%M') | $1 | $2 | $3 | $4 | ${stat:-no changes} |" >> "$LOG"
}

for n in "$@"; do
  files=(docs/tasks/"$n"-*.md)
  [ -f "${files[0]}" ] || die "no task $n in docs/tasks/"
  task=${files[0]}
  title=$(sed -n '1s/^# //p' "$task")
  [ "$mode" != run ] || [ -z "$(git status --porcelain)" ] || die "uncommitted changes. Commit them, or use --fix $n"
  echo "== $title"

  passed=no failure=""
  [ "$mode" = run ] || failure="Continue the unfinished work already in the project."
  for ((try = 1; try <= ATTEMPTS; try++)); do
    out=.tools/runs/$n-$(date +%Y%m%d-%H%M%S)
    how="Junie ($MODEL)"
    [ "$mode" = check ] && how="checks only"

    if [ "$mode" != check ]; then
      head=$(git rev-parse HEAD)
      prompt="$(cat "$task")"
      [ -z "$failure" ] || prompt+=$'\n\n## Fix this first\n\nPart of this task is already in the project. Do not start again.\n\n'"$failure"
      timeout "$RUN_TIMEOUT" ./scripts/junie.sh --model "$MODEL" --trust-project "$prompt" </dev/null 2>&1 | tee "$out-junie.log"
      code=${PIPESTATUS[0]}
      # Junie exits with 0 even when nobody is signed in.
      grep -q 'Cannot find authorization' "$out-junie.log" && die "Junie is not signed in. Run scripts/junie.sh once and sign in."
      [ "$(git rev-parse HEAD)" = "$head" ] || die "Junie made a commit. Look at 'git log' first."
      changed=$(git status --porcelain -- "${PROTECTED[@]}" ":!$LOG")
      if [ -n "$changed" ]; then
        log_row "$n" "$how" "$try" "stopped: changed protected files"
        die "Junie changed files it must not touch:"$'\n'"$changed"
      fi
      if [ "$code" -ne 0 ]; then
        log_row "$n" "$how" "$try" "stopped: Junie exit code $code"
        die "Junie ended with code $code (124 means the time limit). See $out-junie.log"
      fi
      [ -n "$(git status --porcelain -- . ":!$LOG")" ] || die "Junie changed nothing. See $out-junie.log"
    fi

    if run_checks "$n" 2>&1 | tee "$out-checks.log"; then
      passed=yes
      log_row "$n" "$how" "$try" "checks passed"
      break
    fi
    log_row "$n" "$how" "$try" "checks failed"
    [ "$mode" = check ] && break
    failure="These checks fail:"$'\n\n```\n'"$(tail -n 80 "$out-checks.log")"$'\n```'
  done

  [ "$passed" = yes ] || die "task $n still fails. See $out-checks.log, then use --fix $n or --check $n"
  git add -A && git commit -q -m "$title" || die "could not commit"
  echo "== $title: passed and committed"
done
