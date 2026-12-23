#!/bin/bash
# w3-city: before shots of Aries and the drive to Siberia (inside one slot)
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
O=docs/polish/shots/city/before
SA='[{"f":0.01},{"f":0.15},{"f":0.3},{"f":0.45},{"f":0.6},{"s":2790,"eye":[0,-2,1.6],"at":[0,60,25],"fov":65,"n":"under"},{"f":0.8},{"f":0.97},{"s":2790,"eye":[-250,-200,120],"at":[0,0,20],"fov":60,"n":"aerial"}]'
SD='[{"f":0.01},{"f":0.15},{"f":0.3},{"f":0.45},{"f":0.6},{"f":0.75},{"f":0.9},{"f":0.985},{"f":0.6,"eye":[-250,-200,160],"at":[0,0,20],"fov":60,"n":"aerial"}]'
node docs/polish/tools/friday/road.mjs routes/aries/zz-before-city.html $O aries "$SA" 2>&1 | grep -v "^LOG" | cut -c1-300
node docs/polish/tools/friday/road.mjs routes/altair-to-siberia/zz-before-city.html $O drive "$SD" 2>&1 | grep -v "^LOG" | cut -c1-300
echo BEFORE-DONE
