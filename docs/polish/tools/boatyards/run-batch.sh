#!/bin/bash
# runs several shots one after another, each holding a slot
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
while IFS='|' read -r page name plan; do [ -z "$page" ] && continue; echo "### $name"; bash docs/polish/tools/slot.sh node docs/polish/tools/boatyards/shoot.mjs "$page" "$name" "$plan" 2>&1 | grep -v '^shot'; done < "$1"
