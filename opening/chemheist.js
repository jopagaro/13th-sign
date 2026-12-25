// ---------- Chemistry, the heist in Room 10 (chem-heist, 25 Dec 2026; the rules and the room are ../systems/minigames/chemistry.js) ----------
// Play13's class-chemistry (weekend.js) calls ChemHeist.play(ctx) from Room 10's door at 3:45 (or the make-up work at 5:15). He walks in to his
// place at the back bench, Theo tells him the plan (play-chem-start; Esc skips the walk and the talk), and the lesson runs: Mr. Thackeray on his
// round (StealthKit, ../stealth/kit.js: the eye, the floor light, crouch on C, the hides, a catch's lines and back to his place), the key on the
// hook by the desk, the prep room (lab-room's doors: ROOM10.open), the bottle, back to his place before the bell or out of the door. E (pad A)
// at the things: a nod to Theo for the fizz, a beaker to knock over, the key, the door, the bottle, Theo's box, Monday's answers on the desk.
// The objective and its mark come through Play13.objective, as Friday's others do (afternoon.js shows them). Nothing here moves a step or a door
// of anyone else's; people are added to the wing's own list (people.py exports makeChar/castLook/chars for the wing) and taken away again.
{const CH=window.ChemHeist;
 if(CH){
 const PL=()=>window.Play13,MX=()=>window.Mischief13,Wg=()=>at('wing'),DEG=PI/180;
 const word=(k,d)=>{const v=k.split('.').reduce((o,x)=>o&&o[x],CH.words());return v==null?d:v};
 const lines=id=>(CH.talk(id)||[]).filter(l=>l&&l.who&&l.text);
 const pick=l=>l&&l.length?l[Math.floor(Math.random()*l.length)]:null;
 const dist=(p,x,y)=>Math.hypot(p.x-x,p.y-y);
 const sound=k=>{const s=window.Sound13;try{if(s&&s.ui)s.ui(k||'tick')}catch(e){}};
 let H=null,L=null;                 // H: the heist on now; L: what is left in the room after it (people walking out)
 // ---------- the people
 function look(W,n){let l=null;try{l=W.castLook(n)}catch(e){l=null}return l&&(l.model||l.outfit)?{...l,gone:0}:null}
 // Mr. Thackeray: "brown lab coat over a tie; eyebrows that have grown back twice". The cast has no look of his own yet: Mr. Hargreaves's
 // clothes, the coat browned, another grown-up's face and hair (a look called 'thackeray' wins when the cast has one)
 function thackLook(W){const own=look(W,'thackeray');if(own)return own;const base=look(W,'hargreaves')||look(W,'pembroke');if(!base)return null;
  const S=W.CROWD&&W.CROWD.s&&W.CROWD.s.info&&W.CROWD.s.info.looks||{},fa=S.briggs||S.benedict,ha=S.benedict||S.briggs;
  return {...base,as:'thackeray',face:fa?fa.face:base.face,hairdo:ha?ha.hairdo:base.hairdo,sweater:[.78,.6,.44],trousers:[.55,.52,.5],gone:0}}
 function person(W,R,lk,x,y,h,who,clip){const l=lk==='thackeray'?thackLook(W):look(W,lk);if(!l||!W.makeChar)return null;
  const c=Object.assign(W.makeChar(x,y,h,l),{z:R.z,home:h,clip:clip||'idle',still:1,who,chem:1,v:0,vx:0,vy:0});W.chars.push(c);return c}
 function despawn(W,c){if(!c)return;c.gone=1;const i=W.chars.indexOf(c);if(i>=0)W.chars.splice(i,1)}
 // ---------- the screen: the E prompt with its hold bar, the lesson clock, Theo's fizz
 let ui=null;
 function mountUi(){if(ui)return ui;const el=document.createElement('div');el.id='chem13';
  el.innerHTML='<style>#chem13{position:absolute;inset:0;pointer-events:none;z-index:37;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;text-shadow:0 1px 3px #000}'+
   '#chem13 .pr{position:absolute;left:0;right:0;bottom:18.5%;text-align:center;font-size:clamp(11px,1.2vw,17px);letter-spacing:.16em;text-transform:uppercase;opacity:0;transition:opacity .15s}'+
   '#chem13 .pr b{display:inline-block;min-width:1.5em;line-height:1.5em;border:1px solid #c9a24a;border-radius:5px;background:rgba(8,10,18,.75);color:#c9a24a;margin-right:.7em;letter-spacing:0;font-weight:normal}'+
   '#chem13 .bar{display:block;width:9em;height:3px;margin:.5em auto 0;background:rgba(0,0,0,.45)}#chem13 .bar i{display:block;height:100%;width:0;background:#c9a24a}'+
   '#chem13 .ck{position:absolute;right:3.5%;top:22%;text-align:right;font-size:clamp(10px,1vw,15px);letter-spacing:.18em;text-transform:uppercase;opacity:0;transition:opacity .3s}'+
   '#chem13 .ck b{display:block;color:#c9a24a;font-weight:normal;font-size:1.5em;letter-spacing:.08em}#chem13 .ck.late b{color:#ff8a66}'+
   '#chem13 canvas{position:absolute;left:0;top:0;width:100%;height:100%}.s13-still #chem13 .pr,.s13-still #chem13 .ck{opacity:0!important}</style>'+
   '<canvas></canvas><div class="pr"><span></span><span class="bar"><i></i></span></div><div class="ck"><b></b><span></span></div>';
  stage.append(el);ui={el,pr:el.querySelector('.pr'),txt:el.querySelector('.pr span'),bar:el.querySelector('.bar'),fill:el.querySelector('.bar i'),ck:el.querySelector('.ck'),cv:el.querySelector('canvas')};ui.g=ui.cv.getContext('2d');return ui}
 function showPrompt(t,hold,k){const u=mountUi();if(!t){u.pr.style.opacity=0;return}const key=$S.input&&$S.input.device==='pad'?'A':'E',h='<b>'+key+'</b>'+t+(hold?' \u00b7 hold':'');
  if(u.txt.dataset.h!==h){u.txt.dataset.h=h;u.txt.innerHTML=h}u.bar.style.display=hold?'block':'none';u.fill.style.width=((k||0)*100).toFixed(1)+'%';u.pr.style.opacity=$S.busy?0:1}
 function showClock(m,left){const u=mountUi();if(m==null){u.ck.style.opacity=0;return}u.ck.firstChild.textContent=CH.label(m);u.ck.lastChild.textContent=H&&H.makeup?'Make-up work \u00b7 to 6:00':'The bell \u00b7 4:30';u.ck.classList.toggle('late',left<40);u.ck.style.opacity=$S.busy?0:1}
 // the camera, for drawing over the scene (as stealth/kit.js does it)
 function camM(){const c=eyeOf(active),e=c.eye,f=[c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2]],l=Math.hypot(...f),F=f.map(v=>v/l),rl=Math.hypot(F[0],F[1])||1e-6,r=[F[1]/rl,-F[0]/rl,0],u=[r[1]*F[2],-r[0]*F[2],r[0]*F[1]-r[1]*F[0]];return {e,F,r,u,T:1/Math.tan((c.fov||.9)/2),asp:cv.width/cv.height}}
 function toScreen(C,q,Wd,Ht){const d=[q[0]-C.e[0],q[1]-C.e[1],q[2]-C.e[2]],x=C.r[0]*d[0]+C.r[1]*d[1],y=C.u[0]*d[0]+C.u[1]*d[1]+C.u[2]*d[2],z=C.F[0]*d[0]+C.F[1]*d[1]+C.F[2]*d[2];if(z<.2)return null;return [(.5+.5*x*C.T/C.asp/z)*Wd,(.5-.5*y*C.T/z)*Ht,z]}
 // Theo's fizz: a cartoon foam out of his beaker, up and over the bench (bubbles drawn over the picture; no chemistry)
 function drawFoam(dt){const u=mountUi(),g=u.g,Wd=Math.max(2,cv.clientWidth*.5|0),Ht=Math.max(2,cv.clientHeight*.5|0);if(u.cv.width!==Wd||u.cv.height!==Ht){u.cv.width=Wd;u.cv.height=Ht}g.clearRect(0,0,Wd,Ht);
  const F=H&&H.foam;if(!F||active.name!=='wing')return;F.t+=dt;if(F.t>F.life){H.foam=null;return}
  const C=camM(),k=Math.min(1,F.t/1.2)*(F.t>F.life-2?(F.life-F.t)/2:1);
  if(F.t<F.life-1.5)for(let i=0;i<4;i++)F.b.push({x:F.at[0]+(Math.random()-.5)*.1,y:F.at[1]+(Math.random()-.5)*.1,z:F.at[2],vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,vz:.25+Math.random()*.35,r:.025+Math.random()*.035,t:0,c:Math.random()<.5?'#e8f7c9':Math.random()<.5?'#bfe8a1':'#f6f3e6'});
  for(const b of F.b){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=.35*dt;if(b.z<F.at[2]-.02){b.z=F.at[2]-.02;b.vz=0;b.vx*=.96;b.vy*=.96}}
  F.b=F.b.filter(b=>b.t<3.2).slice(-260);
  for(const b of F.b){const s=toScreen(C,[b.x,b.y,b.z],Wd,Ht);if(!s)continue;const r=Math.max(1.2,b.r*C.T/s[2]*Ht*.5);g.globalAlpha=.85*k*Math.min(1,(3.2-b.t)/.8);g.fillStyle=b.c;g.beginPath();g.arc(s[0],s[1],r,0,2*PI);g.fill();g.globalAlpha=.5*k;g.strokeStyle='#ffffff';g.lineWidth=1;g.stroke()}g.globalAlpha=1}
 // ---------- E (pad A): pressed and held, while a prompt is up
 const keyE={down:false,edge:false};let padA=false;
 addEventListener('keydown',e=>{if(!H||H.phase!=='heist'||!H.prompt||e.code!=='KeyE'&&e.code!=='Enter'||$S.busy)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){keyE.edge=true}keyE.down=true},true);
 addEventListener('keyup',e=>{if(e.code==='KeyE'||e.code==='Enter')keyE.down=false},true);
 addEventListener('blur',()=>{keyE.down=false});
 function padRead(){try{const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(q=>q&&q.connected),a=!!(g&&g.buttons[0]&&g.buttons[0].pressed);if(a&&!padA)keyE.edge=true;if(g)keyE.pad=a;padA=a}catch(e){}}
 // ---------- the objective and its mark (afternoon.js asks Play13.objective first, every frame)
 function hookObjective(){const P=PL();if(!P||P.objective._chem)return;const o0=P.objective;P.objective=Object.assign(sc=>{if(H&&H.obj&&sc==='wing')return H.obj;return o0(sc)},{_chem:1})}
 function aim(){const R=H.R,st=H.st,z=R.z,stg=CH.stage(st),O=word('objective',{});
  if(stg==='key')return [O.key||'The prep-room key',[R.key.at[0],R.key.at[1],R.key.at[2]+.35],'Key'];
  if(stg==='door'){const p=Wg().player,ds=R.doors.filter(d=>d.locked);let b=ds[0],bd=1e9;for(const d of ds){const q=dist(p,d.x,d.y);if(q<bd){bd=q;b=d}}return [O.door||'The prep room',b?[b.x,b.y,z+2.3]:null,'Prep room']}
  if(stg==='bottle')return [O.bottle||'The nitrous',R.n2o?[R.n2o.at[0],R.n2o.at[1],R.n2o.at[2]+.45]:null,'N\u2082O'];
  const s=CH.seat(R,'eli');return [O.back||'Back to your place',s?[s.x,s.y,z+1.6]:null,'Your place']}
 // ---------- one go
 CH.play=ctx=>new Promise(resolve=>{const W=Wg();if(!W||!W.player||!W.makeChar){resolve({quit:true});return}
  if(L)clearLeft(true);
  const R=CH.room(W),makeup=!!(ctx&&ctx.extra);
  H={R,ctx,makeup,resolve,phase:'walk',t:0,st:{key:0,open:{},bottle:0,donot:0,sheet:0,caught:0,t:0},ppl:{},said:{},knocked:{},fizz:null,foam:null,hold:null,prompt:null,obj:null,drone:6,ashT:0,lastWp:-1};
  hookObjective();
  // the people at their places, Mr. Thackeray at the board
  const want=makeup?CH.PEOPLE.filter(q=>CH.MAKEUP_PEOPLE.includes(q[0])):CH.PEOPLE;
  for(const [id,lk,who] of want){const s=CH.seat(R,id);if(!s)continue;const c=person(W,R,lk,s.x,s.y,s.h,who,id==='theo'||id==='hugo'?'talk':'idle');if(c){c.seat=id;H.ppl[id]=c}}
  H.th=person(W,R,'thackeray',R.board.x,R.board.y,R.board.h,'MR. THACKERAY','idle');
  // in at the door and along to his place: walked, no cut (Esc puts him there)
  const s=CH.seat(R,'eli'),d=R.door;H.walk=[[d.x,d.y-.5],[s.x-.05,Math.max(s.y+.55,d.y-1.1)],[s.x,s.y]].filter(q=>isFinite(q[0]));H.wi=0;H.wt=0;
  H.cs=$S.cutscene.begin({label:'chem-in',skip:()=>{const p=W.player;Object.assign(p,{x:s.x,y:s.y,h:s.h,vx:0,vy:0});W.stopWalking();H.walk=null;W.cam={camX:s.x,camY:s.y,camYaw:s.h,camPitch:.1}}});
 });
 async function brief(){const W=Wg(),R=H.R,s=CH.seat(R,'eli');H.phase='brief';W.stopWalking();const p=W.player;p.h=s.h;
  const id=H.makeup?'play-chem-makeup':'play-chem-start';
  if(H.ppl.theo)H.ppl.theo.home=Math.atan2(p.x-H.ppl.theo.x,p.y-H.ppl.theo.y);
  try{if(!H.cs.skipped&&lines(id).length)await $S.dialogue.play(lines(id))}catch(e){}
  if(H.ppl.theo){H.ppl.theo.home=s.h;H.ppl.theo.clip='idle'}
  H.cs.end();H.cs=null;start()}
 // ---------- the lesson: StealthKit with Mr. Thackeray as the one who sees
 function start(){const W=Wg(),R=H.R,s=CH.seat(R,'eli'),P0=W.player;H.phase='heist';H.t=0;
  // where he stands to reach each thing: on floor he can walk (a stand inside a desk or a shelf puts him on another floor)
  const walk=(x,y,prep)=>(prep?CH.inPrep(R,{x,y}):W.AREAS.some(a=>x>a[0]&&x<a[2]&&y>a[1]&&y<a[3]&&(a[4]==null||Math.abs(a[4]-R.z)<.5)))&&!W.BOXES.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&(b[4]==null||Math.abs(b[4]-R.z)<.5));
  const standOn=(q,at,prep)=>{const x0=q?q[0]:at[0],y0=q?q[1]:at[1];if(walk(x0,y0,prep))return [x0,y0];for(let r=.1;r<1.6;r+=.1)for(let k=0;k<16;k++){const x=x0+Math.sin(k/16*2*PI)*r,y=y0+Math.cos(k/16*2*PI)*r;if(walk(x,y,prep))return [x,y]}return [x0,y0]};
  for(const k of ['key','n2o','donot','sheet'])if(R[k]&&!R[k].fit){R[k].stand=standOn(R[k].stand,R[k].at,k==='n2o'||k==='donot');R[k].fit=1}
  const inAny=(r,list)=>list.some(q=>r[2]>q[0]&&r[0]<q[2]&&r[3]>q[1]&&r[1]<q[3]);
  const rooms=[R.rect,...(R.preps||[]),...(R.store?[R.store]:[])];
  // the floor for his eye and Mr. Thackeray's feet: the wing's walkable areas cut to these rooms (he never leaves by the corridor to get round a bench),
  // and the prep room's floor even while its door is shut (the door blocks the eye)
  const clip=(a,r)=>{const q=[Math.max(a[0],r[0]),Math.max(a[1],r[1]),Math.min(a[2],r[2]),Math.min(a[3],r[3])];return q[2]-q[0]>.05&&q[3]-q[1]>.05?q:null};
  // the wing's BOXES are grown by his shoulders (0.3 m); Mr. Thackeray keeps his own clearance on top, so for him they are taken back in by 0.2 (or he never fits down an aisle Eli walks)
  const boxes=(W.BOXES||[]).filter(b=>inAny(b,rooms)&&(b[4]==null||Math.abs(b[4]-R.z)<.5)).map(b=>[b[0]+.2,b[1]+.2,b[2]-.2,b[3]-.2]).filter(b=>b[2]>b[0]&&b[3]>b[1]);
  const cut=[...W.AREAS.flatMap(a=>rooms.map(r=>clip(a,r)).filter(Boolean)),...rooms.slice(1).map(r=>r.slice(0,4))];
  // a room whose benches wall the front off from the back (today's Room 10, before lab-room's): the floor round by the corridor too, or he never reaches the back
  const linked=fl=>{const w=Stealth.create({areas:fl,boxes,guards:[]}).world,a=R.front,s=CH.seat(R,'hugo')||CH.seat(R,'eli');if(!a||!s)return true;const b=w.snap(s.x,s.y+.58),P=w.path(a.x,a.y,b[0],b[1]),e=P[P.length-1];return !!e&&Math.hypot(e[0]-b[0],e[1]-b[1])<.35};
  const areas=R.areas?[...R.areas,...Object.values(R.api&&R.api.doorways||{})].map(a=>a.slice(0,4)):linked(cut)?cut:[...W.AREAS.filter(a=>inAny(a,rooms)).map(a=>a.slice(0,4)),...rooms.slice(1).map(r=>r.slice(0,4))];
  const sight=R.sight||(R.lab?rooms:[[R.rect[0],R.rect[1],R.rect[2],R.prep.rect[1]-.05],[R.rect[0],R.prep.rect[1]-.05,R.prep.rect[0]-.05,R.rect[3]],R.prep.rect]);
  const proxy=H.proxy=new Proxy(P0,{get:(t,k)=>k==='z'?(t.z||0)-R.z:t[k],set:(t,k,v)=>{if(k==='z')t.z=v+R.z;else t[k]=v;return true}});
  const page={get stage(){return stage},scene:()=>active&&active.name,player:()=>proxy,canvas:()=>cv,yard:null,solid:()=>true,boxes:()=>boxes,
   cam:()=>{const c=eyeOf(active);return {eye:[c.eye[0],c.eye[1],c.eye[2]-R.z],at:[c.at[0],c.at[1],c.at[2]-R.z],fov:c.fov||.9}}};
  const B=CH.barks,first=k=>(B(k)[0]||{}).text||'';
  const route=CH.route(R),b0=route[0];
  H.run=StealthKit.start(page,{name:'chem',scene:'wing',areas,boxes,sight,sightBoxes:CH.sightBoxes(R),hides:CH.hides(R),lights:R.lights||[{rect:R.rect,level:.92}],ambient:.9,safe:CH.safe(R),coins:0,
tip:word('tip','<b>C</b>Crouch behind the benches'),
   options:{shoutRadius:0,lightMin:.6},
   guards:[{who:'hargreaves',id:'thackeray',name:'Mr. Thackeray',char:H.th,x:b0.x,y:b0.y,h:b0.face!=null?b0.face:0,route,loop:'loop',range:8.5,half:52*DEG,walkSpeed:.85,investigateSpeed:1.1,chaseSpeed:1.6,tNear:.3,tFar:1.5,hearing:1,closeRange:1.1,
    barks:{notice:['Hm?'],heard:[first('play-chem-knock')||'Who broke something?'],seen:['Mr. Ophiuchus.'],search:['Somebody is out of their seat.'],lost:['Hm.'],dismiss:['Hm.'],caught:[''],backup:['']}}],
   checkpoints:[{id:'bench',zone:()=>true,p:[s.x,s.y,s.h,0]}],
   caught:n=>lines(CH.policy(n).talk).map(l=>[l.who,l.text]),
   onCaught:(g,n)=>{const po=CH.policy(n);H.st.caught=n;untemp();H.hold=null;for(const k in W.keys)W.keys[k]=0;
    if(H.st.bottle&&!po.out){H.st.bottle=0;H.said={};try{if(R.api&&R.api.put)R.api.put('n2o')}catch(e){}setTimeout(()=>think(word('thought.lost','')),2600)}   // seen with it: it goes back on its shelf
    if(po.demerit){const X=MX();if(X&&X.demerit)X.demerit(1,'Chemistry \u00b7 out of his place')}if(po.out)H.st.out=1},
   onBack:(g,n)=>{const p=W.player;W.cam={camX:p.x,camY:p.y,camYaw:p.h,camPitch:.1};if(H&&H.st.out)end('out')}});
  if(H.th){H.th.z=R.z}
  // his round fitted to the floor that is there: each stop moved onto the nearest floor he can stand on, a stop he cannot get to dropped
  {const w=H.run.sim.world,g=H.run.sim.guards[0],fit=wp=>{if(w.free(wp.x,wp.y))return wp;const s=w.snap(wp.x,wp.y),d=Math.hypot(s[0]-wp.x,s[1]-wp.y);return d<(wp.tag==='aisle'?.45:1.3)?Object.assign({},wp,{x:s[0],y:s[1]}):null};
   const out=[];for(const wp of route){const f=fit(wp);if(!f)continue;const prev=out[out.length-1];if(prev){const P=w.path(prev.x,prev.y,f.x,f.y),e=P[P.length-1];if(!e||Math.hypot(e[0]-f.x,e[1]-f.y)>.35)continue}out.push(f)}
   if(out.filter(w=>w.tag==='check').length>=1&&g){g.route=out;g.wp=0;g.x=out[0].x;g.y=out[0].y;g.goTo(out[0])}H.route=g?g.route:out}
  // StealthKit passes neither doors nor sight to its world: set them on it (a shut prep door blocks his eye and muffles a knock)
  {const w=H.run.sim.world;w.doors=R.doors.map(d=>({id:d.name,a:d.seg[0].slice(),b:d.seg[1].slice(),open:false}));w.sight=sight.map(r=>r.slice(0,4))}
  // the doors he has opened already (a retry at 5:15 starts shut)
  for(const d of R.doors)if(!d.locked)H.run.sim.setDoor(d.name,true)}
 // a temporary stop on his round (Theo's fizz): taken out again once he has left it, or at a catch
 function untemp(){const g=H&&H.run&&H.run.sim.guards[0];if(!g)return;const i=g.route.findIndex(w=>w.temp);if(i<0)return;g.route.splice(i,1);if(g.wp>i)g.wp--;if(g.wp>=g.route.length)g.wp=0}
 function fizz(){const g=H.run.sim.guards[0],sp=CH.fizzSpot(H.R),t=H.ppl.theo;if(!g||!sp||H.fizz)return;H.fizz={t:0};
  const Lf=lines('play-chem-fizz');let w=200;for(const l of Lf){const q=l;setTimeout(()=>{if(H&&H.run&&H.phase==='heist')H.run.say(q.who,q.text,1600+q.text.length*40)},w);w+=1700+l.text.length*45}
  if(t){const b4=H.R.benches&&H.R.benches[1]&&H.R.benches[1][4],zt=b4==null?.92:b4>H.R.z?b4-H.R.z:b4;H.foam={t:0,life:16,b:[],at:[t.x,t.y-.55,H.R.z+zt+.05]};t.clip='talk'}
  sound('tick');
  const wd=H.run.sim.world,q=wd.free(sp.x,sp.y)?[sp.x,sp.y]:wd.snap(sp.x,sp.y);
  if(g.state==='patrol'){g.route.splice(g.wp+1,0,Object.assign({},sp,{x:q[0],y:q[1]}));g.nextWp()}}
 // ---------- every frame
 let gone0=0;
 HOOKS.step.push((dt,a,p)=>{if(L)stepLeft(dt,a,p);
  if(!gone0&&!H&&a&&a.name==='wing'){gone0=1;try{const api=Wg()&&Wg().ROOM10;if(api&&api.take){if($S.flag('n2o.got'))api.take('n2o');if($S.flag('key.prep-room'))api.take('key')}}catch(e){}}   // the bottle and the key he took on Friday stay taken
  if(!H)return;const W=Wg();if(!W||a.name!=='wing'){showPrompt(null);showClock(null);return}
  const R=H.R;hookObjective();H.obj=H.phase==='heist'||H.phase==='brief'?aim():H.phase==='walk'?[word('objective.seat','Your place, at the back bench'),null,null]:H.obj;
  if(window.Interact13)Interact13.hide();
  for(const k in H.ppl){const c=H.ppl[k];if(c&&c.home!=null&&!c.walking)c.h+=((c.home-c.h+PI*3)%(2*PI)-PI)*Math.min(1,dt*4)}
  if(H.th)H.th.z=R.z;
  drawFoam(dt);
  // the wing's words at the top: where he is in Room 10, and what is next
  if(H.phase!=='end')queueMicrotask(()=>{if(!H||H.phase==='end'||active.name!=='wing')return;const s=W,fl=s.$&&s.$('floor'),gl=s.$&&s.$('goal'),pl=s.$&&s.$('place');   // after the wing director's own words this frame
   if(pl&&pl.dataset.w!=='chem'){pl.dataset.w='chem';pl.innerHTML='<b>Room 10 \u00b7 Chemistry</b><span id="floor"></span> \u00b7 Friday, period 7'}
   const fl2=s.$&&s.$('floor')||fl,f=CH.inPrep(R,p)?'Mr. Thackeray\u2019s prep room':R.store&&CH.inRect(R.store,p.x,p.y)?'The chemical store':'Main, third floor';if(fl2&&fl2.textContent!==f)fl2.textContent=f;
   const g=H.makeup?'Make-up work until 6:00':'The bell at 4:30';if(gl&&gl.textContent!==g)gl.textContent=g});
  if(H.phase==='walk'){if(!H.walk){brief();return}H.wt+=dt;const q=H.walk[H.wi];if(!q){brief();return}
   if(dist(p,q[0],q[1])<.22||H.wt>7){H.wi++;H.wt=0;if(H.wi>=H.walk.length){brief();return}W.walkTo(...H.walk[H.wi])}else W.walkTo(q[0],q[1]);return}
  if(H.phase!=='heist')return;
  padRead();
  const run=H.run,st=H.st,g=run.sim.guards[0];
  run.step(dt);
  const busy=$S.busy||run.sim.caught;
  if(!busy){H.t+=dt;st.t=H.t}
  const P=H.makeup?CH.MAKEUP:CH.PERIOD;showClock(CH.clock(H.t,H.makeup),P-H.t);
  if(H.t>=P){end('bell');return}
  // out of the door: with the bottle that is a getaway; without, he has walked out of the lesson
  if(p.y>R.rect[3]+.25&&dist(p,R.door.x,R.door.y)<2.2){end('door');return}
  // back at his place with it, nobody looking: done
  if(st.bottle&&CH.atSeat(R,p,.55)&&!busy&&run.sim.calm()){end(st.caught?'seen':'clean');return}
  // his round: lines at the board and at someone's work, the drone in between
  if(g&&!busy){if(g.waiting&&g.wp!==H.lastWp){H.lastWp=g.wp;const w=g.route[g.wp]||{};
    if(w.tag==='board'){const b=pick(CH.barks('play-chem-board'));if(b)run.say(b.who,b.text)}
    else if(w.tag==='check'){const b=CH.checkLine(w.who);if(b)run.say(b.who,b.text)}}
   if(!g.waiting)H.lastWp=-1;
   const tmp=g.route.findIndex(w=>w.temp);if(tmp>=0&&g.wp!==tmp&&H.fizz&&H.fizz.left)untemp();if(tmp>=0&&g.wp===tmp&&g.waiting)H.fizz.left=1;
   H.drone-=dt;if(H.drone<=0&&g.state==='patrol'){H.drone=11+Math.random()*5;const b=pick(CH.barks('play-chem-drone'));if(b&&!H.fizz||b&&H.fizz&&H.fizz.left)run.say(b.who,b.text)}}
  // the class: a word as he goes by low, Ashby telling, Wes and the bottle
  if(!busy)classmates(dt,p,g);
  // what's in reach
  prompts(dt,p,g,busy)});
 function classmates(dt,p,g){const R=H.R,run=H.run;H.ashT=Math.max(0,H.ashT-dt);const crouch=!!p.crouch,atSeat=CH.atSeat(R,p,.7);
  for(const k in H.ppl){const c=H.ppl[k];if(!c||k==='theo')continue;const d=dist(p,c.x,c.y);
   if(k==='ashby'&&!crouch&&!atSeat&&d<1.7&&H.ashT<=0&&g&&g.state==='patrol'){H.ashT=16;const A=CH.barks('play-chem-ashby');if(A[0])run.say(A[0].who,A[0].text);run.sim.noise(p.x,p.y,10,{kind:'ashby'});if(A[1])setTimeout(()=>{if(H&&H.run)H.run.say(A[1].who,A[1].text)},1500);continue}
   if(crouch&&d<1.25&&!H.said['crawl-'+k]){const b=CH.barks('play-chem-crawl').find(x=>x.who.toLowerCase()===k);if(b){H.said['crawl-'+k]=1;run.say(b.who,b.text)}}
   if(H.st.bottle&&d<1.5&&!H.said['bottle-'+k]){const b=CH.barks('play-chem-bottle').find(x=>x.who.toLowerCase()===k);if(b){H.said['bottle-'+k]=1;run.say(b.who,b.text)}}}}
 // E at things: what is near, what it needs, how long a hold
 function prompts(dt,p,g,busy){const R=H.R,st=H.st,Pw=word('prompt',{}),Tw=word('thought',{}),z=R.z,api=R.api;let best=null,bd=9;
  const near=(x,y,r)=>{const d=dist(p,x,y);return d<r?d:null};
  const cand=(id,x,y,r,label,hold,use,pri)=>{let d=near(x,y,r);if(d==null)return;d-=pri||0;if(d<bd){bd=d;best={id,label,hold,use}}};
  const t=H.ppl.theo;if(t&&!H.fizz)cand('fizz',t.x,t.y,1.15,Pw.fizz||'Nod to Theo',0,()=>fizz(),.6);
  (R.knock||[]).forEach((k,i)=>{const q=k.at||k,id=k.id||'k'+i;if(!H.knocked[id])cand('knock',q[0],q[1],.95,Pw.knock||'Knock the beaker over',0,()=>{H.knocked[id]=1;H.run.sim.noise(q[0],q[1],8,{kind:'glass'});sound('tick');setTimeout(()=>{const b=pick(CH.barks('play-chem-knock'));if(b&&H&&H.run)H.run.say(b.who,b.text)},700)})});
  if(!st.key&&R.key)cand('key',R.key.stand[0],R.key.stand[1],.95,Pw.key||'Take the key',1.0,()=>{st.key=1;try{if(api&&api.take)api.take('key')}catch(e){}think(Tw.key);const X=MX();if(X&&X.toast)X.toast('The prep-room key','In your pocket')});
  for(const d of R.doors||[])if(d.locked&&!st.open[d.name]){const q=near(d.x,d.y,1.2);if(q==null)continue;
   if(!st.key){if(!H.said['locked-'+d.name]){H.said['locked-'+d.name]=1;think(Tw.locked)}}
   else cand('door-'+d.name,d.x,d.y,1.2,Pw.door||'Unlock the prep room',1.4,()=>openDoor(d))}
  if(!st.bottle&&R.n2o&&CH.inPrep(R,p))cand('bottle',R.n2o.stand?R.n2o.stand[0]:R.n2o.at[0],R.n2o.stand?R.n2o.stand[1]:R.n2o.at[1],1.0,Pw.bottle||'Take the nitrous',1.3,()=>{st.bottle=1;try{if(api&&api.take)api.take('n2o')}catch(e){}think(Tw.bottle);setTimeout(()=>think(Tw.bag),2600);sound('tick')});
  if(!st.donot&&R.donot&&CH.inPrep(R,p))cand('donot',R.donot.stand?R.donot.stand[0]:R.donot.at[0],R.donot.stand?R.donot.stand[1]:R.donot.at[1],1.0,Pw.donot||'Take the box marked DO NOT',1.0,()=>{st.donot=1;think(Tw.donot)});
  if(!st.sheet&&R.sheet)cand('sheet',R.sheet.stand?R.sheet.stand[0]:R.sheet.at[0],R.sheet.stand?R.sheet.stand[1]:R.sheet.at[1],.95,Pw.sheet||'Copy the answers',2.4,()=>{st.sheet=1;think(Tw.sheet)});
  H.prompt=busy?null:best;
  if(!H.prompt){H.hold=null;keyE.edge=false;showPrompt(null);return}
  const b=H.prompt,held=keyE.down||keyE.pad;
  if(!b.hold){showPrompt(b.label,0);if(keyE.edge){keyE.edge=false;b.use()}return}
  if(!H.hold||H.hold.id!==b.id)H.hold={id:b.id,k:0};
  if(held)H.hold.k+=dt/b.hold;else H.hold.k=Math.max(0,H.hold.k-dt*1.5);keyE.edge=false;
  showPrompt(b.label,1,H.hold.k);
  if(H.hold.k>=1){H.hold=null;b.use()}}
 function think(t){if(t&&H&&H.run)H.run.say('ELI',t,1200+t.length*45)}
 function openDoor(d){const st=H.st,R=H.R,W=Wg();st.open[d.name]=1;H.run.sim.setDoor(d.name,true);think(word('thought.door',''));
  try{if(R.api&&R.api.open)R.api.open(d.name,true);else if(!R.lab){const r=R.prep.rect;W.AREAS.push(H.extra=[r[0]+.3,r[1]-.4,r[2]-.3,r[3]-.3,R.z,R.z])}}catch(e){console.error(e)}
  try{const s=window.Sound13;s&&s.door&&s.door('open',{gain:.3})}catch(e){}}
 // ---------- the end of it: the lines, the people out of the door, the result to Play13
 async function end(kind){if(!H||H.phase==='end')return;const W=Wg(),R=H.R,st=H.st;H.phase='end';
  if(kind==='bell')st.bell=1;if(kind==='door')st.door=1;if(kind==='out')st.out=1;
  if(H.run){H.run.stop();H.run=null}showPrompt(null);showClock(null);H.obj=null;keyE.down=false;
  const id=!st.bottle?(H.makeup?'play-chem-failed-2':'play-chem-failed'):{clean:'play-chem-done',seen:'play-chem-done',bell:'play-chem-bell',door:'play-chem-door',out:'play-chem-out'}[kind];
  if(kind==='bell')sound('tick');
  try{if(lines(id).length)await $S.dialogue.play(lines(id))}catch(e){}
  const res=CH.result(st);
  // after: the class files out of the door; he is sent out ahead of them if he was; Mr. Thackeray to his desk
  const left=L={W,R,ppl:Object.values(H.ppl).filter(Boolean),th:H.th,t:0,extra:H.extra,keyBack:!!st.key&&!st.bottle};
  const door=[R.door.x,R.door.y-.3],out=R.door.out||[R.door.x,R.door.y+.9];
  left.ppl.forEach((c,i)=>{c.way=[[c.x,R.door.y-1.2-(i%3)*.3],door,out];c.wi=0;c.delay=.6+i*.9;c.walking=1});
  if(left.th){const dk=R.deskSpot||R.desk;left.th.way=[[dk.x,dk.y]];left.th.wi=0;left.th.delay=.2;left.th.walking=1;left.th.stay=1}
  if(kind==='out'){const s=CH.seat(R,'eli')||W.player;left.eli={way:[[s.x-.05,Math.max(s.y+.55,R.door.y-1.1)],door,out],wi:0,t:0}}
  const r=H.resolve;H=null;r(res)}
 // people walking out after the lesson; when he has gone and nobody is looking, the room is empty again
 function stepLeft(dt,a,p){const S=L;S.t+=dt;const R=S.R;
  if(S.eli&&a.name==='wing'&&!$S.busy){const e=S.eli,q=e.way[e.wi];e.t+=dt;if(!q||e.t>12){S.W.stopWalking();S.eli=null}else if(dist(p,q[0],q[1])<.25){e.wi++;if(e.wi>=e.way.length){S.W.stopWalking();S.eli=null}}else S.W.walkTo(q[0],q[1])}
  for(const c of [...S.ppl,S.th].filter(Boolean)){if(c.gone||!c.way)continue;if(c.delay>0){c.delay-=dt;continue}const q=c.way[c.wi];if(!q){c.v=0;c.walking=0;if(c.stay){c.home=c.h}continue}
   const dx=q[0]-c.x,dy=q[1]-c.y,d=Math.hypot(dx,dy);if(d<.15){c.wi++;if(c.wi>=c.way.length){c.v=0;c.walking=0;if(!c.stay)despawn(S.W,c)}continue}
   c.v+=(Math.min(1.05,d*2+.3)-c.v)*Math.min(1,dt*5);const want=Math.atan2(dx,dy);c.h+=((want-c.h+PI*3)%(2*PI)-PI)*Math.min(1,dt*7);const m=Math.min(d,c.v*dt);c.x+=dx/d*m;c.y+=dy/d*m}
  const inRoom=a.name==='wing'&&p&&CH.inLab(R,p),gone=a.name!=='wing'||p&&Math.hypot(p.x-R.door.x,p.y-R.door.y)>9;
  if(gone&&S.t>3)clearLeft()}
 function clearLeft(now){const S=L;if(!S)return;for(const c of [...S.ppl,S.th])despawn(S.W,c);if(S.extra){const i=S.W.AREAS.indexOf(S.extra);if(i>=0)S.W.AREAS.splice(i,1)}
  try{const api=S.R.api;if(api&&api.open)for(const d of S.R.doors)if(d.locked)api.open(d.name,null);if(api&&api.put&&S.keyBack)api.put('key')}catch(e){}L=null}
 // headless checks (docs/polish/tools/chem-heist): the state, and a way to put him somewhere
 CH.debug={get H(){return H},get L(){return L},end:k=>end(k),fizz:()=>fizz(),put:(x,y,h,low)=>{if(H&&H.run)H.run.put(x,y,h||0,!!low)}};
 }}
