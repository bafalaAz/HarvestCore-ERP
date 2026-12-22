#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
PORT="${HARVESTCORE_PORT:-8765}"
cd "$ROOT_DIR"

if ! pgrep -f "harvestcore-erp/server.py" >/dev/null 2>&1; then
  nohup python3 "$ROOT_DIR/server.py" --port "$PORT" >/tmp/harvestcore-erp.log 2>&1 &
  sleep 1
fi

URL="http://127.0.0.1:$PORT"
if command -v google-chrome >/dev/null 2>&1; then
  exec google-chrome --app="$URL"
elif command -v chromium >/dev/null 2>&1; then
  exec chromium --app="$URL"
elif command -v microsoft-edge >/dev/null 2>&1; then
  exec microsoft-edge --app="$URL"
else
  xdg-open "$URL"
fi
