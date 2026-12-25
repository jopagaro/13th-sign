#!/bin/bash
# run2.sh <tag>: builds nothing; shoots opening/.campus-before.html into before/ and opening/.campus-Opening.html into <tag>/ in one browser slot
cd "$(dirname "$0")/../../../.."; T=${1:-after}; J=/private/tmp/claude-501/s/722965113166/scratchpad/campus-jobs; mkdir -p $J
for D in before $T; do mkdir -p docs/polish/shots/campus-look/$D
 { echo "let TAG='fri';const HOURS=['16:00','18:40','21:30'];"; cat docs/polish/tools/campus-look/views.js; } > $J/job-$D-fri.js
 { echo "let TAG='sat';const HOURS=[null];"; cat docs/polish/tools/campus-look/views.js; } > $J/job-$D-sat.js; done
cat > $J/both.sh <<EOS
cd "$(pwd)"
SHOTS=docs/polish/shots/campus-look/before LIMIT=1500 node docs/polish/tools/school2/shoot.mjs "opening/.campus-before.html#alone&m=friday&s=hall" $J/job-before-fri.js "opening/.campus-before.html#alone&m=saturday&s=sat-quad" $J/job-before-sat.js
SHOTS=docs/polish/shots/campus-look/$T LIMIT=1500 node docs/polish/tools/school2/shoot.mjs "opening/.campus-Opening.html#alone&m=friday&s=hall" $J/job-$T-fri.js "opening/.campus-Opening.html#alone&m=saturday&s=sat-quad" $J/job-$T-sat.js
EOS
bash docs/polish/tools/slot.sh bash $J/both.sh
