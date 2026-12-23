#!/bin/bash
# motion-player: every page's film for one phase (before|after), one page at a time through the shared limiter
cd "$(dirname "$0")/../../../.."
P=$1; shift
run(){ bash docs/polish/tools/slot.sh node docs/motion/tools/player-engines/run.mjs "$1" $P $2 $3 2>&1 | tail -4 | sed "s/^/[$2] /"; }
for j in "$@"; do case $j in
 ely) run "elysium/The-13th-Sign-Elysium.html#alone&m=sunday&s=elysium-stairs&look=off" ely;;
 ely-st) run "elysium/The-13th-Sign-Elysium.html#alone&m=sunday&s=elysium-stairs&look=off" ely-st stairs;;
 obs) run "observatory/The-13th-Sign-Observatory.html#alone&m=sunday&s=observatory&look=off" obs;;
 obs-st) export AT='[11,5.596885013009892,-9.171673874199898,-0.6,5.890486225480862]'; run "observatory/The-13th-Sign-Observatory.html#alone&m=sunday&s=observatory&look=off" obs-st stairs; unset AT;;   # the flight the before film found
 bea) run "beaumont/The-13th-Sign-Beaumont.html#alone&m=saturday&s=libra&look=off" bea;;
 bea-st) run "beaumont/The-13th-Sign-Beaumont.html#alone&m=saturday&s=libra-landing&look=off" bea-st stairs;;
 sib) run "siberia/The-13th-Sign-Siberia.html#alone&m=friday&s=siberia&look=off" sib;;
 sib-st) run "siberia/The-13th-Sign-Siberia.html#alone&m=friday&s=siberia&look=off" sib-st stairs;;
 alt) run "altair/The-13th-Sign-Altair.html#alone&m=friday&s=altair&look=off" alt;;
 alst) run "altair-street/The-13th-Sign-Altair-Street.html#alone&m=friday&s=altair-street&look=off" alst;;
esac; done
