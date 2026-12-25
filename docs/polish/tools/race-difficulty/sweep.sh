#!/bin/bash
# race-difficulty: each road's own pilot against its rivals in the node sim, seeds 0-2, at each scale of their skill (RACE_AI_SCALE)
#   bash sweep.sh "cancer taurus" "1 1.03"   ->  road scale  margins (s, + the pilot won)
cd "$(dirname "$0")/../../../.."
for f in $1; do for sc in ${2:-1}; do printf "%-12s %-6s" $f $sc; for sd in ${SEEDS:-0 1 2}; do
 PILOT=$PILOT SEED=$sd PRE="var RACE_AI_SCALE=$sc" node docs/polish/tools/race-difficulty/sim.cjs $f 2>/dev/null | tail -1 | python3 -c "import json,sys
d=json.loads(sys.stdin.read());f=d.get('fin') or {};print(' %6s'%f.get('m'),end='')"; done; echo; done; done
