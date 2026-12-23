import json;from mk import job,HOOK
U="routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home"
j=job("pf",U,[])
for name,cond in [("hills","i>=162&&i<=168"),("c171","i==171"),("c170","i==170"),("road","i>=347")]:
  j['actions'].append(["eval","(()=>{"+HOOK+"window.__S=45;window.__cam=[at(23,0,3.2),at(85,0,2),62];window.__hid=chunks.filter((c,i)=>"+cond+");window.__hid.forEach(c=>{c.z0=c.zone;c.zone=[1e9,1e9]});return window.__hid.length})()"])
  j['actions'].append(["sleep",2000]);j['actions'].append(["shot",name])
  j['actions'].append(["eval","(()=>{window.__hid.forEach(c=>c.zone=c.z0);return 1})()"])
json.dump([j],open("pis-find2.json","w"))
