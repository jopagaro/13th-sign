# r-drive: HUD shots on a few race pages in manual. Run from the repo root, then
#   SHOTS=docs/polish/shots/r-drive bash docs/polish/tools/slot.sh node docs/polish/tools/sunday-fix/shoot.mjs docs/polish/tools/r-drive/hud.json
# The page's own loop races; the road's pilot steers and the shift bot works the gears through the player's keys (action), so what is shot is live.
import json
bot=open('docs/polish/tools/r-drive/shiftbot.js').read()
def job(name,url,pilot,waits):
    P=open(pilot).read()
    go="(()=>{"+P+"\n;"+bot+";if(typeof phase!=='undefined')phase='play';clock=Math.max(clock,21.02);paused=false;window.__iv=setInterval(()=>{if(!r.end)action=MBOT(r,pilot(r,1.12))},8);return [RT.id,clock,r.s]})()"
    A=[["sleep",3000],["eval",go]]
    for i,w in enumerate(waits):
        A+=[["sleep",w],["eval","[r.s|0,r.v.toFixed(1),r.gear,r.rpm|0,r.sq,r.perfect||0]"],["shot",f"{i:02d}"]]
    A+=[["eval","(()=>{r.heat=.9;return 1})()"],["sleep",250],["shot","hot"],["eval","(()=>{r.heat=1;r.hot=1;return 1})()"],["sleep",600],["shot","overheat"]]
    return {"name":name,"url":url,"settle":5000,"actions":A}
J=[job("keepup","routes/keep-up/The-13th-Sign-Keep-Up.html","routes/keep-up/pilot.js",[2500,1800,3000]),
   job("scorpio","routes/scorpio/The-13th-Sign-Scorpio.html","routes/scorpio/pilot.js",[2500,1800,3000]),
   job("aries","routes/aries/The-13th-Sign-Aries.html","routes/aries/pilot.js",[2500,1800,3000])]
json.dump(J,open('docs/polish/tools/r-drive/hud.json','w'));print(len(J))
