#!/bin/bash
# fix-night: Aries before/after, the bridge (inside one slot)
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
O=docs/polish/shots/night/aries;mkdir -p $O
SH='[{"s":2620},{"s":2700,"eye":[0,-2,1.5],"at":[90,-10,30],"fov":60,"n":"approach"},{"s":2790,"eye":[0,-2,1.6],"at":[0,60,25],"fov":65,"n":"under-right"},{"s":2790,"eye":[0,2,1.6],"at":[0,-60,25],"fov":65,"n":"under-left"},{"s":2300,"eye":[0,0,2],"at":[490,150,40],"fov":55,"n":"basin-ahead"},{"s":3400,"eye":[0,-3,3],"at":[-600,200,40],"fov":55,"n":"back-from-market"},{"s":2790,"eye":[-250,-200,120],"at":[0,0,20],"fov":60,"n":"aerial"}]'
node docs/polish/tools/friday/road.mjs routes/aries/zz-before.html $O before "$SH" 2>&1 | grep -v "^shot\|^LOG"
node docs/polish/tools/friday/road.mjs routes/aries/The-13th-Sign-Aries.html $O after "$SH" 2>&1 | grep -v "^shot\|^LOG" | cut -c1-300
echo ARIES-DONE
