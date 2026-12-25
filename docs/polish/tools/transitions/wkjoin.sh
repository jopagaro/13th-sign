#!/bin/bash
# transitions: one join in the Mac app's WebKit (a --check run), timed. 
#   bash docs/polish/tools/transitions/wkjoin.sh <app: new|old> <page#hash of A> <JS that ends A's step> [settle s=14] [rec folder]
# new = the scratch bundle built from mac-demo/main.swift (opens the next page ahead), old = the shared test bundle's binary (no preload).
# Prints the app's JOIN/PRELOAD lines: when A asked, when B parked, the wait from A's hand-off to B shown, memory of both.
T=/private/tmp/claude-501/s/722965113166/scratchpad/trapp
APP="$T/T13.app"; [ "$1" = old ] && APP="$T/old.app"
if pgrep -f "The 13th Sign - Master.app/Contents/MacOS" >/dev/null; then echo "Master app is open: not running"; exit 3; fi
while pgrep -f "Contents/MacOS/ThirteenthSign --check" >/dev/null; do sleep 5; done   # one WebKit run at a time
SETTLE="${4:-14}"; SET=("wait $SETTLE"); [ "$SETTLE" = parked ] && SET=("wait 3" "until window.Sign13&&(Sign13.join.nextParked===true||Sign13.join.preloaded===null&&performance.now()>60000)" "wait 1"); REC=(); TAIL=(); [ -n "$5" ] && REC=("rec ${RECS:-8} $5") && TAIL=("wait ${RECS:-8}")
"$APP/Contents/MacOS/ThirteenthSign" --check "$2" "until window.ready===true" "${SET[@]}" \
  "JSON.stringify({step:Sign13.mission.step()&&Sign13.mission.step().id,pre:Sign13.join.preloaded&&Sign13.join.preloaded.split('#')[0].split('/').pop()})" \
  "${REC[@]}" "$3" "wait 1" "until window.Sign13&&Sign13.join.released===true&&!window.S13HELD||window.S13HELD&&S13HELD.gone" "wait 1.5" \
  "JSON.stringify({page:location.pathname.split('/').pop(),step:Sign13.mission.step()&&Sign13.mission.step().id,ready:window.ready,released:Sign13.join.released,woken:window.S13PRE?S13PRE.woken:null})" "${TAIL[@]}" 2>&1 | grep -v "^$" | grep -v "^LOADED"
