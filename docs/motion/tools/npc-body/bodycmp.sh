#!/bin/bash
# motion-npc (wave 3): foot slide of route walkers with routes/shared/npcbody.js off (the page's clips as they are) and on, by feet2.py
D=$(cd "$(dirname "$0")" && pwd);T=/private/tmp/claude-501/s/562095880547/scratchpad/bc$$;mkdir -p $T
run(){ node "$D/body-sim.js" "$2" off > $T/b.log; node "$D/body-sim.js" "$2" > $T/a.log
 printf '%-34s off %s\n' "$1" "$(python3 -B "$D/feet2.py" $T/b.log x | cut -c26- | sed 's/planted-foot slide: //')"; printf '%-34s on  %s\n' "" "$(python3 -B "$D/feet2.py" $T/a.log x | cut -c26- | sed 's/planted-foot slide: //')"; }
run "corner + stop + turn back (Vera)" '{"m":"w_vera","s":8,"x":5,"pts":[[14,5],[14,7.2]],"face":-1.5708,"n":330}'
run "the same, Odell (a man)" '{"m":"wa_odell","s":8,"x":5,"pts":[[14,5],[14,7.2]],"face":-1.5708,"n":330}'
run "short 1.5 m step and stop" '{"m":"w_vera","s":0,"x":0,"pts":[[1.5,0]],"n":90}'
run "standing turn 180" '{"m":"w_alexnight","s":0,"x":0,"aim":3.1,"n":75}'
run "standing turn 70" '{"m":"w_alexnight","s":0,"x":0,"aim":1.2,"n":50}'
run "starting facing away (150)" '{"m":"w_vera","s":0,"x":0,"a":2.6,"pts":[[4,0]],"n":180}'
run "zig-zag (Theo)" '{"m":"wa_theo","s":0,"x":0,"pts":[[3,0],[5,2],[8,2],[10,0]],"n":420}'
run "long walk, stop (Tripp)" '{"m":"w_trippshirt","s":0,"x":0,"pts":[[12,0]],"n":450}'
run "run (Theo)" '{"m":"wa_theo","s":0,"x":0,"pts":[[16,0]],"speed":3.2,"n":200}'
rm -rf $T
