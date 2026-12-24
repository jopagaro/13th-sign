import json,sys
SET="(()=>{if(window.__inst)return 1;window.__inst=1;const real=cam0;cam0=(p,l,f,b,n)=>window.__cam?real(__cam.pos,__cam.look,__cam.f,0,.1):real(p,l,f,b,n);window.__C=(s,x,z,ls,lx,lz,f)=>{window.__cam={pos:at(s,x,z),look:at(ls,lx,lz),f:f||38};return 1};return 1})()"
PR="JSON.stringify([W.ph,W.beat,W.talking,+W.vera.s.toFixed(2),+W.vera.x.toFixed(2),+W.vera.a.toFixed(2),W.vera.sitting,+(W.vera.lift||0).toFixed(2),Object.entries(W.vera.w).map(([k,v])=>k+':'+v.toFixed(2)).join(' ')])"
def job(name,page,until,n,cam,when=None,keyEvery=None,kw=None):
  j=dict(name=name,url=page+"#alone&m=saturday&s=virgo-kerb",wait=3000,setup=SET,until=until,maxWarm=3000,uEvery=5,n=n,cam=cam,probe=PR)
  if when:j['when']=when
  if keyEvery:j['keyEvery']=keyEvery;j['key']='Space'
  if kw:j['keysWarm']=kw;j['warmKey']='Space';j['maxWarm']=5000
  return j
page=sys.argv[1] if len(sys.argv)>1 else 'routes/virgo/The-13th-Sign-Virgo.html'
H='(HOOD.s)'
cams={'q3':"__C(HOOD.s+2.9,3.55,1.05,HOOD.s+.1,5.45,.72,36)",
      'side':"__C(HOOD.s+.15,2.6,.95,HOOD.s+.15,5.6,.75,34)",
      'front':"__C(HOOD.s+4.2,5.55,.95,HOOD.s,5.55,.75,30)",
      'close':"__C(HOOD.s+1.7,4.2,1.0,HOOD.s+.05,5.1,.7,30)"}
cams['eli']="__C(HOOD.s+3.4,6.9,1.0,HOOD.s+.2,6.0,.75,32)"
cams['off']="__C(HOOD.s+2.9,3.75,1.05,HOOD.s+.6,5.35,.72,38)"
J=[job('sit-q3',page,"!!(W.vera&&W.vera.go&&W.vera.go.pts.length)",360,cams['q3']),
   job('eli-up',page,"!!(W.beat==='up'&&W.eli.once)",110,cams['eli'],kw=20),
   job('vera-off',page,"(W.ph==='walk'&&!W.busy&&!W.talking&&!window.__q&&(window.__q=1,beat('quartet')),!!W.dance)",150,cams['off'],kw=20),
   job('seat-side',page,"!!(W.vera&&W.vera.sitting&&W.talking)",120,cams['side'],keyEvery=60),
   job('seat-front',page,"!!(W.vera&&W.vera.sitting&&W.talking)",120,cams['front'],keyEvery=60),
   job('seat-close',page,"!!(W.vera&&W.vera.sitting&&W.talking)",150,cams['close'],keyEvery=60)]
json.dump(J,open(sys.argv[2] if len(sys.argv)>2 else 'j-virgo.json','w'),indent=0)
