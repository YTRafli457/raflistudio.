#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
npm run build
for suite in access conflict ui signal_ui edits extra apps click order studio27 studio26 studio25 contact usage upload
do
 node tests/local.mjs >tests/server.log 2>&1 &
 pid=$!
 trap 'kill "$pid" 2>/dev/null || true; rm -f tests/testkey' EXIT
 sleep 1
 kill -0 "$pid"
 python "tests/$suite.py"
 kill "$pid"
 wait "$pid" || true
 rm -f tests/testkey
 trap - EXIT
done
