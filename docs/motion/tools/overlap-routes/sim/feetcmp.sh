#!/bin/bash
# motion-npc (wave 3): foot slide, the walker as wave 3 found it (scratchpad npc-before) against routes/shared/npcwalk.js now, by ../../npc-routes/feet.py (phases.py)
D=$(cd "$(dirname "$0")" && pwd);N=$D/../../npc-routes;T=/private/tmp/claude-501/s/562095880547/scratchpad/fc$$;mkdir -p $T
B=${BEFORE:-/private/tmp/claude-501/s/562095880547/scratchpad/npc-before/src/x/routes/shared/npcwalk.js};A=${AFTER:-$D/../../../../../routes/shared/npcwalk.js}
run(){ node "$N/sim/run.js" "$B" "$2" > $T/b.log; node "$N/sim/run.js" "$A" "$2" > $T/a.log
 printf '%-44s before %s\n' "$1" "$(python3 -B "$N/phases.py" $T/b.log | head -1 | cut -c8-)"; printf '%-44s after  %s\n' "" "$(python3 -B "$N/phases.py" $T/a.log | head -1 | cut -c8-)"; }
run "corner + stop + turn back (Vera)" '{"m":"w_vera","s":8,"x":5,"pts":[[14,5],[14,7.2]],"face":-1.5708,"n":330}'
run "the same, Odell (a man)" '{"m":"wa_odell","s":8,"x":5,"pts":[[14,5],[14,7.2]],"face":-1.5708,"n":330}'
run "short 1.5 m step and stop" '{"m":"w_eliopen","s":0,"x":0,"pts":[[1.5,0]],"n":90}'
run "standing turn 180" '{"m":"w_alexnight","s":0,"x":0,"aim":3.1,"n":75}'
run "standing turn 70" '{"m":"w_alexnight","s":0,"x":0,"aim":1.2,"n":50}'
run "starting facing away (150)" '{"m":"w_vera","s":0,"x":0,"a":2.6,"pts":[[4,0]],"n":180}'
run "zig-zag (Theo)" '{"m":"wa_theo","s":0,"x":0,"pts":[[3,0],[5,2],[8,2],[10,0]],"n":420}'
run "long walk, stop (Tripp)" '{"m":"w_trippshirt","s":0,"x":0,"pts":[[12,0]],"n":450}'
rm -rf $T
