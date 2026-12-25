#!/bin/bash
# transitions (FR fork): Going Home's walk out of Siberia in the Mac app's WebKit (the scratch test bundle, a --check run): ready, the walk's
# states over 20 s, errors. bash docs/polish/tools/transitions/FR8/wk.sh
T=/private/tmp/claude-501/s/722965113166/scratchpad/trapp; APP="$T/T13.app"
if pgrep -f "The 13th Sign - Master.app/Contents/MacOS" >/dev/null; then echo "Master app is open: not running"; exit 3; fi
while pgrep -f "Contents/MacOS/ThirteenthSign --check" >/dev/null; do sleep 5; done
R="$(cd "$(dirname "$0")/../../../../.." && pwd)"
S="JSON.stringify({t:+performance.now().toFixed(0),st:WO.state,wt:+WO.t.toFixed(1),ph:phase,clock:+clock.toFixed(1),err:WO.err||0,door:+WO.open.toFixed(2)})"
cd "$R" && "$APP/Contents/MacOS/ThirteenthSign" --check "routes/going-home/The-13th-Sign-Going-Home.html#alone&m=friday&s=race-home" "until window.ready===true" "$S" "wait 4" "$S" "wait 5" "$S" "wait 5" "$S" "wait 5" "$S" "wait 3" "$S" 2>&1 | grep -v "^$" | grep -v "^LOADED" | cut -c1-240
