# r-drive: browser pilot jobs for the racing wave (after docs/polish/tools/approaches/mkpilot.py). Run from the repo root:
#   python3 docs/polish/tools/r-drive/mkpilots.py [manual]
# then  bash docs/polish/tools/slot.sh node docs/polish/tools/sunday-fix/shoot.mjs docs/polish/tools/r-drive/pilots[-manual].json
# Each job loads a packed page, sets the race going and drives the road's own pilot.js through raceStep. With "manual" the pilot's keys
# carry the manual flag and a shift bot (docs/polish/tools/r-drive/shiftbot.js) works the gears at the shift light.
import json,sys
manual=len(sys.argv)>1 and sys.argv[1]=='manual'
bot=open('docs/polish/tools/r-drive/shiftbot.js').read() if manual else ''
def job(name,url,pilot,maxs=600):
    P=open(pilot).read()
    drive="const a0=pilot(r,1.12);const a=MBOT?MBOT(r,a0):a0;" if manual else "const a=pilot(r,1.12);"
    run=("(()=>{"+P+"\n;"+(bot+";" if manual else "var MBOT=null;")+"let k=0,walls=0,wv=0,lo=[];while(!r.end&&k<120*"+str(maxs)+"){"+drive+"raceStep(r,1/120,a);if(typeof clock!=='undefined')clock+=1/120;k++;if(r.v<wv-6&&k>600){walls++;lo.push(Math.round(r.s))}wv=r.v}"
         "return JSON.stringify({s:Math.round(r.s),end:!!r.end,won:r.won,time:k/120,fin:+(r.finishTime||0).toFixed(3),hits:r.hits||0,drops:walls,at:lo.slice(0,12),gap:(r.o&&r.o[0])?Math.round(r.s-r.o[0].s):null,heat:+(r.heatMax||0).toFixed(2),shifts:r.shiftLog||null})})()")
    return {"name":name+("-man" if manual else ""),"url":url,"settle":6000,"actions":[["sleep",3000],["eval","(()=>{if(typeof phase!=='undefined')phase='play';if(typeof clock!=='undefined')clock=Math.max(clock,30);return 1})()"],["eval",run]]}
P=[("keepup","keep-up","The-13th-Sign-Keep-Up.html"),("scorpio","scorpio","The-13th-Sign-Scorpio.html"),("libra","libra","The-13th-Sign-Libra.html"),
   ("capricorn","capricorn","The-13th-Sign-Capricorn.html"),("rivalry","rivalry","The-13th-Sign-Rivalry.html"),("aries","aries","The-13th-Sign-Aries.html"),("leo","leo","The-13th-Sign-Leo.html")]
J=[job(p,f"routes/{d}/{h}",f"routes/{d}/pilot.js") for p,d,h in P]
json.dump(J,open('docs/polish/tools/r-drive/pilots'+('-manual' if manual else '')+'.json','w'))
print(len(J),'jobs')
