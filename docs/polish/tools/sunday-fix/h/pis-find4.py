import json;from mk import job,HOOK
U="routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home"
j=job("pf4",U,[])
S=-2064
for name,cond in [("coastzone","c.zone===ZN.coast"),("roadside","Math.abs(c.zone[1]-c.zone[0]-1660)<1"),("others","c.zone!==ZN.coast&&Math.abs(c.zone[1]-c.zone[0]-1660)>=1")]:
  j['actions'].append(["eval","(()=>{"+HOOK+f"window.__S={S};window.__cam=[at({S-22},0,3.2),at({S+40},0,2),62];window.__hid=chunks.filter((c,i)=>shown(c,{S})&&("+cond+"));window.__hid.forEach(c=>{c.z0=c.zone;c.zone=[1e9,1e9]});return window.__hid.length})()"])
  j['actions'].append(["sleep",2000]);j['actions'].append(["shot",name])
  j['actions'].append(["eval","(()=>{window.__hid.forEach(c=>c.zone=c.z0);return 1})()"])
json.dump([j],open("pis-find4.json","w"))
