#!/bin/bash
# runs several shots one after another, each holding a slot. SUB=before|after|ref bash run.sh plan.txt
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
while IFS='|' read -r page name plan; do [ -z "$page" ] && continue; echo "### $name"; bash docs/polish/tools/slot.sh node docs/polish/tools/vineyard-buildings/shoot.mjs "$page" "$name" "$plan" 2>&1 | grep -v '^shot'; done < "$1"
