#!/bin/bash
# run.sh <page> <prefix> [ONLY-list as JS array] : shoots views.js on Friday 3:30 PM (hall) into docs/polish/shots/school-materials/
cd "$(dirname "$0")/../../../.."; P=$1; T=$2; ONLY=${3:-}
J=/private/tmp/claude-501/s/722965113166/scratchpad/mat-jobs; mkdir -p $J
{ echo "const TAG='$T';"; [ -n "$ONLY" ] && echo "const ONLY=$ONLY;"; cat docs/polish/tools/school2/lib.js docs/polish/tools/school-materials/views.js; } > $J/job-$T.js
SHOTS=docs/polish/shots/school-materials LIMIT=1500 bash docs/polish/tools/slot.sh node docs/polish/tools/school2/shoot.mjs "$P#alone&m=friday&s=hall" $J/job-$T.js
