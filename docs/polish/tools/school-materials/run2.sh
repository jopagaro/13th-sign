#!/bin/bash
# run2.sh <tagA> <pageA> <tagB> <pageB> [ONLY] : both pages in one browser session (one slot), Friday 3:30 PM
cd "$(dirname "$0")/../../../.."; J=/private/tmp/claude-501/s/722965113166/scratchpad/mat-jobs; mkdir -p $J; ONLY=${5:-}
for T in $1 $3; do { echo "const TAG='$T';"; [ -n "$ONLY" ] && echo "const ONLY=$ONLY;"; cat docs/polish/tools/school2/lib.js docs/polish/tools/school-materials/views.js; } > $J/job-$T.js; done
SHOTS=docs/polish/shots/school-materials LIMIT=2400 bash docs/polish/tools/slot.sh node docs/polish/tools/school2/shoot.mjs "$2#alone&m=friday&s=hall" $J/job-$1.js "$4#alone&m=friday&s=hall" $J/job-$3.js
