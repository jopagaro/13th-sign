#!/bin/bash
# w3-coast: repack every page that packs routes/shared/trees.js, then KROAD and the pages that pack it
W="/Users/johnpaulroche/coding projects/Racing/wt-master"; K="python3 -B ../../racekit/pack.py"
p(){ cd "$W/$1" && shift && "$@" 2>&1 | tail -1 | cut -c1-70; }
p routes/taurus $K --skip hall,forest,bark
p routes/sagittarius $K --skip hall,forest,bark
p routes/capricorn $K --skip hall,forest,bark
p routes/pisces $K --out The-13th-Sign-Pisces.html
p observatory/road $K --skip hall --out The-13th-Sign-Pisces-Road.html
p routes/keep-up $K
p routes/leo bash -c "$K >/dev/null && python3 -B squeeze.py"
p routes/libra $K
bash "$W/docs/polish/tools/coast/build.sh"
cd "$W" && python3 -B routes/going-home/kroad-src/gen.py | tail -1
p routes/going-home $K
p routes/virgo $K
p routes/aries $K --skip hall
cd "$W" && ls -la routes/*/The-13th-Sign-*.html observatory/road/*.html | awk '{print $5,$9}'
