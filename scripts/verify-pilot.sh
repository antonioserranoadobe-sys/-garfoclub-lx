#!/usr/bin/env bash
# Run from the repository root in a clean local environment. Never deploy.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -n "${VERCEL_ENV:-}" || -e .env || -e .env.local || -e .env.production || -e .env.production.local ]]; then
  echo 'Use a clean checkout without deployment environment files.' >&2
  exit 1
fi
export NEXT_TELEMETRY_DISABLED=1 PYTHONUNBUFFERED=1
python3 - <<'PY'
import os
import zxingcpp
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    print('Chromium', browser.version)
    browser.close()
PY
npm audit
npm test
npm run build
# Local suites share a fixed port. Run one stack at a time.
TEST_MOBILE=1 npm run test:integration
TEST_MOBILE=0 node tests/email-mobile.mjs
TEST_MOBILE=1 node tests/email-mobile.mjs
bash tests/backup-smoke.sh
echo 'Local pilot checks passed. Staging and managed backups require separate checks.'
