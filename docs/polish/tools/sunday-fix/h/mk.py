# make a jobs file: python3 mk.py out.json name url settle [ (shotname, eyeExpr, atExpr, fov, S) ... ] via a python list in argv[5]
import json,sys
HOOK="if(!window.__hook){window.__hook=1;const W_=o=>function(a,l,f,b,nn){const k=window.__cam;return k?o(k[0],k[1],k[2],0,.3):o(a,l,f,b,nn)};if(typeof cam0==='function')cam0=W_(cam0);else camera=W_(camera);if(typeof drawEnvironment==='function'){const d0=drawEnvironment;drawEnvironment=function(s,...q){return d0(window.__S??s,...q)}}}"
def job(name,url,views,settle=5000,pre=None):
    acts=[["sleep",4000]]+(pre or [])+[["hidehud"]]
    for (sn,eye,at,fov,S) in views:
        acts.append(["eval","(()=>{"+HOOK+(f"window.__S={S};" if S is not None else "")+f"window.__cam=[{eye},{at},{fov}];return 1}})()"])
        acts.append(["sleep",2200]); acts.append(["shot",sn])
    return {"name":name,"url":url,"settle":settle,"actions":acts}
