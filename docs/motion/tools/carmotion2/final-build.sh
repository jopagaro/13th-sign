#!/bin/bash
# the final build after racekit/engine.js, race.js and routes/shared/carpath.js: the rebuild rule (Keep Up's road includes carpath.js), then every road page
cd "$(dirname "$0")"
(cd ../../../../routes/going-home && python3 -B kroad-src/gen.py 2>&1 | tail -1)
while pgrep -f "^node docs/motion/tools/carmotion2/seq" >/dev/null; do sleep 5; done
bash repack.sh going-home virgo aries keep-up altair-to-siberia aquarius cancer gemini leo pisces regents sagittarius taurus observatory-road capricorn rivalry scorpio libra
(cd ../../../.. && python3 -B elysium/build.py 2>&1 | tail -1 && python3 -B observatory/build.py 2>&1 | tail -1)
(cd ../../../.. && python3 -B racekit/pack.py 2>&1 | tail -1)
cd ../../../..
node docs/motion/tools/carmotion2/parse.mjs routes/*/The-13th-Sign-*.html observatory/road/The-13th-Sign-*.html elysium/The-13th-Sign-Elysium.html observatory/The-13th-Sign-Observatory.html racekit/The-13th-Sign-Ridge-Gate.html
echo FINAL BUILD DONE
