import json;from mk import job
U="routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s=rivalry-after"
V=[("ov-gates-high","at0(430,0,90)","at0(0,0,10)",62,None),
   ("ov-top","at0(200,0,620)","at0(120,0,0)",70,None),
   ("ov-west","at0(-150,0,120)","at0(250,0,0)",62,None),
   ("ov-north","at0(180,-260,140)","at0(120,40,0)",62,None)]
json.dump([job("rivlook",U,V)],open("riv-look.json","w"))
