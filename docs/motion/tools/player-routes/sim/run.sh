#!/bin/bash
# motion-player routes: before (old, wave1) and after (new) for Eli's key walk, foot slide by ../../npc-routes/feet.py, per scenario
D=$(cd "$(dirname "$0")" && pwd);T=${TMPDIR:-/tmp}/eliw$$;mkdir -p $T
run(){ name=$1;sc=$2;echo "== $name"
 for m in old wave1 new;do node "$D/eli.js" $m "$sc" > $T/$m.log && python3 -B "$D/../../npc-routes/phases.py" $T/$m.log | head -1 | sed "s/^$m.log */  $m /";node -e "
const L=require('fs').readFileSync('$T/$m.log','utf8').trim().split('\n').map(l=>JSON.parse(l.slice(l.indexOf(' ')+1)));let mx=0;for(let i=1;i<L.length;i++){let d=Math.atan2(Math.sin(L[i].a-L[i-1].a),Math.cos(L[i].a-L[i-1].a));mx=Math.max(mx,Math.abs(d)*30)}
const run=L.filter(r=>r.v>2.4),rw=run.length?run.reduce((a,r)=>a+(r.mv.find(q=>q[0]==='run')||[0,0,0])[2],0)/run.length:0;console.log('        peak turn rate '+mx.toFixed(1)+' rad/s; run-clip weight while v>2.4: '+(run.length?rw.toFixed(2):'-'))";done; }
run "walk 3 s, stop"                        '{"m":"w_eli","segs":[{"n":6},{"n":90,"f":1},{"n":45}]}'
run "walk, turn 90 deg while walking, stop" '{"m":"w_eli","segs":[{"n":6},{"n":45,"f":1},{"n":45,"f":1,"cam":1.5708},{"n":45}]}'
run "walk, reverse (180), walk, stop"       '{"m":"w_eli","segs":[{"n":6},{"n":45,"f":1},{"n":75,"f":-1},{"n":45}]}'
run "standing turn 180 and walk off"        '{"m":"w_eli","segs":[{"n":6},{"n":75,"f":-1},{"n":30}]}'
run "standing turn 90 (A/D tap)"            '{"m":"w_eli","segs":[{"n":6},{"n":8,"sd":1},{"n":45}]}'
run "run 3 s, stop"                         '{"m":"w_eli","segs":[{"n":6},{"n":90,"f":1,"run":1},{"n":60}]}'
run "walk, run, walk (blend), stop"         '{"m":"w_eli","segs":[{"n":6},{"n":45,"f":1},{"n":60,"f":1,"run":1},{"n":45,"f":1},{"n":45}]}'
run "short taps: 4 x (0.3 s on, 0.4 s off)" '{"m":"w_eli","segs":[{"n":6},{"n":9,"f":1},{"n":12},{"n":9,"f":1},{"n":12},{"n":9,"f":1},{"n":12},{"n":9,"f":1},{"n":30}]}'
run "walk a circle (W+D held)"              '{"m":"w_eli","segs":[{"n":6},{"n":30,"f":1},{"n":90,"f":1,"sd":0.6,"cam":0}]}'
rm -rf $T
