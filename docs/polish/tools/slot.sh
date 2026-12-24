#!/bin/bash
# Run a command while holding one of 4 shared "browser slots", so no more than 4 headless WebGL pages run at once
# (the Mac has 16 GB; each game page can take 2-4 GB). Usage: bash docs/polish/tools/slot.sh node my-capture.mjs ...
L=/private/tmp/claude-501/s/722965113166/scratchpad/slots; mkdir -p "$L"
while true; do
  for i in 1 2 3 4; do
    if mkdir "$L/slot$i" 2>/dev/null; then
      echo $$ > "$L/slot$i/pid"; trap 'rm -rf "$L/slot'$i'"' EXIT
      "$@"; exit $?
    fi
    # stale lock: owner gone
    p=$(cat "$L/slot$i/pid" 2>/dev/null); [ -n "$p" ] && ! kill -0 "$p" 2>/dev/null && rm -rf "$L/slot$i"
  done
  sleep 3
done
