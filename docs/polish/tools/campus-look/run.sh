#!/bin/bash
# run.sh <page> <before|after> [ONLY as JS array]: Friday 4:00 PM, 6:40 PM (dusk), 9:30 PM (night) and Saturday morning (sat-quad), same cameras
cd "$(dirname "$0")/../../../.."; P=$1; D=$2; ONLY=${3:-}
mkdir -p docs/polish/shots/campus-look/$D; J=/private/tmp/claude-501/s/722965113166/scratchpad/campus-jobs; mkdir -p $J
{ echo "let TAG='fri';const HOURS=['16:00','18:40','21:30'];"; [ -n "$ONLY" ] && echo "const ONLY=$ONLY;"; cat docs/polish/tools/campus-look/views.js; } > $J/job-$D-fri.js
{ echo "let TAG='sat';const HOURS=[null];"; [ -n "$ONLY" ] && echo "const ONLY=$ONLY;"; cat docs/polish/tools/campus-look/views.js; } > $J/job-$D-sat.js
SHOTS=docs/polish/shots/campus-look/$D LIMIT=1800 bash docs/polish/tools/slot.sh node docs/polish/tools/school2/shoot.mjs \
 "$P#alone&m=friday&s=hall" $J/job-$D-fri.js "$P#alone&m=saturday&s=sat-quad" $J/job-$D-sat.js
