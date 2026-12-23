#!/bin/bash
# mkbefore.sh <route> <dir with original page files>: packs a route with some of its page files swapped for older copies, in the scratchpad
# (symlinks for everything else), to before-<route>.html there. For before/after films of a change already made in the sources.
set -e
REPO="$(cd "$(dirname "$0")/../../../.." && pwd)";R=$1;ORIG=$2;S=/private/tmp/claude-501/s/562095880547/scratchpad/build-$R
rm -rf "$S";mkdir -p "$S/routes/$R"
for d in systems writing racekit game; do ln -s "$REPO/$d" "$S/$d"; done
for d in "$REPO"/routes/*; do n=$(basename "$d"); [ "$n" != "$R" ] && ln -s "$d" "$S/routes/$n"; done
for f in "$REPO/routes/$R"/*; do n=$(basename "$f"); case "$n" in *.html) continue;; esac; ln -s "$f" "$S/routes/$R/$n"; done
for f in "$ORIG"/*; do n=$(basename "$f"); rm -f "$S/routes/$R/$n"; cp "$f" "$S/routes/$R/$n"; done
cd "$S/routes/$R" && python3 -B "$REPO/racekit/pack.py" --out "before-$R.html" | tail -1
