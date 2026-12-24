#!/bin/bash
# w3-farworld: the observatory after, and "before" (commit 81bb25f, before round 2) for the pages wired in round 2, in one browser slot
cd "$(dirname "$0")/../../../.."
B=docs/polish/shots/farworld/before; A=docs/polish/shots/farworld/after; J=docs/polish/tools/farworld/page.mjs; REV=81bb25f
OBS='[["ob-city",9,-9,1.7,165,1,55],["ob-bridge",9,-9,1.7,155,-2,40],["ob-west",-8,-6,1.7,240,0,60],["ob-north",6,8,1.7,40,0,60]]'
node docs/polish/tools/farworld/obs.mjs 'observatory/The-13th-Sign-Observatory.html#alone&m=sunday&s=observatory' $A/observatory "$OBS"
old(){ git show "$REV:$1" > "$(dirname $1)/fw-before.html"; }
old observatory/The-13th-Sign-Observatory.html; node docs/polish/tools/farworld/obs.mjs 'observatory/fw-before.html#alone&m=sunday&s=observatory' $B/observatory "$OBS"; rm -f observatory/fw-before.html
grep '^run \(obsroad\|pisces\|aries\|siberia\) ' docs/polish/tools/farworld/before.sh | while read -r _ name url views; do
  f=${url#\'};f=${f%%#*};h=${url#*#};h=${h%\'};views=${views#\'};views=${views%\'}
  old "$f"; node $J "$(dirname $f)/fw-before.html#$h" $B/$name "$views"; rm -f "$(dirname $f)/fw-before.html"; done
