# fix-approaches: pilots for the pages whose roads into the school changed (after docs/polish/tools/sunday-fix/mkpilot.py). Run from the repo root.
import json
def job(name,url,pilot,pre="",maxs=600):
    P=open(pilot).read()
    run=("(()=>{"+pre+";"+P+"\n;let k=0,walls=0,wv=0,lo=[];while(!r.end&&k<120*"+str(maxs)+"){const a=pilot(r,1.12);raceStep(r,1/120,a);if(typeof clock!=='undefined')clock+=1/120;k++;if(r.v<wv-6&&k>600){walls++;lo.push(Math.round(r.s))}wv=r.v}"
         "return JSON.stringify({s:Math.round(r.s),end:!!r.end,won:r.won,time:k/120,hits:r.hits||0,drops:walls,at:lo.slice(0,12),gap:(r.o&&r.o[0])?Math.round(r.s-r.o[0].s):null})})()")
    return {"name":name,"url":url,"settle":6000,"actions":[["sleep",3000],["eval","(()=>{if(typeof phase!=='undefined')phase='play';if(typeof clock!=='undefined')clock=Math.max(clock,30);return 1})()"],["eval",run]]}
J=[job(p,f"routes/{d}/{h}",f"routes/{d}/pilot.js") for p,d,h in [("regents","regents","The-13th-Sign-The-Regents.html"),("rivalry","rivalry","The-13th-Sign-Rivalry.html"),("sagittarius","sagittarius","The-13th-Sign-Sagittarius.html"),("capricorn","capricorn","The-13th-Sign-Capricorn.html"),("keepup","keep-up","The-13th-Sign-Keep-Up.html")]]
for i,j in enumerate(J):json.dump([j],open(f'docs/polish/tools/approaches/pil/{j["name"]}.json','w'))
