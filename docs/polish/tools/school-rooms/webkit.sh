#!/bin/bash
# webkit.sh <page relative to opening/> <hash> <shot.png> : the Mac app's WebKit (a test bundle of the Master app's binary in the scratchpad) loads the page,
# waits for window.ready, prints errors and memory, takes one picture. Run through slot.sh.
S=/private/tmp/claude-501/s/722965113166/scratchpad/srapp/T13.app; G="$S/Contents/Resources/Game/opening"; R="$(cd "$(dirname "$0")/../../../.." && pwd)"
cp "$R/opening/$1" "$G/$1"
"$S/Contents/MacOS/ThirteenthSign" --check "opening/$1#$2" "until window.ready===true" "until window.ready===true" "wait 8" "JSON.stringify({ready:window.ready,err:(window.__errs||[]).slice(0,3),scenes:Object.keys(scenes||{})})" "shot $3" 2>&1 | tail -25
