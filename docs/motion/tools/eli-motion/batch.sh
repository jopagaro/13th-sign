#!/bin/bash
# motion-eli: one page's runs in one browser slot, one page at a time: bash docs/polish/tools/slot.sh bash batch.sh PAGEFILE HASH NAME [what...]
# what: mix (after, mixed frame timing), mix2 (the same again), bmix (before: before.js), film, bfilm, front (after, the front camera)
cd "$(dirname "$0")/../../../.."
P="$1#$2";N=$3;shift 3;T=docs/motion/tools/eli-motion;R=docs/motion/tools/player-routes
for w in "$@"; do case $w in
 mix) node $T/roam2.mjs "$P" $N-after $R/roam-$N.json - ;;
 mix2) node $T/roam2.mjs "$P" $N-after2 $R/roam-$N.json - ;;
 bmix) node $T/roam2.mjs "$P" $N-before $R/roam-$N.json $T/before.js ;;
 film) node $T/roam2.mjs "$P" $N-film-after $T/film-$N.json - shoot ;;
 bfilm) node $T/roam2.mjs "$P" $N-film-before $T/film-$N.json $T/before.js shoot ;;
 front) node $T/roam2.mjs "$P" $N-front-after $T/film-$N.json - shoot front ;;
 bfront) node $T/roam2.mjs "$P" $N-front-before $T/film-$N.json $T/before.js shoot front ;;
 side) node $T/roam2.mjs "$P" $N-side-after $T/film-$N.json - shoot side ;;
 bside) node $T/roam2.mjs "$P" $N-side-before $T/film-$N.json $T/before.js shoot side ;;
 v1) node $T/roam2.mjs "$P" $N-film-v1 $T/film-$N.json $T/v1.js shoot ;;
 v1side) node $T/roam2.mjs "$P" $N-side-v1 $T/film-$N.json $T/v1.js shoot side ;;
esac; done
