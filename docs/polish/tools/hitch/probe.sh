#!/bin/bash
# hitch tools (24 Dec): probe.sh = hitch.sh + the hidden page's phase marks and WebGL probe (WebKit scratch bundle); ab.sh = soft build on/off; hitchc.mjs/cab.sh = the same in headless Chrome (two tabs, one GPU process)
# hitch agent: hitch.sh + the played page's long frames listed, + the hidden page's WebGL probe (s13.preprobe)
T=/private/tmp/claude-501/s/722965113166/scratchpad/trapp
if pgrep -f "The 13th Sign - Master.app/Contents/MacOS" >/dev/null; then echo "Master app is open: not running"; exit 3; fi
while pgrep -f "Contents/MacOS/ThirteenthSign --check" >/dev/null; do sleep 5; done
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
PR=${PROBE:-1}; SOFT=${SOFT:-1}
REC="window.__lf=[];window.__fn=0;window.__t0=Date.now();localStorage.setItem('s13.prefps','$1');if('$SOFT'==='0')localStorage.setItem('s13.presoft','0');else localStorage.removeItem('s13.presoft');if('$PR'==='1')localStorage.setItem('s13.preprobe','1');else localStorage.removeItem('s13.preprobe');(function f(){const t=performance.now();if(window.__lt){const d=t-__lt;__fn++;if(d>50)__lf.push([Date.now()-__t0,Math.round(d)])}window.__lt=t;requestAnimationFrame(f)})();1"
"$T/T13.app/Contents/MacOS/ThirteenthSign" --check "$2" "until window.ready===true" "$REC" "wait 3" \
 "until window.Sign13&&(Sign13.join.nextParked===true||performance.now()>90000)" "wait 1" \
 "JSON.stringify({t0:__t0,n:__fn,secs:(Date.now()-__t0)/1000,long:__lf})" \
 'Sign13.goal();Sign13.mission.complete(undefined,{force:true});1' "wait 1" "until window.Sign13&&Sign13.join.released===true" "wait 1" \
 "JSON.stringify(window.S13PRE&&S13PRE.marks)" "JSON.stringify({probe:window.S13PRE&&S13PRE.probe||null})" "JSON.stringify({ready:window.ready,times:window.times||null})" "localStorage.removeItem('s13.prefps');localStorage.removeItem('s13.preprobe');localStorage.removeItem('s13.presoft');1" 2>&1 | tee /tmp/claude-501/hitchme-last.log 2>/dev/null | grep "^JS {\|PRELOAD\|JOIN DONE\|ERROR\|REJECT\|console" | python3 -c "
import sys,json
L=sys.stdin.read().splitlines();A=B=Q=None;TM=None
for l in L:
  if l.startswith('JS {'):
    o=json.loads(l[3:])
    if 'long' in o:A=o
    elif 'probe' in o:Q=o['probe']
    elif 'times' in o:TM=o
    elif o and 'start' in o:B=o
  else: print(l[:200])
if A and B:
  t0=A['t0'];mk={k:(v-t0)/1000 for k,v in B.items()}
  print('label=${3:-}', 'fps=$1', 'hidden page:',' '.join(f'{k} {v:.2f}s' for k,v in sorted(mk.items(),key=lambda x:x[1])))
  st,pk=mk.get('start',0),mk.get('parked',1e9);w=[x for x in A['long'] if st<=x[0]/1000<=pk]
  print('  long frames (end s, ms):',' '.join(f'{x[0]/1000:.2f}:{x[1]}' for x in w))
  print(f'  all while loading: {len(w)} over 50 ms, worst {max([x[1] for x in w],default=0)} ms; played page {A[\"n\"]/A[\"secs\"]:.0f} frames/s over its whole run')
  if Q:
    print('  probe sums:',' '.join(f'{k}:{v[0]}/{v[1]:.0f}ms' for k,v in sorted(Q['sum'].items(),key=lambda x:-x[1][1])))
    print('  probe slow calls (s, name, ms):',' '.join(f'{(x[1]-t0)/1000:.2f}:{x[0]}:{x[2]}' for x in Q['t']));[print('    ',f'{(x[1]-t0)/1000:.2f}',x[0],x[2],x[3]) for x in Q['t'] if len(x)>3]
  if TM: print('  B', json.dumps(TM)[:400])
else: print('no marks', A is not None, B)
"
