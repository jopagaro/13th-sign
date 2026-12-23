#!/bin/bash
# every racekit road page (racekit/engine.js + race.js changed), then the parse check of each
cd "$(dirname "$0")"
bash repack.sh altair-to-siberia aquarius aries cancer gemini going-home keep-up leo pisces regents sagittarius taurus virgo observatory-road
cd ../../../..
node docs/motion/tools/carmotion2/parse.mjs routes/*/The-13th-Sign-*.html observatory/road/The-13th-Sign-*.html
