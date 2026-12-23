#!/bin/bash
# parked.mjs on every drivable page, one at a time, inside the slot limiter
cd "$(dirname "$0")/../../../../.."
sed -n '/^routes\|^observatory/p' docs/polish/tools/clipping/roads/all.sh | while read -r page hash name; do
  echo "### $name"; bash docs/polish/tools/slot.sh node docs/polish/tools/clipping/roads/parked.mjs "$page" "$hash" "$name"
done
