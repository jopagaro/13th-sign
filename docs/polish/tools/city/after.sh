#!/bin/bash
# w3-city: after shots of Aries and the drive to Siberia (inside one slot): the same fractions as before.sh, the set pieces at their new places
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
O=docs/polish/shots/city/after
mkdir -p $O
SA='[{"f":0.01},{"f":0.15},{"f":0.3},{"f":0.45},{"f":0.6},{"s":3640,"eye":[0,-2,1.6],"at":[0,60,25],"fov":65,"n":"under"},{"f":0.8},{"f":0.97},{"s":3640,"eye":[-250,-200,120],"at":[0,0,20],"fov":60,"n":"aerial"},{"s":120,"eye":[-30,-3,2],"at":[0,10,4],"fov":60,"n":"siberia"}]'
SD='[{"f":0.01},{"f":0.15},{"f":0.3},{"f":0.45},{"f":0.6},{"f":0.75},{"f":0.9},{"f":0.985},{"f":0.6,"eye":[-250,-200,160],"at":[0,0,20],"fov":60,"n":"aerial"},{"s":3730,"n":"drawbridge"},{"s":4470,"n":"door"}]'
node docs/polish/tools/friday/road.mjs routes/aries/The-13th-Sign-Aries.html $O aries "$SA" 2>&1 | grep -v "^LOG" | cut -c1-300
node docs/polish/tools/friday/road.mjs routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html $O drive "$SD" 2>&1 | grep -v "^LOG" | cut -c1-300
echo AFTER-DONE
