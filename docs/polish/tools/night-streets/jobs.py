# night-streets: race-camera jobs for Aries' finish, the drive to Siberia, Gemini's start and Going Home's start.
# python3 jobs.py [which...] > jobs.json   (which: ar as ge gh; default all)
import json,sys
def rc(S,n,back=16,ahead=40,z=4.0,lz=1.5): return [["rcam",S,[S-back,0,z],[S+ahead,0,lz],62],["shot",n]]
def rcx(S,n,eye,at): return [["rcam",S,eye,at,62],["shot",n]]
J={}
a=[["hidehud"]]
a+=rcx(4491,"s4491-finish",[4440,0,4.0],[4491,0,1.5])
for S in [3300,3800,4100,4300]: a+=rc(S,"s%04d"%S)
a+=rcx(4491,"s4491-lookback",[4491,0,3.0],[4430,0,1.5])
J['ar']={"name":"ar","url":"routes/aries/The-13th-Sign-Aries.html#alone&m=friday&s=aries","settle":5000,"actions":a}
d=[["hidehud"]]
for S,n in [(60,"wx01060"),(700,"wx01700"),(1500,"wx02500"),(2400,"wx03400"),(3300,"wx04300"),(3900,"wx04900"),(4470,"wx05470")]:
  d+=[["rcam",S,[S-16,0,4.0],[S+40,0,3.0],62],["shot",n]]
for S in [-200,250,450,1000,1200,2000,2900,3600,4200]: d+=rc(S,"s%05d"%(S+1000))
J['as']={"name":"as","url":"routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html#alone&m=friday&s=cruise","settle":5000,"actions":d}
g=[["hidehud"]]+rc(0,"s0000")+rc(150,"s0150")+rc(-150,"s-150")+rcx(0,"s0000-back",[16,0,4],[-40,0,1.5])+rcx(3985,"door",[3972,-3.5,3.2],[4010,5,3.4])
J['ge']={"name":"ge","url":"routes/gemini/The-13th-Sign-Gemini.html#alone&m=friday&s=gemini","settle":5000,"actions":g}
h=[["hidehud"]]+rc(0,"s0000")+rc(150,"s0150")+rcx(0,"s0000-back",[16,0,4],[-40,0,1.5])+rcx(-20,"door",[-33,3.5,3.2],[8,-5,3.4])
J['gh']={"name":"gh","url":"routes/going-home/The-13th-Sign-Going-Home.html#alone&m=friday&s=race-home","settle":5000,"actions":h}
w=sys.argv[1:] or list(J)
print(json.dumps([J[k] for k in w]))
