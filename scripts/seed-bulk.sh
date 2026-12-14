#!/usr/bin/env bash
# Seed a large repo (acme/monorepo) for layout tests: ~150 commits with feature branches and merges, 60 issues.
# Usage: FORGEJO_USER=<admin> FORGEJO_PASS=<pw> scripts/seed-bulk.sh
set -euo pipefail
BASE="${FORGEJO_URL:-http://localhost:3400}"
B="$BASE/api/v1"
A="${FORGEJO_USER:?set FORGEJO_USER}:${FORGEJO_PASS:?set FORGEJO_PASS}"
j() { curl -sf -u "$A" -H 'Content-Type: application/json' "$@"; }

j -X POST $B/orgs/acme/repos -d '{"name":"monorepo","description":"Large repo for layout tests: long history, many issues","default_branch":"main"}' >/dev/null || true

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
git init -q -b main
git config user.name "Demo Bot"; git config user.email "bot@example.invalid"
areas=(api web worker cli docs infra auth billing search ui)
verbs=("Fix" "Add" "Refactor" "Improve" "Update" "Remove" "Rename" "Document" "Speed up" "Harden")
n=0
commit() { # $1 = area
  n=$((n+1)); mkdir -p "$1"; echo "change $n $(date +%s%N)" >> "$1/CHANGELOG.md"
  git add -A; git commit -qm "${verbs[$((RANDOM % 10))]} $1: step $n"
}
for i in $(seq 1 20); do commit "${areas[$((i % 10))]}"; done
for f in $(seq 1 10); do
  area=${areas[$((f - 1))]}
  git checkout -qb "feature/$area-$f"
  for k in $(seq 1 $((5 + RANDOM % 6))); do commit "$area"; done
  git checkout -q main
  for k in $(seq 1 3); do commit "${areas[$(((f + 3) % 10))]}"; done
  git merge -q --no-ff "feature/$area-$f" -m "Merge branch 'feature/$area-$f'"
  [ $((f % 3)) -eq 0 ] && git tag "v0.$f.0"
done
for i in $(seq 1 15); do commit "${areas[$((i % 10))]}"; done
git checkout -qb feature/open-work; for k in 1 2 3 4; do commit search; done; git checkout -q main
host=${BASE#*://}; scheme=${BASE%%://*}
git push -q "$scheme://$A@$host/acme/monorepo.git" --all
git push -q "$scheme://$A@$host/acme/monorepo.git" --tags
echo "pushed $(git rev-list --all --count) commits"

titles=("Crash when" "Slow response in" "Wrong label on" "Missing translation in" "Flaky test for" "Add option to" "Support dark mode in" "Memory leak in" "Timeout in" "Broken link in")
for i in $(seq 1 60); do
  t="${titles[$((i % 10))]} ${areas[$(((i * 7) % 10))]} (#$i)"
  j -X POST $B/repos/acme/monorepo/issues -d "{\"title\":\"$t\",\"body\":\"Generated issue $i for layout tests.\"}" >/dev/null
done
echo "created 60 issues"
