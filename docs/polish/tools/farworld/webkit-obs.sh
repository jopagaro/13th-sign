#!/bin/bash
# w3-farworld: the Observatory in the Mac app's WebKit (the school-rooms test bundle in the scratchpad): loads, waits for ready,
# holds the camera on the terrace looking across the strait at the city, prints ready/errors, takes one picture. Run through slot.sh.
S=/private/tmp/claude-501/s/722965113166/scratchpad/srapp/T13.app; G="$S/Contents/Resources/Game/observatory"; R="$(cd "$(dirname "$0")/../../../.." && pwd)"
mkdir -p "$G"; cp "$R/observatory/The-13th-Sign-Observatory.html" "$G/fw-obs.html"
CAM="window.__c={eye:[9,-9,1.7],at:[9+Math.sin(165*Math.PI/180)*100,-9+Math.cos(165*Math.PI/180)*100,1.7+1.7],fov:55*Math.PI/180};camera=()=>window.__c;1"
"$S/Contents/MacOS/ThirteenthSign" --check "observatory/fw-obs.html#alone&m=sunday&s=observatory" "until window.ready===true" "$CAM" "wait 6" \
 "JSON.stringify({ready:window.ready,err:(window.__errs||[]).slice(0,3),fw:typeof FARWORLD==='object'?FARWORLD.stats:null})" "shot $1" 2>&1 | tail -5
rm -f "$G/fw-obs.html"
