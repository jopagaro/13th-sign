#!/bin/bash
# motion-npc-routes: before (old walker) vs after (routes/shared/npcwalk.js) on the same scenarios, foot slide by feet.py
D=$(cd "$(dirname "$0")" && pwd);T=${TMPDIR:-/tmp}/npcr$$;mkdir -p $T
run(){ name=$1;sc=$2
 node "$D/run.js" "$D/old-walker.js" "$sc" > $T/b.log; node "$D/run.js" "$D/../../../../../routes/shared/npcwalk.js" "$sc" > $T/a.log
 echo "== $name"; python3 -B "$D/../phases.py" $T/b.log | head -1 | sed 's/^b.log */  before /'; python3 -B "$D/../phases.py" $T/a.log | head -1 | sed 's/^a.log */  after  /'; }
run "start, 6 m, a right-angle corner, stop, turn to face back (Vera)" '{"m":"w_vera","s":8,"x":5,"pts":[[14,5],[14,7.2]],"face":-1.5708,"n":330}'
run "the same, Naomi"                    '{"m":"wa_naomi","s":8,"x":5,"pts":[[14,5],[14,7.2]],"face":-1.5708,"n":330}'
run "the same, Odell (a man)"           '{"m":"wa_odell","s":8,"x":5,"pts":[[14,5],[14,7.2]],"face":-1.5708,"n":330}'
run "short 1.5 m step-over and stop"    '{"m":"w_eliopen","s":0,"x":0,"pts":[[1.5,0]],"n":90}'
run "standing turn 180 (aim)"           '{"m":"w_alexnight","s":0,"x":0,"aim":3.1,"n":75}'
run "standing turn 70 (aim)"            '{"m":"w_alexnight","s":0,"x":0,"aim":1.2,"n":50}'
run "starting facing away (150 deg)"    '{"m":"w_vera","s":0,"x":0,"a":2.6,"pts":[[4,0]],"n":180}'
run "zig-zag: three 45-degree bends"    '{"m":"wa_theo","s":0,"x":0,"pts":[[3,0],[5,2],[8,2],[10,0]],"n":420}'
rm -rf $T
