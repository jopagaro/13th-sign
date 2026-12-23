import json;from mk import job
U="routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home"
T=lambda S:(f"q-m{S}",f"at({S-22},0,3.2)",f"at({S+40},0,2)",62,S)
V=[T(-10500),T(-9797),T(-7688),T(-2064),T(-1361),T(-658),T(45),
   ("tunnelmouth","at(LEGS.tunnel.b+60,0,6)","at(LEGS.tunnel.b-40,0,8)",62,"LEGS.tunnel.b+60"),
   ("tunnel-in","at(LEGS.tunnel.a-90,0,5)","at(LEGS.tunnel.a+20,0,6)",62,"LEGS.tunnel.a-90"),
   ("beach","at(BEACH()-40,0,4)","at(BEACH()+30,-20,0)",62,"BEACH()-40"),
   ("grant","at(GRANT()-30,0,3)","at(GRANT()+10,8,0)",62,"GRANT()-30")]
json.dump([job("pq",U,V)],open("pis-quick.json","w"))
