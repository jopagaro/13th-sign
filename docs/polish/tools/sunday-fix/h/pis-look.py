import json;from mk import job
U="routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home"
V=[("m45-high","at(-60,0,60)","at(80,0,0)",62,45),
   ("m45-side","at(45,60,30)","at(45,-30,0)",62,45),
   ("tunnelmouth","at(LEGS.tunnel.b+60,0,6)","at(LEGS.tunnel.b-40,0,8)",62,"LEGS.tunnel.b+60"),
   ("tunnel-in","at(LEGS.tunnel.a-90,0,5)","at(LEGS.tunnel.a+20,0,6)",62,"LEGS.tunnel.a-90")]
j=job("pislook",U,V,pre=[["eval","JSON.stringify({LEGS,SEA,SEA_D:typeof SEA_D!=='undefined'?SEA_D:null,roadStart,JB,M})"]])
json.dump([j],open("pis-look.json","w"))
