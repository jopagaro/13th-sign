#!/bin/bash
# racing: every packed race page to window.ready in headless Chrome (one slot at a time), with its errors; plus the modes on a few
cd "$(dirname "$0")/../../../.."
P='{"times":[3],"post":"JSON.stringify({ready:window.ready,mode:RT.mode,opp:RT.opponents.length,fair:AIK.on(),par:RT.par||0})"}'
for p in ${PAGES:-altair-to-siberia/The-13th-Sign-Altair-to-Siberia aquarius/The-13th-Sign-Aquarius aries/The-13th-Sign-Aries cancer/The-13th-Sign-Cancer capricorn/The-13th-Sign-Capricorn gemini/The-13th-Sign-Gemini going-home/The-13th-Sign-Going-Home keep-up/The-13th-Sign-Keep-Up leo/The-13th-Sign-Leo regents/The-13th-Sign-The-Regents rivalry/The-13th-Sign-Rivalry sagittarius/The-13th-Sign-Sagittarius scorpio/The-13th-Sign-Scorpio taurus/The-13th-Sign-Taurus virgo/The-13th-Sign-Virgo}; do
 echo "### $p"; bash docs/polish/tools/slot.sh node docs/polish/tools/racing/shoot.mjs "routes/$p.html" "ready-$(basename $(dirname routes/$p.html))" "$P" 2>&1 | grep -v '^shot'
done
echo "### ridge-gate"; bash docs/polish/tools/slot.sh node docs/polish/tools/racing/shoot.mjs "racekit/The-13th-Sign-Ridge-Gate.html" "ready-ridge" "$P" 2>&1 | grep -v '^shot'
