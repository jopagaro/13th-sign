# w3-people: Eli's free-roam log -> discontinuities and "mellow" spells.  python3 ana.py DIR [job.json]
import json,sys,math,os
D=sys.argv[1];R=json.load(open(os.path.join(D,'log.json')))
keys=[];J=json.load(open(sys.argv[2])) if len(sys.argv)>2 else None
if J:
  for j in J:
    if D.rstrip('/').endswith(j['name']):keys=j['keys']
def held(t):
  s=set()
  for a,c,d in sorted(keys):
    if a<=t:
      (s.add if d else s.discard)(c)
  return s
wr=lambda a:(a+math.pi)%(2*math.pi)-math.pi
ev=[];prev=None;mell=[];slides=[];hrate=[];rs=0;feetjump=[];peljump=[];sp=[]
for i,(t,dt,o) in enumerate(R):
  if not isinstance(o,dict) or o.get('x') is None:continue
  if prev:
    pt,pdt,p=prev;h=dt/1000
    om=wr(o['h']-p['h'])/h;hrate.append(abs(om))
    if abs(om)>7:ev.append((t,'heading %.1f rad/s'%om))
    dv=(o['v']-p['v'])/h
    if abs(dv)>12:ev.append((t,'speed step %.2f->%.2f'%(p['v'],o['v'])))
    mv=math.hypot(o['x']-p['x'],o['y']-p['y'])/h
    if mv>o['v']+1.0 and mv>2:ev.append((t,'teleport %.2f m'%(mv*h)))
    if 'F' in o and 'F' in p:
      for k in (0,1):
        a,b=o['F'][k],p['F'][k]
        if a[0] and b[0] and a[3] is not None and b[3] is not None and not a[1] and not b[1]:
          s=math.hypot(a[3]-b[3],a[4]-b[4])/h;slides.append(s)
          if s>.3:ev.append((t,'planted shoe %d slides %.2f m/s'%(k,s)))
        if a[1] and not b[1]:rs+=1;ev.append((t,'re-step shoe %d (leg at its end / twist) v=%.2f mv=%.2f'%(k,o['av'],o['mv'])))
        fj=math.dist(o['ft'][k],p['ft'][k])/h
        if fj>9:feetjump.append((t,k,fj));ev.append((t,'foot %d jumps %.1f m/s'%(k,fj)))
      pz=(o['pel'][2]-p['pel'][2])/h
      if abs(pz)>1.2:peljump.append((t,pz));ev.append((t,'pelvis z %.2f m/s'%pz))
  # mellow: W held (and not S), not busy, state play, speed well under what the key asks for after 1 s of holding
  hk=held(t);sp.append((t,o['v'],sorted(hk)))
  prev=(t,dt,o)
# mellow spells
on=None;top=lambda hk:4.0 if 'ShiftLeft' in hk else 1.35
for t,v,hk in sp:
  mov=any(k in hk for k in ('KeyW','KeyS','KeyA','KeyD'))
  start=[a for a,c,d in keys if d and c in('KeyW','KeyS','KeyA','KeyD','ShiftLeft') and a<=t]
  since=t-max(start) if start else 9
  low=mov and since>1.2 and v<.75*top(hk)
  if low and on is None:on=t
  if not low and on is not None:
    if t-on>.25:mell.append((on,t))
    on=None
slides.sort();q=lambda k:slides[int(k*(len(slides)-1))] if slides else 0
print(D.split('/')[-1],'frames',len(R),'| heading rate p99 %.1f max %.1f'%(sorted(hrate)[int(.99*len(hrate))],max(hrate)),'| planted slide p50 %.3f p90 %.3f max %.2f'%(q(.5),q(.9),q(1)),'| re-steps',rs)
for a,b in mell:
  o=[x for x in R if a<=x[0]<=b];vs=[x[2]['v'] for x in o];print('  slow spell %.2f-%.2f s v=%.2f-%.2f keys %s stairflag %s busy %s st %s'%(a,b,min(vs),max(vs),sorted(held(a)),max(x[2]['sst'] for x in o),max(x[2]['busy'] for x in o),o[0][2]['st']))
last=None
for t,e in ev:
  print('  %.3f %s'%(t,e))
