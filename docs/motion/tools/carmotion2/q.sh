#!/bin/bash
# q.sh <log> <cmd...>: waits until no capture of this agent runs (seq.mjs / night.mjs / run.sh), then runs cmd through slot.sh (one page at a time)
LOG=$1;shift;cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
sleep $((RANDOM%5));while pgrep -f "^node docs/motion/tools/carmotion2/(seq|night)" >/dev/null; do sleep 7; done
bash docs/polish/tools/slot.sh "$@" > docs/motion/tools/carmotion2/$LOG 2>&1
