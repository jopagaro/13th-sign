import json;from mk import job,HOOK
U="routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home"
j=job("pf3",U,[])
j['actions'].append(["eval","JSON.stringify([INTRO.on,typeof clock!=='undefined'?clock:null,typeof phase!=='undefined'?phase:null,height(45)])"])
for name,cond in [("lt300","i>=347&&c.zone[0]+800<300"),("ge300","i>=347&&c.zone[0]+800>=300")]:
  j['actions'].append(["eval","(()=>{"+HOOK+"window.__S=45;window.__cam=[at(23,0,3.2),at(85,0,2),62];window.__hid=chunks.filter((c,i)=>"+cond+");window.__hid.forEach(c=>{c.z0=c.zone;c.zone=[1e9,1e9]});return window.__hid.length})()"])
  j['actions'].append(["sleep",2000]);j['actions'].append(["shot",name])
  j['actions'].append(["eval","(()=>{window.__hid.forEach(c=>c.zone=c.z0);return JSON.stringify([INTRO.on,clock,phase])})()"])
json.dump([j],open("pis-find3.json","w"))
