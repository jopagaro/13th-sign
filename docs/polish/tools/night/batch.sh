#!/bin/bash
# fix-night: the remaining shots, one page at a time, inside one slot (bash docs/polish/tools/slot.sh bash docs/polish/tools/night/batch.sh)
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
T=docs/polish/tools/night;S=/private/tmp/claude-501/s/722965113166/scratchpad
OUT=docs/polish/shots/night/after node $T/shoot.mjs $T/street.json 2>&1 | grep -v "^dshot"
OUT=docs/polish/shots/night/clubs node $T/shoot.mjs $T/clubs.json 2>&1 | grep -v "^dshot"
node docs/polish/tools/friday/road.mjs routes/keep-up/The-13th-Sign-Keep-Up.html docs/polish/shots/night/after keepup '[{"s":6578,"eye":[-25,-14,18],"at":[30,8,2],"fov":60},{"s":6578,"eye":[0,-3,1.6],"at":[0,-60,6],"fov":70,"n":"ramp-sideL"},{"s":6578,"eye":[0,3,1.6],"at":[0,60,6],"fov":70,"n":"ramp-sideR"},{"s":7600,"eye":[0,-20,70],"at":[150,20,0],"fov":65,"n":"aerial-downtown"}]' 2>&1 | grep -v "^shot\|^LOG"
node docs/polish/tools/friday/road.mjs routes/virgo/The-13th-Sign-Virgo.html docs/polish/shots/night/after virgo '[{"s":0},{"s":120},{"s":40,"eye":[0,-3,1.4],"at":[30,-14,4],"fov":60,"n":"street-left"},{"s":40,"eye":[0,3,1.4],"at":[30,14,4],"fov":60,"n":"street-right"}]' 2>&1 | grep -v "^shot\|^LOG"
HASH='#m=friday&s=cruise' node docs/polish/tools/friday/road.mjs routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html docs/polish/shots/night/after tosib-run '[{"s":0},{"s":20,"eye":[-30,-20,25],"at":[30,8,2],"fov":60,"n":"start-aerial"}]' 2>&1 | grep -v "^shot\|^LOG"
node docs/polish/tools/friday/road.mjs routes/going-home/The-13th-Sign-Going-Home.html docs/polish/shots/night/after gh '[{"s":7330,"eye":[-30,-40,45],"at":[0,10,0],"fov":60,"n":"carpark-aerial"},{"s":6715,"eye":[-8,-14,6],"at":[10,8,2],"fov":60,"n":"summit-gas"}]' 2>&1 | grep -v "^shot\|^LOG"
echo BATCH-DONE
