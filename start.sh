#!/usr/bin/env bash
# Start Prompt Genie: FastAPI backend (:8000) + Vite FE dev server (:5173)
# Ctrl+C stops both.

set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cleanup() {
  echo ""
  echo "Stopping Prompt Genie..."
  [[ -n "${BACKEND_PID:-}" ]] && kill "$BACKEND_PID" 2>/dev/null || true
  [[ -n "${FRONTEND_PID:-}" ]] && kill "$FRONTEND_PID" 2>/dev/null || true
  wait 2>/dev/null || true
  exit 0
}
trap cleanup INT TERM

# Free port 8000 if something is already bound
lsof -ti:8000 | xargs -r kill -9 2>/dev/null || true

echo "Starting backend on http://127.0.0.1:8000 ..."
(cd "$ROOT/prompt_brew" && ./venv/bin/python -m fastapi dev main.py) &
BACKEND_PID=$!

echo "Starting frontend dev server ..."
(cd "$ROOT/FeApp" && npm run dev) &
FRONTEND_PID=$!

wait
