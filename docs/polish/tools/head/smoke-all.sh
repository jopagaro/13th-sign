#!/bin/bash
# w3-head: smoke-load every page that packs kroad/acity, one at a time in one browser slot, and shoot the head from the three head pages.
# Usage: bash docs/polish/tools/slot.sh bash docs/polish/tools/head/smoke-all.sh
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
S='node docs/polish/tools/head/rshoot.mjs'
echo "== capricorn"; $S routes/capricorn/The-13th-Sign-Capricorn.html ca-after '[{"eval":"W.ph=\"drive\";window.ready"},{"s":"M.end-200","n":"road","E":"at(M.end-260,0,3)","L":"at(M.end+150,0,-6)"},{"s":"M.end-100","n":"high","E":"at(M.end-650,0,180)","L":"at(M.end+250,0,-20)"},{"s":6380,"n":"view","E":"at(6365,0,9)","L":"[...CITY()]","fov":45}]' 2>&1 | grep -v "^    at" | head -8
echo "== pisces road"; $S observatory/road/The-13th-Sign-Pisces-Road.html pr-after '[{"eval":"window.ready"},{"s":2250,"n":"deck","E":"at(2250,0,3)","L":"at(2450,0,0)"},{"s":2300,"n":"high","E":"at(2150,-150,150)","L":"at(2470,0,0)"},{"s":2440,"n":"head","E":"at(2440,0,2.5)","L":"at(2500,0,1)"}]' 2>&1 | grep -v "^    at" | head -8
echo "== long way home"; $S routes/pisces/The-13th-Sign-Pisces.html lwh-after '[{"eval":"window.ready"},{"s":2100,"n":"deck","E":"at(2100,0,3)","L":"at(2300,0,0)"},{"s":2250,"n":"high","E":"at(2000,-150,160)","L":"at(2330,0,0)"},{"s":2300,"n":"head","E":"at(2290,0,2.5)","L":"at(2340,0,1)"},{"s":2800,"n":"pass","E":"at(2770,0,2.5)","L":"at(2830,0,1)"}]' 2>&1 | grep -v "^    at" | head -8

for p in routes/going-home/The-13th-Sign-Going-Home.html routes/virgo/The-13th-Sign-Virgo.html routes/aries/The-13th-Sign-Aries.html routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html; do echo "== $p"; $S $p smoke '[{"eval":"window.ready"}]' 2>&1 | grep -v "^    at" | head -6; done
