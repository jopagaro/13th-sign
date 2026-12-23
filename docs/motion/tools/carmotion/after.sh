#!/bin/bash
# after.sh <OUTSUB> <plan.json> <log>: waits until this agent's other capture is done (one page at a time), then runs the plan through slot.sh
cd "$(dirname "$0")/../../../.."
while pgrep -f "carmotion/seq.mjs" >/dev/null; do sleep 5; done
OUTSUB=$1 LIMIT=600 bash docs/polish/tools/slot.sh node docs/motion/tools/carmotion/seq.mjs "$2" > "$3" 2>&1
