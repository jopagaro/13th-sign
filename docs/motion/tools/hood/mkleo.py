"""motion-hood: film jobs for Aria on her door at Leo (leo-plaza): python3 mkleo.py <page> <out.json> [when]"""
import json,sys
import re;SET=re.search(r"^SET=\"(.*)\"$",open(__file__.replace("mkleo.py","mk.py")).read(),re.M).group(1)
PR="JSON.stringify([W.beat,+W.aria.s.toFixed(2),+W.aria.x.toFixed(2),+(W.aria.lift||0).toFixed(2),W.aria.want,Object.entries(W.aria.w).filter(([k,v])=>v>.01).map(([k,v])=>k+':'+v.toFixed(2)).join(' ')])"
page=sys.argv[1];when=sys.argv[3] if len(sys.argv)>3 else None
def job(name,until,n,cam,**kw):
  j=dict(name=name,url=page+"#alone&m=saturday&s=leo-plaza",wait=3000,setup=SET,until=until,maxWarm=900,uEvery=5,n=n,cam=cam,probe=PR,**kw)
  if when:j['when']=when
  return j
C={'q3':"__C(8.1+1.7,-3.3-2.3,1.25,8.1,-3.0,.9,34)",'side':"__C(8.1+3.0,-3.35,1.0,8.1,-3.0,.85,30)",'front':"__C(8.1+.1,-3.3-2.8,1.05,8.1,-3.0,.85,30)",'close':"__C(8.1+1.1,-3.3-1.5,1.05,8.1,-3.05,.8,30)"}
J=[job('aria-q3',"!!(W.aria&&W.t>1)",90,C['q3']),job('aria-side',"!!(W.aria&&W.t>1)",60,C['side']),job('aria-front',"!!(W.aria&&W.t>1)",60,C['front']),job('aria-close',"!!(W.aria&&W.t>1)",60,C['close']),
   job('aria-down',"(!window.__q&&W.aria&&W.t>1&&(window.__q=1,beat('speech')),W.beat==='speech')",120,C['q3'])]
json.dump(J,open(sys.argv[2],'w'),indent=0)
