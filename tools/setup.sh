#!/bin/sh
# One-time setup in a fresh workspace: build tools (eslint, terser) and the browser test library.
set -e
cd "$(dirname "$0")/.."
npm ci --silent
python3 -c "import playwright" 2>/dev/null || pip install --quiet --break-system-packages playwright
[ -x "${CHROME:-/usr/bin/google-chrome}" ] || python3 -m playwright install chromium
echo "ready: node tools/assemble.mjs && python3 tests/ks.py all"
