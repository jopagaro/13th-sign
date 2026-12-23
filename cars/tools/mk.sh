#!/bin/bash
# Build kit cars without Blender, lift their detail off the shell (zfix), add the far version (lod.py) and draw a preview sheet.
#   bash cars/tools/mk.sh vanquish [slr ...]        (from wt-master)  -> cars/media/<name>.json/.dat, docs/polish/shots/cars-models/pv-<name>.png
cd "$(dirname "$0")/../.." || exit 1
for n in "$@"; do
  python3 cars/tools/nobpy.py cars/src/build.py -- "$n" | grep EXPORT || exit 1
  python3 docs/polish/tools/cars/zfix.py "$n" | tail -1
  python3 cars/tools/lod.py --cell .075 "$n"   # the far version (racekit/engine.js LOD)
  python3 cars/tools/preview.py "cars/media/$n.json" "docs/polish/shots/cars-models/pv-$n.png" ${VIEWS:+--views $VIEWS} >/dev/null
done
