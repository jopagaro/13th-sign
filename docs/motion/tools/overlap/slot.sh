#!/bin/bash
# the shared limiter's own protocol (docs/polish/tools/slot.sh: 3 slots, mkdir locks), polled every half second
L=/private/tmp/claude-501/s/722965113166/scratchpad/slots; mkdir -p "$L"
while true; do
  for i in 1 2 3; do
    if mkdir "$L/slot$i" 2>/dev/null; then echo $$ > "$L/slot$i/pid"; trap 'rm -rf "$L/slot'$i'"' EXIT; "$@"; exit $?; fi
    p=$(cat "$L/slot$i/pid" 2>/dev/null); [ -n "$p" ] && ! kill -0 "$p" 2>/dev/null && rm -rf "$L/slot$i"
  done
  sleep 0.5
done
