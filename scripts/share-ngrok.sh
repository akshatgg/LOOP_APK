#!/bin/bash
# Share LOOP over a public ngrok URL.
#
#   ./scripts/share-ngrok.sh            production build of the web app (fast, recommended for demos)
#   ./scripts/share-ngrok.sh --dev      Next.js dev server instead (hot reload, slower first loads)
#   ./scripts/share-ngrok.sh --seed     also reset + load the sample data first (local only — wipes users/listings/orders)
#   NGROK_DOMAIN=loop-demo.ngrok-free.app ./scripts/share-ngrok.sh   use your reserved/static ngrok domain
#
# Expects the API repo (LOOP_API) cloned next to this one, as ../LOOP_API or ../loop-api.
# Point API_DIR at it if it lives somewhere else:  API_DIR=~/code/LOOP_API ./scripts/share-ngrok.sh
#
# Only the web app (port 5130) is exposed. It proxies /api and /media to the API on localhost:8110,
# so the API and database are never reachable from the internet directly.
# Press Ctrl+C to stop everything this script started.

set -e
WEB_DIR=$(cd "$(dirname "$0")/.." && pwd)
PARENT=$(dirname "$WEB_DIR")
if [ -z "$API_DIR" ]; then
  for candidate in "$PARENT/LOOP_API" "$PARENT/loop-api"; do
    if [ -f "$candidate/alembic.ini" ]; then API_DIR="$candidate"; break; fi
  done
fi
if [ -z "$API_DIR" ] || [ ! -f "$API_DIR/alembic.ini" ]; then
  echo "Can't find the API. Clone https://github.com/akshatgg/LOOP_API next to this folder, or set API_DIR=/path/to/LOOP_API"
  exit 1
fi
LOGS="$WEB_DIR/.logs"
mkdir -p "$LOGS"
MODE="prod"
SEED=""
for arg in "$@"; do
  case "$arg" in
    --dev) MODE="dev" ;;
    --seed) SEED="1" ;;
    *) echo "Unknown option: $arg"; exit 1 ;;
  esac
done

command -v ngrok >/dev/null || { echo "ngrok is not installed: brew install ngrok/ngrok/ngrok"; exit 1; }
ngrok config check >/dev/null 2>&1 || { echo "ngrok has no auth token yet: ngrok config add-authtoken <token>"; exit 1; }
POETRY=$(command -v poetry || echo "$HOME/.local/bin/poetry")
PIDS=()
cleanup() {
  echo ""
  echo "Stopping…"
  for pid in "${PIDS[@]}"; do kill "$pid" 2>/dev/null || true; done
}
trap cleanup EXIT INT TERM

free_port() {
  local pid
  pid=$(lsof -ti:"$1" 2>/dev/null || true)
  if [ -n "$pid" ]; then echo "Port $1 is busy — stopping the process using it"; kill $pid 2>/dev/null || true; sleep 1; fi
}

wait_for() { # url, name
  for _ in $(seq 1 90); do
    curl -s -o /dev/null "$1" && return 0
    sleep 1
  done
  echo "$2 did not start — see $LOGS"; exit 1
}

# 1. Database + API -------------------------------------------------------------------------------
echo "[1/3] Database and API ($API_DIR)"
(cd "$API_DIR"
  [ -f .env ] || cp .env.example .env
  docker compose -f docker-compose.dev.yml up -d postgres >/dev/null
  for _ in $(seq 1 30); do docker compose -f docker-compose.dev.yml exec -T postgres pg_isready -U loop -d loop &>/dev/null && break; sleep 2; done
  $POETRY install --no-interaction -q
  $POETRY run alembic upgrade head >/dev/null
  if [ -n "$SEED" ]; then $POETRY run python -m app.seed --reset | tail -3; fi
)
free_port 8110
(cd "$API_DIR" && exec $POETRY run uvicorn app.main:app --host 127.0.0.1 --port 8110 \
  --proxy-headers --forwarded-allow-ips="127.0.0.1,::1") > "$LOGS/api.log" 2>&1 &
PIDS+=($!)
wait_for "http://127.0.0.1:8110/health" "API"
echo "      API ready on http://127.0.0.1:8110 (not exposed publicly)"

# 2. Web app --------------------------------------------------------------------------------------
echo "[2/3] Web app ($MODE)"
(cd "$WEB_DIR" && [ -d node_modules ] || npm install --silent)
[ -f "$WEB_DIR/.env.local" ] || cp "$WEB_DIR/.env.local.example" "$WEB_DIR/.env.local"
free_port 5130
if [ "$MODE" = "prod" ]; then
  (cd "$WEB_DIR" && npm run build > "$LOGS/web-build.log" 2>&1) || { echo "Build failed — see $LOGS/web-build.log"; exit 1; }
  (cd "$WEB_DIR" && exec npx next start -p 5130) > "$LOGS/web.log" 2>&1 &
else
  (cd "$WEB_DIR" && exec npx next dev -p 5130) > "$LOGS/web.log" 2>&1 &
fi
PIDS+=($!)
wait_for "http://127.0.0.1:5130/" "Web app"
echo "      Web ready on http://localhost:5130"

# 3. Tunnel ---------------------------------------------------------------------------------------
echo "[3/3] ngrok tunnel"
if [ -n "$NGROK_DOMAIN" ]; then
  ngrok http --url="$NGROK_DOMAIN" 5130 --log stdout > "$LOGS/ngrok.log" 2>&1 &
else
  ngrok http 5130 --log stdout > "$LOGS/ngrok.log" 2>&1 &
fi
PIDS+=($!)
URL=""
for _ in $(seq 1 30); do
  URL=$(curl -s http://127.0.0.1:4040/api/tunnels 2>/dev/null | python3 -c \
    "import json,sys; t=json.load(sys.stdin).get('tunnels',[]); print(next((x['public_url'] for x in t if x['public_url'].startswith('https')),''))" 2>/dev/null || true)
  [ -n "$URL" ] && break
  sleep 1
done
[ -n "$URL" ] || { echo "ngrok did not start — see $LOGS/ngrok.log"; exit 1; }

cat <<EOF

  LOOP is live at:  $URL

  Demo logins (sample data):
    buyer   aditya@sample.loop.test   LoopDemo@123
    seller  rohan@sample.loop.test    LoopDemo@123
    admin   admin@loop.test           LoopAdmin@123

  ⚠  Anyone with this URL can use these demo logins — including the admin one.
     Share the link only with people you trust, and stop the tunnel when you're done.
  ℹ  Free ngrok URLs show a one-time "You are about to visit…" page — click "Visit Site".
  ℹ  Payments, courier updates and SMS are simulated (labelled in the app).
  ℹ  Password-reset links and phone codes are printed in $LOGS/api.log (no real email/SMS yet).

  Logs: $LOGS   ·   ngrok inspector: http://127.0.0.1:4040   ·   Ctrl+C to stop
EOF
wait
