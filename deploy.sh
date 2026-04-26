#!/usr/bin/env bash
# TasteBuddy Vercel deploy — orchestrates the env-var dance between
# the two linked projects (frontend/ and backend/).
#
# Prereqs:
#   - vercel CLI installed and authenticated
#   - both backend/ and frontend/ already linked (you've done this)
#   - backend/.env populated with real values (already done)
#
# Usage:
#   bash deploy.sh

set -euo pipefail

cd "$(dirname "$0")"
ROOT="$PWD"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"

if [ ! -f "$BACKEND/.env" ]; then
  echo "ERROR: $BACKEND/.env not found" >&2
  exit 1
fi

# Pull values from backend/.env (already gitignored — secrets stay local)
set -a
# shellcheck disable=SC1091
source "$BACKEND/.env"
set +a

require_var() {
  local name="$1"
  if [ -z "${!name:-}" ]; then
    echo "ERROR: $name is empty in backend/.env" >&2
    exit 1
  fi
}

require_var SUPABASE_URL
require_var SUPABASE_ANON_KEY
require_var SUPABASE_SERVICE_ROLE_KEY
require_var JWT_SECRET

env_set() {
  # env_set <project_dir> <KEY> <VALUE>
  local dir="$1" key="$2" val="$3"
  (
    cd "$dir"
    vercel env rm "$key" production -y >/dev/null 2>&1 || true
    printf '%s' "$val" | vercel env add "$key" production >/dev/null
  )
  echo "  $(basename "$dir"): $key set"
}

deploy_prod() {
  # deploy_prod <project_dir> -> echoes production URL
  local dir="$1"
  (
    cd "$dir"
    # --yes skips link/scope prompts; --prod targets production
    vercel --prod --yes 2>&1 \
      | grep -oE 'https://[a-zA-Z0-9.-]+\.vercel\.app' \
      | tail -1
  )
}

echo "==> [1/5] Setting backend env vars on Vercel..."
env_set "$BACKEND" SUPABASE_URL              "$SUPABASE_URL"
env_set "$BACKEND" SUPABASE_ANON_KEY         "$SUPABASE_ANON_KEY"
env_set "$BACKEND" SUPABASE_SERVICE_ROLE_KEY "$SUPABASE_SERVICE_ROLE_KEY"
env_set "$BACKEND" JWT_SECRET                "$JWT_SECRET"
env_set "$BACKEND" FRONTEND_URL              "*"   # placeholder; locked down at the end

echo "==> [2/5] Deploying backend..."
BACKEND_URL="$(deploy_prod "$BACKEND")"
if [ -z "$BACKEND_URL" ]; then
  echo "ERROR: couldn't capture backend URL from vercel output" >&2
  exit 1
fi
echo "  Backend live at: $BACKEND_URL"

echo "==> [3/5] Setting frontend env vars on Vercel..."
env_set "$FRONTEND" VITE_API_URL "${BACKEND_URL}/api"

echo "==> [4/5] Deploying frontend..."
FRONTEND_URL="$(deploy_prod "$FRONTEND")"
if [ -z "$FRONTEND_URL" ]; then
  echo "ERROR: couldn't capture frontend URL from vercel output" >&2
  exit 1
fi
echo "  Frontend live at: $FRONTEND_URL"

echo "==> [5/5] Locking backend CORS to frontend URL & redeploying backend..."
env_set "$BACKEND" FRONTEND_URL "$FRONTEND_URL"
( cd "$BACKEND" && vercel --prod --yes >/dev/null )

echo ""
echo "Done."
echo "  Backend:  $BACKEND_URL"
echo "  Frontend: $FRONTEND_URL"
