#!/bin/bash
# w3-farworld: every round-2 shot in one browser slot, one page at a time: bash docs/polish/tools/slot.sh bash docs/polish/tools/farworld/all.sh
# "before" for the newly wired pages is the committed page (git HEAD), copied next to the page for the shot and removed after.
cd "$(dirname "$0")/../../../.."
B=docs/polish/shots/farworld/before; A=docs/polish/shots/farworld/after; J=docs/polish/tools/farworld/page.mjs
OBS='[["ob-city",9,-9,1.7,165,1,55],["ob-bridge",9,-9,1.7,155,-2,40],["ob-west",-8,-6,1.7,240,0,60],["ob-north",6,8,1.7,40,0,60]]'
node docs/polish/tools/farworld/obs.mjs 'observatory/The-13th-Sign-Observatory.html#alone&m=sunday&s=observatory' $A/observatory "$OBS"
head(){ git show "HEAD:$1" > "$(dirname $1)/fw-before.html"; }
head observatory/The-13th-Sign-Observatory.html; node docs/polish/tools/farworld/obs.mjs 'observatory/fw-before.html#alone&m=sunday&s=observatory' $B/observatory "$OBS"; rm -f observatory/fw-before.html
FW_INSLOT=1 bash docs/polish/tools/farworld/before.sh after ${PAGES:-obsroad pisces aries siberia sagittarius taurus aquarius rivalry}
# before (HEAD) for the pages wired this round
grep '^run \(obsroad\|pisces\|aries\|siberia\) ' docs/polish/tools/farworld/before.sh | while read -r _ name url views; do
  f=${url#\'};f=${f%%#*};h=${url#*#};h=${h%\'};views=${views#\'};views=${views%\'}
  head "$f"; node $J "$(dirname $f)/fw-before.html#$h" $B/$name "$views"; rm -f "$(dirname $f)/fw-before.html"; done
