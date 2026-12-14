#!/usr/bin/env bash
# Create a Forgejo admin user. Usage: scripts/create-admin.sh <username> <email>
set -euo pipefail
cd "$(dirname "$0")/.."
user="${1:?username required}"
mail="${2:?email required}"
pw="$(openssl rand -base64 18)"
docker compose exec -u git forgejo forgejo admin user create \
  --admin --username "$user" --email "$mail" --password "$pw" --must-change-password
echo "Admin '$user' created. Initial password: $pw (must be changed on first login)"
