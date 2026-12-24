#!/bin/bash
# motion-eli: docs/polish/tools/cars-fx/pilots.sh, writing to docs/motion/shots/eli-motion/pilots/$1-*.txt
cd "$(dirname "$0")/../../../.."
T=docs/motion/shots/eli-motion/pilots
node routes/road-story.test.cjs --drive > $T/$1-drive.txt 2>&1
(cd racekit && node check.cjs) > $T/$1-check.txt 2>&1
for f in aquarius aries cancer capricorn keep-up leo libra pisces regents rivalry sagittarius scorpio taurus virgo; do
 RUNS='[[1.05,null],[1.2,null]]' node docs/polish/tools/night/virgo-pilot.cjs $f > $T/$1-pilot-$f.txt 2>&1
done
echo done
