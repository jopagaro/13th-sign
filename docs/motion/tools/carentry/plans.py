# motion-entry: writes the browser plans for the get-in / get-out films (p-*.json here). Cameras are fixed by wrapping the page's camera
import json,os
H=os.path.dirname(os.path.abspath(__file__))
FIX="(()=>{if(window.__fixed)return 'fixed';window.__fixed=1;const g=typeof cam0!=='undefined'&&typeof cam0==='function';const k=g?cam0:camera;const f=(p,l,fv,...r)=>{const C=window.__cam;if(!C)return k(p,l,fv,...r);const P=typeof C.P==='function'?C.P():at(...C.P),L=typeof C.L==='function'?C.L():at(...C.L);return k(P,L,C.f,0,.05)};if(g)cam0=f;else camera=f;return g?'cam0':'camera'})()"
def cam(view):
    # around the Porsche's driver's door, in the car's own metres (lx out to the left is the driver's side, ly ahead)
    P={'side':(-4.6,-.4,1.4),'q3':(-3.0,-2.9,1.6),'front':(-2.0,4.2,1.4)}[view]   # closer than the first 'before' run
    return "(()=>{const c=carOf(),p=carPt(c,%s,%s),l=carPt(c,-1.0,-.1);window.__cam={P:[p[0],p[1],%s],L:[l[0],l[1],.85],f:%d};return 1})()"%(P[0],P[1],P[2],44 if view!='front' else 46)
VI_IN="(()=>{const e=W.eli,c=carOf(),[s,x]=carPt(c,-1.25,-1.6);W.ph='walk';W.busy=false;W.talking=false;W.beat='tocar';W.dance=null;Object.assign(e,{s,x,a:c.a,hide:0,sitting:0,once:null,go:null,aim:null,lift:0,w:{stand:1},want:'stand',ghost:1});W.vera.hide=1;beat('getin');return [e.s,e.x,c.s,c.x,c.a]})()"
PROBE_VI="[+W.t.toFixed(2),+RDOOR.L.toFixed(3),+W.eli.s.toFixed(3),+W.eli.x.toFixed(3),+W.eli.a.toFixed(3),+(W.eli.lift||0).toFixed(3),JSON.stringify(W.eli.w),W.eli.hide?1:0,!!W.eli.ride]"
def plan(name,url,steps,frames,every,probe,view):
    return {'name':name,'url':url,'wait':6000,'setup':FIX+';'+cam(view),'steps':steps,'frames':frames,'every':every,'tel':False,'probe':probe,'probeEvery':1}
P={'vi':[plan('vi-in-'+v,'routes/virgo/The-13th-Sign-Virgo.html#alone&m=saturday&s=virgo-dance',[{'at':300,'js':VI_IN}],int(os.environ.get('FR','40')),int(os.environ.get('EV','120')),PROBE_VI,v) for v in os.environ.get('VIEWS','side,q3').split(',')]}
# the get-out at the Academy gates: the scene runs it on its own ~1.5 s after it starts
PROBE_VG=PROBE_VI
if os.environ.get('GATES'):P={'vi':[dict(plan('vg-out-'+v,'routes/virgo/The-13th-Sign-Virgo.html#alone&m=saturday&s=virgo-gates',[],int(os.environ.get('FR','60')),int(os.environ.get('EV','120')),PROBE_VG,v),wait=0) for v in os.environ.get('VIEWS','side,q3').split(',')]}
for k,v in P.items():json.dump(v,open(os.path.join(H,'p-%s.json'%k),'w'),indent=1)
print(list(P))
# Elysium and the Observatory: the page's own camera (its cine shot for leave()); probe: clock, his door, him, the rides' phases
PROBE_SUN="[+clock.toFixed(2),+CARS.by.eli.door.toFixed(3),+player.x.toFixed(3),+player.y.toFixed(3),+player.h.toFixed(3),player.sitZ==null?null:+player.sitZ.toFixed(3),player.sitting?1:0,RIDES.map(r=>(r.n===player?'P':'N')+r.ph+(r.t!=null?':'+r.t.toFixed(2):'')).join(' ')]"
IN_SUN="(()=>{const e=CARS.by.eli,q=CARS.pt(e,-1.35,.7);place_(q[0],q[1],e.h+3.1);cine=false;LEFT=true;leave();return [q,e.h]})()"
NPC_IN="(()=>{const c=CARS.by.marina,q=CARS.pt(c,-2.6,-1.6);Object.assign(M_,{x:q[0],y:q[1],z:floorZ(q[0],q[1]),h:c.h,off:0,route:null,clip:'idle'});const k=CARS.pt(c,-1.2,-.5);T.begin({eye:[k[0]+3.2,k[1]-2.6,1.6],at:[k[0],k[1],.9],fov:.85});T.look({eye:[k[0]-3.0,k[1]+.2,1.5],at:[k[0],k[1],.9],fov:.85},.01);cine=true;ride(M_,c,false,()=>{});return q})()"
def sun(name,url,steps,frames=70,every=120,wait=6000):
    return {'name':name,'url':url,'wait':wait,'steps':steps,'frames':frames,'every':every,'tel':False,'probe':PROBE_SUN,'probeEvery':1}
SUN={'ely':[sun('ely-out','elysium/The-13th-Sign-Elysium.html#alone&m=sunday&s=elysium',[],60,120,0),
            sun('ely-in','elysium/The-13th-Sign-Elysium.html#alone&m=sunday&s=elysium-cake',[{'at':300,'js':IN_SUN}])],
     'obs':[sun('obs-out','observatory/The-13th-Sign-Observatory.html#alone&m=sunday&s=observatory',[],70,120,0),
            sun('obs-in','observatory/The-13th-Sign-Observatory.html#alone&m=sunday&s=essay',[{'at':300,'js':"(()=>{M_.off=1;return 1})()"},{'at':400,'js':IN_SUN}]),
            sun('obs-npc-in','observatory/The-13th-Sign-Observatory.html#alone&m=sunday&s=essay',[{'at':300,'js':NPC_IN}])]}
for k,v in SUN.items():json.dump(v,open(os.path.join(H,'p-%s.json'%k),'w'),indent=1)
