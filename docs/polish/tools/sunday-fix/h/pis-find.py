import json;from mk import job,HOOK
U="routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home"
ev="(()=>{const e=at(23,0,3.2),o=[];chunks.forEach((c,i)=>{if(!shown(c,45))return;const d=Math.hypot(c.c[0]-e[0],c.c[1]-e[1]);if(d-c.r<300)o.push([i,c.zone[0]|0,c.zone[1]|0,c.c.map(v=>v|0),c.r|0,c.n,c.view])});return JSON.stringify(o)})()"
j=job("pf",U,[])
j['actions'].append(["eval",ev])
# hide the zone-back-ish candidates one zone at a time
for name,cond in [("nozoneA","c.zone[0]>-1e8&&c.zone[1]<1e8"),("noall","c.zone[0]<-1e8&&c.zone[1]>1e8")]:
  j['actions'].append(["eval","(()=>{"+HOOK+"window.__S=45;window.__cam=[at(23,0,3.2),at(85,0,2),62];window.__hid=chunks.filter(c=>"+cond+");window.__hid.forEach(c=>{c.z0=c.zone;c.zone=[1e9,1e9]});return window.__hid.length})()"])
  j['actions'].append(["sleep",2000]);j['actions'].append(["shot",name])
  j['actions'].append(["eval","(()=>{window.__hid.forEach(c=>c.zone=c.z0);return 1})()"])
json.dump([j],open("pis-find.json","w"))
