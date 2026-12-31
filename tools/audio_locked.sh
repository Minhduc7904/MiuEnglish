#!/usr/bin/env bash
# Generate and pack the voice clips, one caller at a time (several agents may work in this folder at once).
cd "$(dirname "$0")/.." || exit 1
until mkdir .audio.lock 2>/dev/null; do sleep 5; done
trap 'rmdir .audio.lock' EXIT
npm run audio:gen > .shots/audiogen.log 2>&1; tail -2 .shots/audiogen.log
npm run audio:pack 2>&1 | tail -1 | cut -c1-200
