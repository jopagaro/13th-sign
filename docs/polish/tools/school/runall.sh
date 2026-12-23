#!/bin/bash
# runs the school audit's shots in one browser, holding one slot: bash docs/polish/tools/school/runall.sh job job ...
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
T=docs/polish/tools/school;A=()
for j in "$@"; do case $j in
 ku) p='routes/keep-up/The-13th-Sign-Keep-Up.html#alone&m=friday&s=keep-up';;
 regents) p='routes/regents/The-13th-Sign-The-Regents.html#alone&m=saturday&s=regents';;
 rivalry) p='routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s=rivalry';;
 sag) p='routes/sagittarius/The-13th-Sign-Sagittarius.html#alone&m=saturday&s=sagittarius';;
 goinghome) p='routes/going-home/The-13th-Sign-Going-Home.html#alone&m=friday&s=race-home';;
 virgo) p='routes/virgo/The-13th-Sign-Virgo.html#alone&m=saturday&s=virgo';;
 pisces) p='routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home';;
 libra) p='routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-road';;
 ridge) p='game/The-13th-Sign-Ridge-Gate.html#alone';;
 capri) p='routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s=capricorn-gate';;
 op-courtyard) p='opening/The-13th-Sign-Opening.html#alone&m=friday&s=courtyard';;
 op-satquad) p='opening/The-13th-Sign-Opening.html#alone&m=saturday&s=sat-quad';;
 op-btcard) p='opening/The-13th-Sign-Opening.html#alone&m=saturday&s=bt-card';;
 op-sathome) p='opening/The-13th-Sign-Opening.html#alone&m=saturday&s=sat-home';;
 op-gates) p='opening/The-13th-Sign-Opening.html#alone&m=sunday&s=gates';;
 op-service) p='opening/The-13th-Sign-Opening.html#alone&m=friday&s=service-entrance';;
 op-hall) p='opening/The-13th-Sign-Opening.html#alone&m=friday&s=hall';;
 op-classroom) p='opening/The-13th-Sign-Opening.html#alone&m=friday&s=classroom';;
 op-sneak) p='opening/The-13th-Sign-Opening.html#alone&m=friday&s=sneak';;
 op-latefc) p='opening/The-13th-Sign-Opening.html#alone&m=sunday&s=late-for-class';;
 op-sunwake) p='opening/The-13th-Sign-Opening.html#alone&m=sunday&s=sun-wake';;
 op-satmorning) p='opening/The-13th-Sign-Opening.html#alone&m=saturday&s=sat-morning';;
esac; A+=("$p" "$T/job-$j.js"); done
bash docs/polish/tools/slot.sh node $T/shoot.mjs "${A[@]}"
echo ALLDONE
