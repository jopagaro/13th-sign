#!/bin/bash
# webkit.sh <page relative to the game> <hash> <out dir>: the Mac app's own WebKit (a test bundle in the scratchpad whose Game is this worktree), silent,
# loads the page, waits for ready, shoots three yard views. Prints PAGE lines (errors) and the peak memory.
cd "$(dirname "$0")/../../../.."; T=/private/tmp/claude-501/s/722965113166/scratchpad/GT.app; O="$PWD/$3"; mkdir -p "$O"
V='(()=>{const v=(e,a)=>{active=scenes.yard;for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:e,at:a,fov:1.05}};window.__v=v;return Object.keys(scenes).join()})()'
bash docs/polish/tools/slot.sh "$T/Contents/MacOS/ThirteenthSign" --check "$1#$2" "until window.ready===true" "wait 6" "$V" \
 "__v([-19,-17.5,1.7],[8,10,3])" "wait 3" "shot $O/wk-quad.png" "__v([62,-5.8,1.7],[160,-5.8,4])" "wait 3" "shot $O/wk-avenue.png" \
 "__v([-48,-24,1.6],[-95,-40,6])" "wait 3" "shot $O/wk-forest.png" "JSON.stringify({ready:window.ready,errs:(window.__errs||[]).length})" "wait 1"
