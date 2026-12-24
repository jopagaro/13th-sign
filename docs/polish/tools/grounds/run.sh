#!/bin/bash
# run.sh <page> <dir under shots/school-grounds> [ONLY-list as JS array]
# shoots the three day lights of the grounds from the same cameras: Friday 3:30 PM (hall), Saturday 10:24 AM (sat-quad), Sunday 10:12 AM (late-for-class)
cd "$(dirname "$0")/../../../.."; P=$1; D=$2; ONLY=${3:-}
mkdir -p docs/polish/shots/school-grounds/$D; J=/private/tmp/claude-501/s/722965113166/scratchpad/grounds-jobs; mkdir -p $J
for t in fri sat sun; do { echo "const TAG='$t';"; [ -n "$ONLY" ] && echo "const ONLY=$ONLY;"; cat docs/polish/tools/grounds/views.js; } > $J/job-$D-$t.js; done
SHOTS=docs/polish/shots/school-grounds/$D LIMIT=1500 bash docs/polish/tools/slot.sh node docs/polish/tools/school2/shoot.mjs \
 "$P#alone&m=friday&s=hall" $J/job-$D-fri.js "$P#alone&m=saturday&s=sat-quad" $J/job-$D-sat.js "$P#alone&m=sunday&s=late-for-class" $J/job-$D-sun.js
