#!/bin/bash
# pair.sh <after page> <after dir> <before page> <before dir> [days, e.g. "sat fri sun"] [ONLY js array]: both pages, the same cameras, one browser
cd "$(dirname "$0")/../../../.."; A=$1; AD=$2; B=$3; BD=$4; DAYS=${5:-"sat fri sun"}; ONLY=${6:-}
J=/private/tmp/claude-501/s/722965113166/scratchpad/grounds-jobs; mkdir -p $J docs/polish/shots/school-grounds/$AD docs/polish/shots/school-grounds/$BD
hash(){ case $1 in fri) echo "m=friday&s=hall";; sat) echo "m=saturday&s=sat-quad";; sun) echo "m=sunday&s=gates";; night) echo "m=friday&s=courtyard";; esac; }
ARGS=()
for t in $DAYS; do for side in A B; do if [ $side = A ]; then P=$A; D=$AD; else P=$B; D=$BD; fi; [ -z "$P" ] && continue
  f=$J/job-$D-$t.js; { echo "const TAG='$D/$t';"; [ -n "$ONLY" ] && echo "const ONLY=$ONLY;"; cat docs/polish/tools/grounds/views.js; } > $f; ARGS+=("$P#alone&$(hash $t)" "$f"); done; done
SHOTS=docs/polish/shots/school-grounds LIMIT=2400 bash docs/polish/tools/slot.sh node docs/polish/tools/school2/shoot.mjs "${ARGS[@]}"
