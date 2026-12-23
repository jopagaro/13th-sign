#!/bin/bash
# w3-farworld: quick look at a page with the current farworld.js swapped in (no repack). bash try.sh <page dir> <hash> <outdir> '<views>' [pre]
cd "$(dirname "$0")/../../../.."
D=$1;H=$2;O=$3;V=$4;P=$5
src=$(ls routes/$D/The-13th-Sign-*.html | head -1)
python3 docs/polish/tools/farworld/swap.py "$src" routes/$D/fw-try.html >/dev/null
bash docs/polish/tools/slot.sh node docs/polish/tools/farworld/page.mjs "routes/$D/fw-try.html#$H" "$O" "$V" "$P"
rm -f routes/$D/fw-try.html
