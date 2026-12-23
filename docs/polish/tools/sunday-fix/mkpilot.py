import json
P=open('routes/capricorn/pilot.js').read()
def job(name,url,pre,maxs=600):
    run=("(()=>{"+pre+";"+P+"\n;let k=0,walls=0,wv=0,lo=[];while(!r.end&&k<120*"+str(maxs)+"){const a=pilot(r,1.12);raceStep(r,1/120,a);if(typeof clock!=='undefined')clock+=1/120;k++;if(r.v<wv-6&&k>600){walls++;lo.push(Math.round(r.s))}wv=r.v}"
         "return JSON.stringify({s:Math.round(r.s),end:!!r.end,won:r.won,time:k/120,hits:r.hits||0,drops:walls,at:lo.slice(0,12),gap:(r.o&&r.o[0])?Math.round(r.s-r.o[0].s):null})})()")
    return {"name":name,"url":url,"settle":6000,"actions":[["sleep",3000],["eval","(()=>{if(typeof phase!=='undefined')phase='play';if(typeof clock!=='undefined')clock=Math.max(clock,30);return 1})()"],["eval",run]]}
J=[job("cappilot","routes/capricorn/The-13th-Sign-Capricorn.html",""),
   job("pisroadpilot","observatory/road/The-13th-Sign-Pisces-Road.html","var halfW=s=>HALF(s)",900),
   job("lwhpilot","routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home","var halfW=s=>roadLimit(s),roadEnd=trackEnd",900)]
json.dump(J,open('docs/polish/tools/sunday-fix/pilots.json','w'))
