// opening/lodgegate/yardguard.js: a member of staff with a torch, walking a round in the opening's yard (the quad, the arch, the student car park).
// fun-escape, 24 Dec 2026. Shared: Friday 10:50 PM (lodgegate/escape.js) uses it; any other step in the yard can (the 3:30 AM sneak back in).
//
// The rule the player is told: keep out of the torch. What blocks the beam, blocks his sight: the quad's hedges (0.82 m), the car park's hedges
// (1.15 m), the parked cars, the buildings. The pool of light on the ground (lodgegate/patch.py: a real spotlight in the yard's shader, shadowed by
// the same boxes) is exactly where he can see. Being in it fills his meter in about half a second; ducking out of it lets it drain.
// Caught: a line or two (Esc skips them), Eli walks back the way he came a few metres, the man goes back to his round. No game over, no fade.
//
//   const g=YardGuard.start(Y,{guards:[{who:'briggs',id:'briggs',look:'briggs',x,y,h,route:[...]}],barks:{...},caught:n=>lines,onCaught,onDone});
//   every frame: g.step(dt)        (returns false when it is not running)
//   g.stop()                       (the guard stays where he is, torch off, HUD gone)
//   g.sim                          the Stealth simulation (../../stealth/stealth.js), made with Stealth.create, so it never touches Stealth.sim
//   YardGuard.sight(Y)             the sight boxes alone [x0,y0,x1,y1,height?], if a page wants its own simulation
//   YardGuard.torch(Y,pos,dir,on)  drive the shader's torch directly: pos [x,y,z], dir unit [x,y,z], on 0..1
// In node (tests) the geometry and the simulation work without a page: YardGuard.world(areas,boxes,cars).
(function(root){
'use strict';
const {sin,cos,atan2,hypot,min,max,abs,PI,sqrt}=Math;
const S13=()=>root.Sign13;
const wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
// ---------- what blocks the beam (courtyard/scene.js's own numbers)
const QH=.82,PH=1.15,CX=15;
function hedges(){const o=[];
 for(const sx of [-1,1])for(const sy of [-1,1])for(const [a,b,c,d] of [[6.9,2.75,11.8,3.4],[14.2,2.75,17.4,3.4],[2.75,6.9,3.4,10.6],[2.75,13,3.4,15.4]])
  o.push([min(sx*a,sx*c),min(sy*b,sy*d),max(sx*a,sx*c),max(sy*b,sy*d),QH]);
 o.push([-(CX-.16),-41,-(CX-.85),-31.2,PH],[-(CX-.16),-55.6,-(CX-.85),-43.2,PH],[CX-.85,-41,CX-.16,-31.2,PH],[CX-.85,-49.6,CX-.16,-43.2,PH]);
 return o}
const CARH={porsche:1.3,sedan:1.45,suv:1.75,v10:1.25,coupe:1.3,tourer:1.4,aria:1.3};
function cars(list){const o=[];for(const k of list||[]){const H=CARH[k.mesh];if(!H||k.hidden||k.gone)continue;const along=abs(sin(k.h))>.7,hl=2.2,hw=.95;o.push(along?[k.x-hl,k.y-hw,k.x+hl,k.y+hw,H]:[k.x-hw,k.y-hl,k.x+hw,k.y+hl,H])}return o}
// the south range either side of the arch, solid to the roof: without it the beam would light the car park through the building
const SOUTH=[[-22.2,-28.7,-1.78,-19.3,14],[1.78,-28.7,22.2,-19.3,14]];
const near=(b,x,y,pad)=>x>b[0]-pad&&x<b[2]+pad&&y>b[1]-pad&&y<b[3]+pad;
// everything else in BOXES that is big enough to matter (yews, trees, piers, the armillary) stands floor to roof; lamp posts and the like are left out
function sightBoxes(boxes,carList){const H=hedges(),C=cars(carList),out=H.concat(C);
 for(const b of boxes||[]){const x0=b[0]+.22,y0=b[1]+.22,x1=b[2]-.22,y1=b[3]-.22,cx=(x0+x1)/2,cy=(y0+y1)/2;if(x1-x0<.5||y1-y0<.5)continue;
  if(H.some(h=>near(h,cx,cy,.45))||C.some(c=>near(c,cx,cy,.6)))continue;
  const a=(x1-x0)*(y1-y0);out.push(a<1.2&&(x1-x0)/(y1-y0)>2.4||a<1.2&&(y1-y0)/(x1-x0)>2.4?[x0,y0,x1,y1,.5]:[x0,y0,x1,y1])}   // benches are low
 return out}
// the boxes the shader shadows the torch with: hedges, cars, the south range (at most 28)
function shaderBoxes(carList){return hedges().concat(cars(carList),SOUTH).slice(0,28)}
function world(areas,boxes,carList){return {areas,boxes,sightBoxes:sightBoxes(boxes,carList)}}
const sight=Y=>sightBoxes(Y.BOXES,Y.CARS);
// ---------- the torch in the shader (patch.py reads ENV.torch, ENV.torchD, ENV.torchB, ENV.torchZ)
function torch(Y,pos,dir,on){const E=Y.ENV;if(!E)return;if(!E.torchB){const B=shaderBoxes(Y.CARS),tb=new Float32Array(28*4),tz=new Float32Array(28);B.forEach((b,i)=>{tb.set(b.slice(0,4),i*4);tz[i]=b[4]??20});E.torchB=tb;E.torchZ=tz}
 E.torch=E.torch||new Float32Array(4);E.torchD=E.torchD||new Float32Array(3);E.torch[0]=pos[0];E.torch[1]=pos[1];E.torch[2]=pos[2];E.torch[3]=on*TORCH_I;E.torchD.set(dir)}
const TORCH_I=14;
// where a guard's torch is and where it points: held at the chest in the left hand (as sneak.js holds it), tipped down so the pool lands about 7 m ahead
const pose=(g,at)=>{const h=g.h,p=[g.x+sin(h)*.32-cos(h)*.16,g.y+cos(h)*.32+sin(h)*.16,1.22];let d;
 if(at){const v=[at[0]-p[0],at[1]-p[1],at[2]-p[2]],l=hypot(...v)||1;d=v.map(x=>x/l)}else{const k=-.17,l=sqrt(1+k*k);d=[sin(h)/l,cos(h)/l,k/l]}return {p,d}};

// ---------- the HUD: how much he has seen, his words, a tip
let hud=null;
function makeHud(){if(hud||typeof document==='undefined')return hud;const el=document.createElement('div');el.id='yardguard';
 el.innerHTML=`<style>#yardguard{position:fixed;inset:0;pointer-events:none;z-index:6;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;text-shadow:0 1px 3px #000}
#yardguard .m{position:absolute;left:50%;top:9%;transform:translateX(-50%);text-align:center;opacity:0;transition:opacity .25s;font-size:clamp(10px,1vw,14px);letter-spacing:.2em;text-transform:uppercase}
#yardguard .m i{display:block;width:11em;height:.42em;margin:.45em auto 0;border:1px solid rgba(201,162,74,.7);border-radius:.3em;background:rgba(8,12,26,.6);overflow:hidden}
#yardguard .m i u{display:block;height:100%;width:0;background:#c9a24a}
#yardguard .m.hot i u{background:#e0603c}
#yardguard .s{position:absolute;left:50%;bottom:21%;transform:translateX(-50%);max-width:62%;padding:.65em 1.3em .75em;background:rgba(8,12,26,.82);border:1px solid rgba(201,162,74,.6);border-radius:.4em;text-align:center;opacity:0;transition:opacity .2s;font-size:clamp(12px,1.35vw,20px);line-height:1.35}
#yardguard .s b{display:block;font-size:.66em;letter-spacing:.2em;color:#c9a24a;font-weight:normal;margin-bottom:.2em}
#yardguard .t{position:absolute;left:22%;right:22%;bottom:12.5%;line-height:1.5;text-align:center;font-size:clamp(11px,1.15vw,16px);letter-spacing:.16em;text-transform:uppercase;opacity:0;transition:opacity .4s}
html.s13-still #yardguard .t{opacity:0!important}</style><div class="m"><span></span><i><u></u></i></div><div class="s"></div><div class="t"></div>`;
 document.body.appendChild(el);const [m,s,t]=el.querySelectorAll(':scope>div');hud={el,m,s,t,name:m.querySelector('span'),bar:m.querySelector('u'),q:[],bt:0,tipT:0};let last=performance.now();const tick=n=>{words(min(.1,(n-last)/1000));last=n;requestAnimationFrame(tick)};requestAnimationFrame(tick);return hud}
function say(who,text,ms){const H=makeHud();if(!H)return;H.q.push([who,text,ms||1000+text.length*55])}
function hush(){if(!hud)return;hud.q.length=0;hud.bt=0;hud.s.style.opacity=0}
function tip(text,secs=6){const H=makeHud();if(!H)return;H.t.textContent=text;H.tipT=secs;H.t.style.opacity=text?1:0}
function words(dt){const H=hud;if(!H)return;
 if(H.tipT>0){H.tipT-=dt;if(H.tipT<=0)H.t.style.opacity=0}
 if(H.bt>0){H.bt-=dt*1000;if(H.bt<=0)H.s.style.opacity=0}else if(H.q.length&&H.bt>-180)H.bt-=dt*1000;else if(H.q.length){const [w,x,ms]=H.q.shift();H.s.innerHTML='<b></b><span></span>';H.s.firstChild.textContent=w;H.s.lastChild.textContent=x;H.s.style.opacity=1;H.bt=ms}}
function stepHud(dt,val,name){const H=hud;if(!H)return;
 const show=val>.02;H.m.style.opacity=show?1:0;if(show){H.name.textContent=name;H.bar.style.width=(min(1,val)*100).toFixed(0)+'%';H.m.classList.toggle('hot',val>.55)}}
const sayBusy=()=>!!(hud&&(hud.bt>0||hud.q.length));

// ---------- one round
function start(Y,o){
 const St=root.Stealth;if(!St)throw Error('yardguard: stealth.js is not loaded');makeHud();
 const defs=o.guards.map(g=>({hearing:1,range:10,half:22*PI/180,torch:null,eye:1.2,closeRange:1.25,touchRange:.6,tNear:.22,tFar:1,drain:.55,drainDelay:.35,noticeAt:.3,investigateAt:.62,walkSpeed:1.55,investigateSpeed:1.7,lookTime:2.2,react:.6,...g,barks:o.barks||g.barks}));
 const sim=St.create({...world(Y.AREAS,Y.BOXES,Y.CARS),ambient:1,guards:defs,options:{lightMin:1,shoutRadius:0,seed:o.seed||13},player:{standHeight:.8,crouchHeight:.6,runNoise:3.6,walkNoise:1.3,...o.player},
  onBark(g,text){if(!ctl.caught&&!(S13()&&S13().busy))say(g.name.toUpperCase(),text,1300+text.length*45)}});
 // the men themselves, in the yard's cast (their own skeletons and clips), torch in hand
 const chars={},lights={};
 for(const d of defs){let look=null;try{look=Y.castLook&&Y.castLook(d.look||d.who)}catch(x){}
  const c=Object.assign(Y.makeChar(d.x,d.y,d.h||0,{...(look||{}),as:d.look||d.who}),{clip:'idle',who:(d.name||d.who).toUpperCase()});Y.chars.push(c);sim.bind(d.id,c);chars[d.id]=c;
  if(d.torch!==false&&root.Hold&&root.THINGS&&root.THINGS.flashlight){try{lights[d.id]=Hold.thing('flashlight',Hold.carDrawer(Y)).hold(c,{grip:'chest',side:'L',yaw:PI,pitch:-.4})}catch(x){}}}
 const lit=defs.find(d=>d.torch!==false)||defs[0];
 const trail=[];let tT=0,grace=o.grace??1.5,shown=0,catches=0;
 const ctl={sim,chars,lights,caught:null,running:true,get catches(){return catches},
  // a point he must not be sent back past (a door he came through, say)
  floor:o.floor||null,
  step(dt){if(!this.running)return false;const p=Y.player,S=S13(),busy=S&&S.busy&&!this.caught;
   if(root.Hold)Hold.step(dt);
   if(!busy&&!this.caught){const out=sim.update(dt,p);if(grace>0){grace-=dt;for(const g of sim.guards){g.s=0;if(g.state!=='patrol'&&g.state!=='return')g.goReturn()}}
    // breadcrumbs while nobody is looking: the way back
    tT-=dt;if(tT<=0){tT=.2;const L=trail[trail.length-1];if(!L||hypot(p.x-L[0],p.y-L[1])>.45){if(sim.guards.every(g=>g.s<.08))trail.push([p.x,p.y]);if(trail.length>400)trail.shift()}}
    for(const g of sim.guards)if(g.s>=.97||g.state==='chase'){this.catch(g);break}
    stepHud(dt,out.detect.value,(sim.guard(out.detect.guard)||{}).name||'')}
   else{stepHud(dt,this.caught?1:0,this.caught?this.caught.name:'');const c=this.caught;if(c){const w=atan2(p.x-c.x,p.y-c.y);c.h+=wrap(w-c.h)*min(1,dt*7);c.v=0;if(c.char){c.char.h=c.h;c.char.v=0}}}
   // the torch: on whoever carries it, and on Eli while he is being told off
   const g=sim.guard(lit.id);if(g){const c=this.caught===g&&this.face?[p.x,p.y,.95]:null,{p:q,d}=pose(g,c);torch(Y,q,d,1)}
   if(this.walk)this.walking(dt);
   return true},
  catch(g){if(this.caught)return;this.caught=g;catches++;const p=Y.player;hush();
   Y.sim={f:0,r:0,run:false};p.vx=p.vy=0;
   for(const q of sim.guards){q.v=0;if(q.char)q.char.v=0}
   // he turns to Eli, the torch on him
   this.face=1;
   const lines=(o.caught&&o.caught(catches,g))||[[g.name.toUpperCase(),'Back the way you came.']];if(o.onCaught)o.onCaught(g,catches);
   const S=S13(),C=S&&S.cutscene;let cs=null,done=false;
   const finish=()=>{if(done)return;done=true;hush();if(cs&&!cs.ended)cs.end();this.back()};
   if(C&&C.begin)cs=C.begin({label:'yard-caught',skip:()=>finish()});
   let t=350;for(const [w,x] of lines){const ms=950+x.length*48;setTimeout(()=>{if(!done)say(w,x,ms)},t);t+=ms+200}setTimeout(finish,t)},
  // walk him back along his own trail until he is a few metres back and well clear of the man
  back(){const p=Y.player,g=this.caught,path=[];let d=0,x=p.x,y=p.y;
   while(trail.length){const q=trail.pop();d+=hypot(q[0]-x,q[1]-y);x=q[0];y=q[1];path.push(q);if(this.floor&&this.floor(q[0],q[1]))break;
    if(d>=(o.back||4.5)&&hypot(q[0]-g.x,q[1]-g.y)>6.5&&(!o.safe||o.safe(q[0],q[1],g)))break}   // then he turns back to his round (goReturn) and has 2.2 s of not looking; o.safe: and somewhere his round never lights (qa-fix)
   trail.push(...(path.length?[path[path.length-1]]:[]));this.walk={path,t:0,max:max(8,d/3+2)}},
  inBeam(g,x,y){const dx=x-g.x,dy=y-g.y,d=hypot(dx,dy);if(d>g.range+1)return false;if(abs(wrap(atan2(dx,dy)-g.h))>g.half+.15)return false;return sim.world.los(g.x,g.y,g.eye,x,y,.8)},
  walking(dt){const W=this.walk,p=Y.player;W.t+=dt;const q=W.path[0];
   if(!q||W.t>(W.max||8)){this.walk=null;this.release();return}
   if(hypot(q[0]-p.x,q[1]-p.y)<(W.path.length>1?.5:.25))W.path.shift();else Y.sim={f:1,r:0,run:true,to:q}},
  release(){Y.sim=null;const g=this.caught;this.caught=null;this.face=0;grace=o.regrace??2.2;for(const q of sim.guards){q.s=0;q.goReturn()}if(o.onBack)o.onBack(g)},
  stop(keepLight){this.running=false;this.walk=null;if(this.caught){this.caught=null;Y.sim=null}if(!keepLight)hush();if(hud){hud.m.style.opacity=0;hud.t.style.opacity=0}if(!keepLight&&Y.ENV&&Y.ENV.torch)Y.ENV.torch[3]=0;for(const g of sim.guards){g.v=0;if(g.char)g.char.v=0}}};
 {const g=sim.guard(lit.id);if(g){const {p:q,d}=pose(g);torch(Y,q,d,1)}}
 return ctl}
const YardGuard={start,sight,world,hedges,shaderBoxes,torch,pose,say,hush,tip,sayBusy};
root.YardGuard=YardGuard;if(typeof module!=='undefined'&&module.exports)module.exports=YardGuard;
})(typeof window!=='undefined'?window:globalThis);
