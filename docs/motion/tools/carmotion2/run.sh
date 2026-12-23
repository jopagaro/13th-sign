#!/bin/bash
# run.sh <before|after> <log> <name>...: one browser through slot.sh for these plans (plans.py), one capture at a time for this agent
cd "$(dirname "$0")"; W=$1; LOG=$2; shift 2
python3 - "$W" "$@" <<'PY'
import sys,json,subprocess
w=sys.argv[1];out=[]
for n in sys.argv[2:]:
    subprocess.run(['python3','plans.py',n,w],check=True,capture_output=True);out+=json.load(open(f'p-{n}-{w}.json'))
json.dump(out,open(f'run-{w}.json','w'))
PY
cp run-$W.json run-$W-$$.json
sleep $((RANDOM%6)); while pgrep -f "^node docs/motion/tools/carmotion2/(seq|night)" >/dev/null; do sleep 5; done
cd ../../../..; OUTSUB=$W LIMIT=900 bash docs/polish/tools/slot.sh node docs/motion/tools/carmotion2/seq.mjs docs/motion/tools/carmotion2/run-$W-$$.json > docs/motion/tools/carmotion2/$LOG 2>&1
rm -f docs/motion/tools/carmotion2/run-$W-$$.json
