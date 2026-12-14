#!/usr/bin/env bash
# Seed demo content (org "acme", 4 repos, labels, issues, PR, release) via the API.
# Usage: FORGEJO_USER=<admin> FORGEJO_PASS=<pw> scripts/seed-demo.sh
set -euo pipefail
B="${FORGEJO_URL:-http://localhost:3400}/api/v1"
A="${FORGEJO_USER:?set FORGEJO_USER}:${FORGEJO_PASS:?set FORGEJO_PASS}"
j() { curl -sf -u "$A" -H 'Content-Type: application/json' "$@"; }
j -X POST $B/orgs -d '{"username":"acme","full_name":"Acme Platform","description":"Shared services and the customer web app","visibility":"public"}' >/dev/null || true
for r in "web-app|Customer-facing web application" "api-gateway|Edge routing, auth and rate limiting" "infra|Terraform and Helm charts" "design-tokens|Colours, spacing and type for all apps"; do
  n=${r%%|*}; d=${r#*|}
  j -X POST $B/orgs/acme/repos -d "{\"name\":\"$n\",\"description\":\"$d\",\"auto_init\":true,\"readme\":\"Default\",\"default_branch\":\"main\"}" >/dev/null || true
done
j -X POST $B/user/repos -d '{"name":"dotfiles","description":"My shell setup","auto_init":true,"default_branch":"main"}' >/dev/null || true
for l in "bug|#dd2b0e" "feature|#1f75cb" "docs|#108548" "priority::high|#ab6100"; do
  j -X POST $B/repos/acme/web-app/labels -d "{\"name\":\"${l%%|*}\",\"color\":\"${l#*|}\"}" >/dev/null || true
done
j -X POST $B/repos/acme/web-app/milestones -d '{"title":"v1.2","description":"Checkout redesign"}' >/dev/null || true
i=0
for t in "Checkout button misaligned on Safari" "Add dark mode toggle to settings" "Document the release process" "Session expires too early on mobile" "Migrate CI to Forgejo Actions" "Slow search on projects page"; do
  i=$((i+1)); lab=$(( (i % 4) + 1 ))
  j -X POST $B/repos/acme/web-app/issues -d "{\"title\":\"$t\",\"body\":\"Steps to reproduce and context for **$t**.\\n\\n- [ ] investigate\\n- [ ] fix\",\"labels\":[$lab],\"milestone\":1}" >/dev/null || true
done
# a branch with a change + pull request
content=$(printf '# Web App\n\nCustomer-facing web application.\n\n## Getting started\n\n```bash\nnpm install\nnpm run dev\n```\n' | base64)
j -X POST $B/repos/acme/web-app/contents/README.md -X PUT -d "{\"content\":\"$content\",\"message\":\"Improve README\",\"branch\":\"main\",\"new_branch\":\"docs/readme\",\"sha\":\"$(j $B/repos/acme/web-app/contents/README.md | python3 -c 'import sys,json;print(json.load(sys.stdin)["sha"])')\"}" >/dev/null || true
j -X POST $B/repos/acme/web-app/pulls -d '{"title":"Improve README with setup steps","head":"docs/readme","base":"main","body":"Adds a getting-started section."}' >/dev/null || true
j -X POST $B/repos/acme/web-app/releases -d '{"tag_name":"v1.1.0","name":"v1.1.0","body":"First public release."}' >/dev/null || true
echo seeded
