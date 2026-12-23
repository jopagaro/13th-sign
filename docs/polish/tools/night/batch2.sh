#!/bin/bash
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
mkdir -p docs/polish/shots/night/roofs
node docs/polish/tools/friday/road.mjs routes/keep-up/The-13th-Sign-Keep-Up.html docs/polish/shots/night/roofs keepup-after '[{"s":7600,"eye":[0,-20,70],"at":[150,20,0],"fov":65,"n":"aerial-downtown"},{"s":6578,"eye":[-25,-14,18],"at":[30,8,2],"fov":60,"n":"ramp"}]' 2>&1 | grep -v "^shot\|^LOG"
node docs/polish/tools/friday/road.mjs routes/going-home/The-13th-Sign-Going-Home.html docs/polish/shots/night/roofs gh-after '[{"s":540,"eye":[-25,-14,18],"at":[30,8,2],"fov":60,"n":"offramp"}]' 2>&1 | grep -v "^shot\|^LOG"
echo DONE2
