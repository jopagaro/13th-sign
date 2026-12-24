# w3-people: the overlap table from sweeps with the moving split (ov.js: mdepth/mdur = while either of the two was moving faster than 0.15 m/s)
#   python3 ovtable2.py DIR BEFORE_SUFFIX AFTER_SUFFIX   e.g. B3 A3
import json,sys,os,glob
D,SB,SA=sys.argv[1:4];pages=sorted({os.path.basename(p)[:-len(SB)-1] for p in glob.glob(f'{D}/sw-*-{SB}')})
def load(p):
  try:return json.load(open(p+'/ov.json'))
  except Exception as e:return None
T={'B':[0,0.0,0,0],'A':[0,0.0,0,0]};rows=[];stand=[]
key=lambda h:h['a']+'|'+h['b'].split(' ')[0]
mv=lambda h:h.get('mdur',0)>=.1 and h.get('mdepth',0)>=.02
for pg in pages:
  B,A=load(f'{D}/{pg}-{SB}'),load(f'{D}/{pg}-{SA}')
  if B is None or A is None or isinstance(B,str) or isinstance(A,str):print(pg,'missing',type(B),type(A));continue
  ia={key(h):h for h in A}
  for k,L in (('B',B),('A',A)):
    m=[h for h in L if mv(h)];T[k][0]+=len(m);T[k][1]+=sum(h['mdepth']*h['mdur'] for h in m);T[k][2]=max(T[k][2],max([h['mdepth'] for h in m],default=0));T[k][3]+=len([h for h in L if not mv(h) and h['depth']>=.02])
  print(f"{pg:18} moving contacts {len([h for h in B if mv(h)]):3} -> {len([h for h in A if mv(h)]):3} | worst {max([h['mdepth'] for h in B if mv(h)],default=0)*100:5.1f} -> {max([h['mdepth'] for h in A if mv(h)],default=0)*100:5.1f} cm | depth x time {sum(h['mdepth']*h['mdur'] for h in B if mv(h)):6.2f} -> {sum(h['mdepth']*h['mdur'] for h in A if mv(h)):6.2f} m.s | standing-only {len([h for h in A if not mv(h) and h['depth']>=.02])}")
  for h in B:
    if mv(h):a=ia.get(key(h));rows.append((h['mdepth']*min(h['mdur'],3),pg,h,a if a and mv(a) else None))
  for h in A:
    if mv(h):
      if key(h) not in {key(x) for x in B if mv(x)}:rows.append((h['mdepth']*min(h['mdur'],3),pg,None,h))
    elif h['depth']>=.02:stand.append((pg,h))
print('TOTAL moving contacts',T['B'][0],'->',T['A'][0],'| depth x time %.1f -> %.1f m.s | worst %.0f -> %.0f cm | standing-only overlaps (marks) %d -> %d'%(T['B'][1],T['A'][1],T['B'][2]*100,T['A'][2]*100,T['B'][3],T['A'][3]))
print('\nRANKED (before; after)')
for s,pg,b,a in sorted(rows,key=lambda r:-r[0])[:int(os.environ.get('TOP',30))]:
  h=b or a;f=lambda x:'none' if x is None else f"{x['mdepth']*100:4.0f} cm {x['mdur']:5.1f} s"
  print(f"| {pg[3:]} | {h['step']} | {h['a']} / {h['b'][:38]} | {h['kind']} | {f(b)} | {f(a)} | at {h['at']} pos {h.get('pos')}")
if os.environ.get('STAND'):
  print('\nSTANDING ONLY (after)')
  for pg,h in sorted(stand,key=lambda r:-r[1]['depth']):print(f"| {pg[3:]} | {h['step']} | {h['a']} / {h['b'][:40]} | {h['kind']} | {h['depth']*100:.0f} cm | {h['dur']:.1f} s | t0 {h['t0']} | pos {h.get('pos')}")
