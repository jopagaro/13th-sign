#!/bin/bash
# racing: the reference pilot against every opponent at skill K: bash sweep.sh "taurus cancer" "0.95 1 1.05"
cd "$(dirname "$0")/../../../.."
for f in $1; do for k in $2; do printf "%s k=%s " $f $k; REF=1 PRE="var RACE_AI_K=$k" node docs/polish/tools/racing/sim.cjs $f 2>/dev/null | python3 -c "import json,sys;d=json.loads(sys.stdin.read().strip().split('\n')[-1]);print(d['won'],d['time'],'margin s',d['margin'],'errs',[a['errs'] for a in d['ai']],'defs',[a['defs'] for a in d['ai']])"; done; done
