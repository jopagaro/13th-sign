#!/bin/bash
# run.sh SUB name page#hash json-file   (one page at a time, through the slot limiter)
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
SUB=$1 bash docs/polish/tools/slot.sh node docs/polish/tools/trees/shoot.mjs "$3" "$2" "$(cat docs/polish/tools/trees/$4)" 2>&1 | grep -v "^shot"
