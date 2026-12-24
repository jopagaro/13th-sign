# w3-people: the overlap sweep table, before (-B) and after (-A): python3 ovtable.py DIR
import json,sys,os,glob
D=sys.argv[1];pages=sorted({os.path.basename(p)[:-2] for p in glob.glob(D+'/sw-*-[AB]')})
def load(p):
  try:return json.load(open(p+'/ov.json'))
  except Exception as e:return 'ERR '+str(e)
tot={'B':[0,0,0],'A':[0,0,0]}
for pg in pages:
  B,A=load(f'{D}/{pg}-B'),load(f'{D}/{pg}-A')
  if isinstance(B,str) or isinstance(A,str):print(pg,'ERR',str(B)[:80],str(A)[:80]);continue
  key=lambda h:h['a']+'|'+h['b'].split(' ')[0]
  def cat(h):  # standing still in it from the first frame for the whole run: placement, not motion
    return 'static' if h['t0']==0 and h['dur']>=80 else 'motion'
  ia={key(h):h for h in A}
  print(f'\n## {pg}')
  for k,(Lb,La) in {'B':(B,None),'A':(A,None)}.items():
    L=Lb;m=[h for h in L if cat(h)=='motion' and h['depth']>=.02];s=[h for h in L if cat(h)=='static']
    tot[k][0]+=len(m);tot[k][1]+=sum(h['depth']*h['dur'] for h in m);tot[k][2]+=len(s)
    print(f'  {k}: moving contacts {len(m)}, sum depth x time {sum(h["depth"]*h["dur"] for h in m):.2f} m.s, worst {max([h["depth"] for h in m],default=0):.2f} m; standing-still overlaps from the start {len(s)}')
  for h in sorted([h for h in B if cat(h)=='motion' and h['depth']>=.02],key=lambda h:-h['depth']*min(h['dur'],3))[:8]:
    a=ia.get(key(h));print(f'    {h["kind"]:14} {h["a"]:>12} / {h["b"][:44]:44} at {h["at"]:6.1f}s  depth {h["depth"]*100:5.1f} cm  dur {h["dur"]:5.2f}s  ->  after: '+(f'{a["depth"]*100:5.1f} cm {a["dur"]:5.2f}s' if a else 'none'))
print('\nTOTAL moving contacts B',tot['B'],' A',tot['A'])
