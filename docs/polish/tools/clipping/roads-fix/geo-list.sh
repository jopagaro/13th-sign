#!/bin/bash
# usage: geo-list.sh <outdir> name...   runs roads-fix/geo.mjs + sum on each named page, one at a time, inside the slot limiter
cd "$(dirname "$0")/../../../../.."
OUTD=$1; shift; mkdir -p "$OUTD"
for name in "$@"; do
  line=$(grep " $name\$" docs/polish/tools/clipping/roads/all.sh; [ "$name" = aries ] && echo "routes/aries/The-13th-Sign-Aries.html alone&m=friday&s=aries aries")
  read -r page hash nm <<< "$(echo "$line" | head -1)"
  echo "### $name"; bash docs/polish/tools/slot.sh node docs/polish/tools/clipping/roads-fix/geo.mjs "$page" "$hash" "$name" "$OUTD"
  node docs/polish/tools/clipping/roads/sum.mjs "$OUTD/$name.json" > "$OUTD/$name.txt" 2>&1
done
