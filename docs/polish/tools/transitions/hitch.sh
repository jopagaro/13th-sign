#!/bin/bash
# transitions: the hitch. bash hitch.sh <fps for the page opened ahead, 0 = every frame> <A page#hash> [label]
# The played page's frames while the next one loads under it: worst, count over 50 ms, frames a second; when they fall against the hidden page's
# start, first frame, ready and park (preload13 P.marks, read after the join). One WebKit run (scratch bundle).
T=/private/tmp/claude-501/s/722965113166/scratchpad/trapp
if pgrep -f "The 13th Sign - Master.app/Contents/MacOS" >/dev/null; then echo "Master app is open: not running"; exit 3; fi
while pgrep -f "Contents/MacOS/ThirteenthSign --check" >/dev/null; do sleep 5; done
REC="window.__lf=[];window.__fn=0;window.__t0=Date.now();localStorage.setItem('s13.prefps','$1');(function f(){const t=performance.now();if(window.__lt){const d=t-__lt;__fn++;if(d>50)__lf.push([Date.now()-__t0,Math.round(d)])}window.__lt=t;requestAnimationFrame(f)})();1"
"$T/T13.app/Contents/MacOS/ThirteenthSign" --check "$2" "until window.ready===true" "$REC" "wait 3" \
 "until window.Sign13&&(Sign13.join.nextParked===true||performance.now()>90000)" "wait 1" \
 "JSON.stringify({t0:__t0,n:__fn,secs:(Date.now()-__t0)/1000,long:__lf})" \
 'Sign13.goal();Sign13.mission.complete(undefined,{force:true});1' "wait 1" "until window.Sign13&&Sign13.join.released===true" "wait 1" \
 "JSON.stringify(window.S13PRE&&S13PRE.marks)" "localStorage.removeItem('s13.prefps');1" 2>&1 | grep "^JS {\|PRELOAD\|JOIN DONE" | python3 -c "
import sys,json,re
L=sys.stdin.read().splitlines();A=B=None
for l in L:
  if l.startswith('JS {'):
    o=json.loads(l[3:])
    if 'long' in o:A=o
    elif o and 'start' in o:B=o
  elif 'PRELOAD BACKGROUND' in l or 'RESTORED' in l or 'FOREGROUND' in l or 'PARKED' in l or 'JOIN DONE' in l: print(l[:150])
if A and B:
  t0=A['t0'];mk={k:(v-t0)/1000 for k,v in B.items()}
  print('label=${3:-}', 'fps=$1', 'hidden page:',' '.join(f'{k} {v:.1f}s' for k,v in sorted(mk.items(),key=lambda x:x[1])))
  st,pk=mk.get('start',0),mk.get('parked',1e9);w=[x for x in A['long'] if st<=x[0]/1000<=pk];fr=mk.get('frame',pk);rd=mk.get('ready',pk)
  ph=lambda a,b:[x for x in w if a<=x[0]/1000<b]
  for nm,a,b in [('build (start to first frame)',st,fr),('first frame to ready',fr,rd),('ready to park',rd,pk)]:
    q=ph(a,b);print(f'  {nm}: {b-a:.1f}s, played-page frames over 50 ms {len(q)}, worst {max([x[1] for x in q],default=0)} ms')
  print(f'  all while loading: {len(w)} over 50 ms, worst {max([x[1] for x in w],default=0)} ms; played page {A[\"n\"]/A[\"secs\"]:.0f} frames/s over its whole run')
else: print('no marks', A is not None, B)
"
