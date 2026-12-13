#!/bin/sh
# Run from the repository root on a Linux worker with Node, npm and Chromium system libraries.
set -eu
npm ci --engine-strict
./node_modules/.bin/playwright install --only-shell chromium
npm run check
npm run test:e2e
