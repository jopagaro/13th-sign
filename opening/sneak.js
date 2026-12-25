// ---------- 3:30 AM, sneaking back in (step service-entrance): Mr. Briggs's torch round in the quad, and the torchlight both night-watchers carry ----------
// The car park, the gatehouse arch, the quad's south-west corner, the service door (Darius's shoe still in it). Mr. Briggs walks a round with the drainpipe on his
// shoulder and a flashlight in his other hand: he looks down the arch, walks the south path west, goes up past the service door and stands looking at the wall the
// pipe came off, then back across the quad. Crouched (C) and out of his beam, Eli gets by; seen, he is sent back a few steps with a line, never to black and never
// further than the last place he was safe (a checkpoint: by the car, beside the arch, behind the barrow). Upstairs, Mrs. Caldwell's rounds (return.js) use the
// same torchlight on the floor and the same put-back. Guards are ../stealth/stealth.js; this file only places Briggs, draws the light and moves Eli back.
// Words: Sign13Data.dialogue['briggs-caught-*'] and barks.briggs_round (../systems/dialogue-friday-two.js).
const Sneak=(()=>{
 const {sin,cos,atan2,hypot,min,max,abs}=Math,DEG=PI/180,clamp=(v,a,b)=>v<a?a:v>b?b:v;
 // ---------- the quad as the guard sees it: the yard's own floor and blockers (courtyard/layout.js), cut to the part of the grounds he walks ----------
 // quad, the porch strip, the gatehouse arch, the student car park (Y.AREAS 0..3 in the opening's yard)
 const AREAS=[[-21.7,-19.65,21.7,23.25],[-21.7,-1.5,-18,1.5],[-1.75,-29.5,1.75,-18],[-14.6,-56.55,14.6,-28.35]];
 // what hides a crouching boy and not a standing one: the cars (1.3 m), the barrow and its heap of needles, the box hedges and the beds of roses (about 0.9 m)
 const LOW=[[-13.5,-49.88,-8.5,-47.32,1.3],[-13.7,-36.48,-8.7,-33.92,1.3],[-13.6,-40.18,-8.6,-37.62,1.5],[11.3-2.5,-35.6,11.3+2.5,-33,1.3],[11.2-2.5,-42.9,11.2+2.5,-40.3,1.3],[11.1-2.5,-46.7,11.1+2.5,-44.1,1.5],
  [-16.5,-14.7,-14.7,-12.9,.95],[-17.4,-3.4,-14.2,-2.75,.9],[-11.8,-3.4,-6.9,-2.75,.9],[-3.4,-15.4,-2.75,-13,.9],[-3.4,-10.6,-2.75,-6.9,.9],
  [-21.45,-19.9,-18.05,-19.2,.8],[-17.15,-19.9,-13.65,-19.2,.8],[-12.75,-19.9,-9.25,-19.2,.8],[-8.35,-19.9,-5.45,-19.2,.8],[-21.9,-10.45,-21.2,-7.55,.8],[-21.9,-6.15,-21.2,-2.85,.8],
  [-14.85,-41,-14.15,-31.2,1.1],[-14.85,-55.6,-14.15,-43.2,1.1],[-1.5,-44,1.5,-41,.7]];
 // floor to ceiling: buttresses, the arch's piers, lamp posts, the urns by the porch, the armillary sphere
 const TALL=[[-22.2,-20.01,-20.95,-18.99],[-22.2,-15.96,-20.95,-14.94],[-22.2,-11.66,-20.95,-10.64],[-22.2,-7.36,-20.95,-6.34],[-18.08,-20.18,-17.12,-19.07],[-13.68,-20.18,-12.72,-19.07],[-9.28,-20.18,-8.32,-19.07],
  [-5.29,-20.19,-3.51,-18.41],[3.51,-20.19,5.29,-18.41],[-5.29,-29.59,-3.51,-27.81],[3.51,-29.59,5.29,-27.81],[-17.8,-16,-17.4,-15.6],[-4.7,-4.7,-4.3,-4.3],[4.3,-4.7,4.7,-4.3],[-18.9,-3.4,-18.1,-2.8],[-1.7,-1.7,1.7,1.7]];
 // the light: dark grass, darker beds under the south range, lit paths, the arch's lanterns, the lantern over the service door
 const LIGHTS=[{rect:[-21.7,-19.65,21.7,23.25],level:.3},{rect:[-22,-2.6,22,2.6],level:.55},{rect:[-2.6,-20,2.6,20],level:.5},{rect:[-6,-6,6,6],level:.7},
  {rect:[-21.7,-19.65,-5.3,-18.3],level:.18},{rect:[-1.75,-29.5,1.75,-18],level:.75},{rect:[-21.7,-15.2,-19.6,-11.4],level:.62},
  {rect:[-14.6,-56.55,14.6,-28.35],level:.45},{rect:[-3,-45,3,-39],level:.7},{rect:[-6,-31,6,-28.35],level:.55}];
 // crouched in one of these he is out of sight unless Briggs comes within `reveal` metres: behind the barrow, under the roses along the south range, between the cars
 const HIDES=[{id:'barrow',name:'behind the barrow',rect:[-17.6,-15.9,-13.6,-11.7],reveal:1.7},
  {id:'roses',name:'down by the roses',rect:[-21.5,-19.05,-5.4,-18.25],reveal:2.6},
  {id:'cars',name:'between the cars',rect:[-13.9,-47.3,-8.3,-36.4],reveal:1.6}];
 // Briggs's round (about a minute): he looks down the arch, walks the south path west, goes up past the service door to the wall the pipe came off, looks at it,
 // and comes back the same way. The door is in his light on the way up and on the way back; while he looks at the wall it is behind him
 const ROUND=[{x:-1.2,y:-16.9,wait:4.2,face:PI,look:14*DEG,lookPeriod:4,tag:'arch'},
  {x:-17.4,y:-17.2},{x:-19.15,y:-12.2},
  {x:-19.1,y:-6.3,wait:5.5,face:-PI/2,look:18*DEG,lookPeriod:5,tag:'pipe'},
  {x:-19.15,y:-12.2},{x:-17.4,y:-17.2}];
 const BARKS={notice:['Hello?','Who\u2019s that?','Somebody on my lawn?'],heard:['I heard that.','Raccoons don\u2019t wear loafers.','Somebody\u2019s on my gravel.'],
  backup:['Hello?'],seen:['Hey!'],search:['I can hear you thinking.','Come on out. I\u2019ve got all night and a drainpipe.','Thirty years. I know every hedge.'],
  lost:['Raccoon. A big one.','Fine. Keep your secrets.','Gone. Like my drainpipe.'],dismiss:['Nothing.','Wind.','Raccoons.'],caught:['']};
 // where he is put back to, and when a place counts as reached (only while nobody is looking for him)
 const CPS=[{id:'car',zone:()=>true,p:[-8.8,-44.6,.51]},
  {id:'arch',zone:p=>p.y>-33&&p.y<-28.3&&abs(p.x)<7,p:[-3.7,-30.7,.12]},
  {id:'barrow',zone:p=>p.y>-17&&p.y<-11&&p.x<-13.4&&p.x>-18.6,p:[-15.6,-15.55,-PI/2,1]}];

 // the words when one of them catches him (drafts in the house voice, writing/VOICE.md; Briggs's first is CAMPUS-ACTIVITIES.md section 1's). Kept here because
 // ../systems/dialogue-friday-two.js is written by ../writing/friday-part-two/make.py; a page that already has these ids keeps its own
 {const L=Sign13Data.dialogue,B_='MR. BRIGGS',C_='MRS. CALDWELL',add=(id,l)=>{if(!L[id])L[id]=l.map(([who,text])=>({who,text}))};
  add('briggs-caught-1',[[B_,'Nope.'],['ELI','I was just\u2014'],[B_,'Nope. Back the way you came.']]);
  // lead 24 Dec, the user chose "keep both, callback": at 3:30 his first catch remembers 10:50 (lodgegate/escape.js sets esc.caught / esc.through)
  add('briggs-caught-1-again',[[B_,'You.'],[B_,'Eleven o\u2019clock, out. Half three, in.'],['ELI','I\u2019m consistent.'],[B_,'Back the way you came. Again.']]);
  add('briggs-caught-1-slipped',[[B_,'So you did get past me at eleven.'],['ELI','I was just\u2014'],[B_,'Not twice, son. Back the way you came.']]);
  add('briggs-caught-2',[[B_,'You again.'],[B_,'Did you take my drainpipe?'],['ELI','What would I do with a drainpipe?'],[B_,'Go down it, apparently. Back you go.']]);
  add('briggs-caught-3',[[B_,'Son. It\u2019s half past three.'],['ELI','I know.'],[B_,'Then you know the way back.']]);
  add('briggs-caught-4',[[B_,'Thirty years, I\u2019ve done this round.'],[B_,'Back.']]);
  add('caldwell-caught-1',[[C_,'Mr. Ophiuchus. Where are we going?'],['ELI','Bathroom.'],[C_,'It\u2019s behind you.']]);
  add('caldwell-caught-2',[[C_,'Again.'],['ELI','Different bathroom.'],[C_,'Mm. Off you go.']])}
 let Y=null,B=null,sim=null,on=false,held=0,grace=0,cp=0,snaps=[],out=null,prev=null,padB=false,taught=0,started=0,doorWas=0,lastSay=0;
 const S=()=>$S;
 // ---------- the words on the screen, the eye and the light: one layer of our own over the picture, under the scenes' words ----------
 let layer=null,ctx=null,eyeEl=null,sayEl=null,tipEl=null,marks={};
 function makeLayer(){if(layer)return;
  layer=document.createElement('canvas');layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen;filter:blur(1.5px);opacity:0;transition:opacity .5s';
  cv.after(layer);ctx=layer.getContext('2d');
  const box=document.createElement('div');box.style.cssText='position:absolute;inset:0;pointer-events:none;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;text-shadow:0 1px 3px #000';stage.append(box);
  box.innerHTML='<style>.snk-eye{position:absolute;left:50%;top:3.2%;width:7.4%;transform:translateX(-50%);text-align:center;opacity:0;transition:opacity .25s;color:#eadfc4;font-size:clamp(9px,.95vw,13px);letter-spacing:.2em;text-transform:uppercase}'+
   '.snk-eye svg{display:block;width:100%;overflow:visible}.snk-eye.suspicious,.snk-eye.searching{color:#f0b63f}.snk-eye.hunted{color:#ff5a3c}.snk-eye.hidden{color:#8fb6e8}.snk-eye div{margin-top:-1.1em;min-height:1.2em}'+
   '.snk-say{position:absolute;left:50%;bottom:21%;transform:translateX(-50%);max-width:62%;padding:.65em 1.3em .75em;background:rgba(8,12,26,.82);border:1px solid rgba(201,162,74,.6);border-radius:.4em;text-align:center;opacity:0;transition:opacity .2s;font-size:clamp(12px,1.35vw,20px);line-height:1.35}'+
   '.snk-say b{display:block;font-size:.66em;letter-spacing:.2em;color:#c9a24a;font-weight:normal;margin-bottom:.2em}'+
   '.snk-tip{position:absolute;left:0;right:0;bottom:15%;text-align:center;opacity:0;transition:opacity .35s;font-size:clamp(13px,1.5vw,21px);letter-spacing:.16em}'+
   '.snk-tip b{display:inline-block;min-width:1.5em;line-height:1.5em;border:1px solid #c9a24a;border-radius:5px;background:rgba(8,10,18,.75);color:#c9a24a;margin:0 .6em 0 1.2em;letter-spacing:0;font-weight:normal}.snk-tip b:first-child{margin-left:0}'+
   '.snk-mk{position:absolute;transform:translate(-50%,-100%);font:bold clamp(16px,2.2vw,30px) Georgia,serif;opacity:0;transition:opacity .15s}.s13-still .snk-say,.s13-still .snk-tip,.s13-still .snk-eye{opacity:0!important}</style>'+
   '<div class="snk-eye"><svg viewBox="0 0 80 80"><g class="snk-dir"><path d="M40 3 l6 9 h-12z" fill="currentColor"/></g><path d="M18 40 Q40 22 62 40 Q40 58 18 40z" fill="rgba(5,7,14,.6)" stroke="currentColor" stroke-width="2.4"/><circle cx="40" cy="40" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><circle class="snk-iris" cx="40" cy="40" r="2" fill="currentColor"/></svg><div></div></div>'+
   '<div class="snk-say"></div><div class="snk-tip"></div>';
  eyeEl=box.querySelector('.snk-eye');sayEl=box.querySelector('.snk-say');tipEl=box.querySelector('.snk-tip');layer.box=box}
 const say=(who,text,ms)=>{if(!sayEl)return;sayEl.innerHTML='<b></b><span></span>';sayEl.firstChild.textContent=who;sayEl.lastChild.textContent=text;sayEl.style.opacity=1;lastSay=performance.now()+(ms||1100+text.length*60)};
 const tip=html=>{if(!tipEl)return;if(tipEl.dataset.k!==html){tipEl.dataset.k=html;tipEl.innerHTML=html}tipEl.style.opacity=html&&!$S.busy?1:0};
 function marker(g){let m=marks[g.id];if(!m){m=marks[g.id]=document.createElement('div');m.className='snk-mk';layer.box.append(m)}return m}

 // ---------- seeing the floor as the camera does: points of the scene that has him, on the screen ----------
 function cam(env){const c=eyeOf(env),e=c.eye,f=[c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2]],l=hypot(...f),F=f.map(v=>v/l),rl=hypot(F[0],F[1])||1e-6,r=[F[1]/rl,-F[0]/rl,0],u=[r[1]*F[2],-r[0]*F[2],r[0]*F[1]-r[1]*F[0]];
  return {e,F,r,u,T:1/Math.tan(c.fov/2),asp:cv.width/cv.height}}
 // to camera space [right, up, forward]
 const toC=(C,p)=>{const d=[p[0]-C.e[0],p[1]-C.e[1],p[2]-C.e[2]];return [C.r[0]*d[0]+C.r[1]*d[1],C.u[0]*d[0]+C.u[1]*d[1]+C.u[2]*d[2],C.F[0]*d[0]+C.F[1]*d[1]+C.F[2]*d[2]]};
 const toS=(C,q,W,H)=>[(.5+.5*q[0]*C.T/C.asp/q[2])*W,(.5-.5*q[1]*C.T/q[2])*H];
 // a polygon on the floor, cut at the near plane, as screen points
 function poly(C,pts,W,H){const N=.2,q=pts.map(p=>toC(C,p)),o=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ia=a[2]>=N,ib=b[2]>=N;if(ia)o.push(a);if(ia!==ib){const t=(N-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,N])}}return o.map(c=>toS(C,c,W,H))}
 // the part of a guard's view (or of his beam) that nothing stands in front of, as rays of [x,y] from him
 function fan(world,g,R,H,n,z){const out=[];for(let i=0;i<=n;i++){const a=g.h-H+2*H*i/n,sx=sin(a),cy=cos(a);let d=R;
   if(!world.los(g.x,g.y,g.eye||1.6,g.x+sx*R,g.y+cy*R,z)){let lo=0,hi=R,s=.35;while(s<R&&world.los(g.x,g.y,g.eye||1.6,g.x+sx*s,g.y+cy*s,z))s+=.35;lo=max(0,s-.35);hi=min(R,s);for(let k=0;k<4;k++){const m=(lo+hi)/2;if(world.los(g.x,g.y,g.eye||1.6,g.x+sx*m,g.y+cy*m,z))lo=m;else hi=m}d=lo}
   out.push([sx*d,cy*d])}return out}
 const COL={patrol:[255,232,186],return:[255,232,186],suspicious:[255,186,72],investigate:[255,186,72],search:[255,170,60],chase:[255,84,56],caught:[255,84,56]};
 // the light a guard carries, drawn on his floor: a wide faint fan where he can see, the beam bright inside it, both fading to nothing at their reach
 function drawGuard(env,C,W,H,world,g,z0,fade){if(fade<.01)return;const c=COL[g.state]||COL.patrol,R=g.viewRange||g.range,Hh=g.viewHalf||g.half,t=g.torch;
  const band=(rays,len,alpha,rings)=>{for(let k=0;k<rings;k++){const t0=k/rings,t1=(k+1)/rings,a=alpha*(1-t0*.85),P=[];
    for(const r of rays)P.push([g.x+r[0]*t0,g.y+r[1]*t0,z0]);for(let i=rays.length-1;i>=0;i--)P.push([g.x+rays[i][0]*t1,g.y+rays[i][1]*t1,z0]);
    const s=poly(C,P,W,H);if(s.length<3)continue;ctx.beginPath();ctx.moveTo(s[0][0],s[0][1]);for(let i=1;i<s.length;i++)ctx.lineTo(s[i][0],s[i][1]);ctx.closePath();stat.polys++;ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(a*fade).toFixed(3)+')';ctx.fill()}};
  band(fan(world,g,R,Hh,22,.5),R,.15,4);
  if(t)band(fan(world,g,min(t.range,R*1.15),t.half,14,.4),t.range,env.name==='yard'&&env.scene.ENV&&env.scene.ENV.torchB?.22:.5,5);
  // the bulb itself, at his chest
  const q=toC(C,[g.x+sin(g.h)*.32,g.y+cos(g.h)*.32,z0+1.18]);if(q[2]>.3){const [x,y]=toS(C,q,W,H),r=max(3,22/q[2]*(W/900)),gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,248,225,'+(.9*fade)+')');gr.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,2*r,2*r)}
  // ? over his head while he wonders, ! when he has him
  const m=marker(g),lv=g.state==='chase'||g.state==='caught'?'!':g.s>.3||g.state==='investigate'||g.state==='search'?'?':'',h=toC(C,[g.x,g.y,z0+2.25]);
  if(!lv||h[2]<.4||fade<.5){m.style.opacity=0}else{const [x,y]=toS(C,h,1,1);m.textContent=lv;m.style.color=lv==='!'?'#ff5a3c':'#f0b63f';m.style.left=(x*100).toFixed(2)+'%';m.style.top=(y*100).toFixed(2)+'%';m.style.opacity=x>0&&x<1&&y>0&&y<1?1:0}}
 const fades={},stat={polys:0,frames:0,list:0};
 // every frame: whichever night-watchers are in the scene he is in
 function draw(){if(!layer)return;const env=active,list=[];
  if(on&&sim&&env.name==='yard')for(const g of sim.guards)list.push([sim.world,g,.03]);
  const R=window.Sneak&&Sneak.rounds;if(R&&R.live()&&env.name==='hall')for(const g of R.sim.guards)list.push([R.sim.world,g,.03]);
  const show=list.length&&!(typeof bedtime!=='undefined'&&bedtime.on);layer.style.opacity=show?1:0;if(!show){for(const k in marks)marks[k].style.opacity=0;return}
  const W=max(2,cv.clientWidth*.5|0),H=max(2,cv.clientHeight*.5|0);if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H}ctx.clearRect(0,0,W,H);
  stat.frames++;stat.list=list.length;stat.polys=0;const C=cam(env);for(const [world,g,z] of list){const e=C.e,seen=world.los(e[0],e[1],min(e[2],2.6),g.x,g.y,1.1)||hypot(e[0]-g.x,e[1]-g.y)<4,k=g.id;fades[k]=(fades[k]||0)+((seen?1:0)-(fades[k]||0))*.15;drawGuard(env,C,W,H,world,g,z,fades[k])}
  // the light is on the floor, so where Eli stands between it and the camera it is behind him: his shape is taken out of it
  const p=env.scene.player;if(p){const z=p.z||0,f=toC(C,[p.x,p.y,z+.02]),h=toC(C,[p.x,p.y,z+(p.crouch?1.05:1.82)]);
   if(f[2]>.25&&h[2]>.25){const [fx,fy]=toS(C,f,W,H),[hx,hy]=toS(C,h,W,H),w=.34*C.T/f[2]*H*.5;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.beginPath();
    ctx.ellipse((fx+hx)/2,(fy+hy)/2,max(4,w),max(6,abs(fy-hy)/2+w*.5),0,0,2*PI);ctx.fill();ctx.restore()}}}

 // ---------- the eye at the top, as upstairs (dorm/night.js NIGHT.hud) ----------
 function eye(o){if(!eyeEl)return;const d=o&&o.detect,lv=held?'hunted':d?d.level:'clear',v=d?(lv==='hidden'?.8:min(1,d.value*4)):0;
  eyeEl.style.opacity=on&&d&&!$S.busy&&(d.value>.02||lv==='hidden')?max(.35,v):0;if(eyeEl.dataset.lv!==lv){eyeEl.dataset.lv=lv;eyeEl.className='snk-eye '+lv;eyeEl.lastChild.textContent={hidden:'Hidden',suspicious:'Noticed',searching:'Searching',hunted:'Seen'}[lv]||''}
  if(!d)return;eyeEl.querySelector('.snk-iris').setAttribute('r',(1.5+7.5*d.value).toFixed(1));
  const g=B,c=cam(active),yaw=atan2(c.F[0],c.F[1]),dir=d.value>.02&&isFinite(d.dist)?d.dir:atan2(g.x-Y.player.x,g.y-Y.player.y),ar=eyeEl.querySelector('.snk-dir');
  ar.style.opacity=d.value>.02||lv==='hidden'&&hypot(g.x-Y.player.x,g.y-Y.player.y)<14?1:0;ar.setAttribute('transform','rotate('+(wrap(dir-yaw)/DEG).toFixed(0)+' 40 40)')}

 // ---------- Briggs ----------
 function setup(){Y=at('yard');if(!Y||!window.Stealth)return;
  B=Y.chars.find(c=>c.as==='briggs'||c.who==='BRIGGS');if(!B)return;
  makeLayer();
  sim=Stealth.create({areas:AREAS,boxes:Y.BOXES.filter(b=>b[2]>-23&&b[0]<23&&b[3]>-58&&b[1]<24),sightBoxes:[...LOW,...TALL],hides:HIDES,lights:LIGHTS,ambient:.3,
   options:{shoutRadius:0,lightMin:.42},player:{crouchHeight:.6,crouch:.9},
   guards:[{who:'briggs',id:'briggs',name:'Mr. Briggs',x:-3.4,y:-4.5,h:PI,start:0,loop:'loop',route:ROUND.map(w=>({...w})),range:9.5,half:46*DEG,torch:{range:9.5,half:21*DEG},
    hearing:.95,keen:1,tNear:.4,tFar:2.4,walkSpeed:1.12,barks:BARKS}],
   onSeen:g=>caught(g),onCaught:g=>caught(g),onBark:(g,text,kind)=>{if(kind==='caught'||kind==='seen'||kind==='backup'||!text||held)return;say('MR. BRIGGS',text)},
   onNotice:()=>{const s=window.Sound13;s&&s.ui&&s.ui('tick')}});
  sim.bind('briggs',B);sim.update(0,Y.player);
  // a flashlight in his left hand; the drainpipe stays on his right shoulder (afternoon.js)
  if(globalThis.Hold&&globalThis.THINGS){try{B.torchProp=Hold.thing('flashlight',Hold.carDrawer(Y)).hold(B,{grip:'chest',side:'L',yaw:PI,pitch:-.4})}catch(x){}}
  snaps=[sim.snapshot()];cp=0;on=true;started=0;
  // the service door's noise: it is opened (main.js) when he comes within 3.2 m of it
  addEventListener('keydown',key,true)}
 function key(e){if(!on||e.repeat||active.name!=='yard'||held||$S.busy)return;if(e.code==='KeyC'){crouch(!Y.player.crouch);e.preventDefault()}}
 function crouch(v){if(!Y)return;Y.player.crouch=!!v;Y.player.cr=v?1:0;if(v&&!taught){taught=1;tip('')}}

 // seen: a line, then back to the last safe place with the picture held over the move (Sign13.join.cross), Esc skips the line (Sign13.cutscene)
 async function caught(g){if(held||grace>0)return;held=1;const n=($S.flag('home.briggs')|0)+1;$S.flag('home.briggs',n);
  const p=Y.player;p.vx=p.vy=p.v=0;for(const k in Y.keys)Y.keys[k]=0;sayEl&&(sayEl.style.opacity=0);
  const turn=atan2(p.x-g.x,p.y-g.y);g.h=turn;if(g.char)g.char.h=turn;
  const D=Sign13Data.dialogue,id=n===1&&($S.flag('esc.caught')|0)>0&&D['briggs-caught-1-again']?'briggs-caught-1-again':n===1&&$S.flag('esc.through')&&D['briggs-caught-1-slipped']?'briggs-caught-1-slipped':'briggs-caught-'+Math.min(n,4),L=D[id]||[{who:'MR. BRIGGS',text:'Back the way you came.'}];
  const cs=$S.cutscene?$S.cutscene.begin({label:'briggs-caught'}):null;
  if(cs)await cs.wait(380);else await new Promise(r=>$S.after(380,r));
  await $S.dialogue.play(L);$S.save();
  const again=()=>{const c=CPS[cp],[x,y,h,low]=c.p;sim.restore(snaps[cp]);Object.assign(p,{x,y,h,hp:h,v:0,vx:0,vy:0});crouch(!!low);Y.cam={camX:x,camY:y,camYaw:h,camPitch:.08};prev=null;sim.player.fresh=true;sim.update(0,p);grace=2.5};
  if($S.join&&$S.join.cross&&!(cs&&cs.skipped))await $S.join.cross(again,900);else again();
  held=0;if(cs)cs.end()}

 // every frame while he is outside
 function step(dt,a,p){
  if(!on)return;
  const R=window.Sneak&&Sneak.rounds;
  if(a.name!=='yard'){if(Y&&Y.ENV&&Y.ENV.torch)Y.ENV.torch[3]=0;if(eyeEl)eyeEl.style.opacity=0;tip('');if(sayEl&&performance.now()>lastSay)sayEl.style.opacity=0;return}
  // crouched he goes at a crouch: the yard moves him at a walk, and this takes the step back to 0.9 m/s (running stands him up)
  if(p.crouch){if(p.v>2.2)crouch(false);else if(prev&&prev.env===a){const dx=p.x-prev.x,dy=p.y-prev.y,d=hypot(dx,dy),m=.9*dt;if(d>m&&d<1){p.x=prev.x+dx*m/d;p.y=prev.y+dy*m/d}const v=hypot(p.vx,p.vy);if(v>.9){p.vx*=.9/v;p.vy*=.9/v}p.v=min(p.v,.9)}}
  prev={env:a,x:p.x,y:p.y};
  // the pad's B crouches too, when nothing is being said
  const gp=navigator.getGamepads&&[...navigator.getGamepads()].find(q=>q&&q.connected),b=!!(gp&&gp.buttons[1]&&gp.buttons[1].pressed);if(b&&!padB&&!$S.busy&&!held)crouch(!p.crouch);padB=b;
  // Briggs starts his round when Theo has had his say (main.js: theoGo), or when Eli walks off without waiting for it
  if(!started){if(director.theoGo||hypot(p.x+10.7,p.y+47.1)>7)started=1;else{out=sim.update(0,p);draw();return}}
  if(grace>0){grace-=dt;for(const g of sim.guards){g.s=0}}
  if(!held&&!$S.busy){out=sim.update(dt,p);
   // the door is heard if he is near it when it swings
   const dO=D.service&&D.service.to?1:0;if(dO&&!doorWas)sim.noise(-21.7,-13.3,4.5,{kind:'door'});doorWas=dO;
   for(let i=CPS.length-1;i>cp;i--)if(CPS[i].zone(p)){if(sim.calm()&&!sim.guards.some(g=>g.sees||g.s>.02)){cp=i;snaps[i]=sim.snapshot();$S.flag('home.cp',CPS[i].id)}break}}
  eye(out);
  if(window.YardGuard&&YardGuard.torch&&YardGuard.pose){const g=sim.guards[0],q=YardGuard.pose(g,held&&g.char?[p.x,p.y,.95]:null);YardGuard.torch(Y,q.p,q.d,1)}
  if(sayEl&&performance.now()>lastSay)sayEl.style.opacity=0;
  // the first time his light is on the screen, how to keep out of it
  const g=sim.guards[0],nearB=hypot(g.x-p.x,g.y-p.y)<22&&p.y>-34;
  if(!taught&&nearB&&!$S.busy){tip('<b>C</b>Crouch \u00b7 keep out of Mr. Briggs\u2019s torchlight');if(!step.t0)step.t0=performance.now();if(performance.now()-step.t0>9000)taught=1}
  else{const h=!p.crouch&&!$S.busy&&hypot(g.x-p.x,g.y-p.y)<16?sim.world.hideAt(p.x,p.y):null;tip(h?'<b>C</b>Crouch '+h.name:'')}}

 HOOKS.start.push(id=>{if(id==='service-entrance')setup()});
 HOOKS.step.push((dt,a,p)=>{try{step(dt,a,p)}catch(e){console.error(e);on=false}});
 // drawn after everyone has moved: shell.js runs director.step (and the hooks) after the scenes' update, the picture after that
 const raf=()=>{try{draw()}catch(e){console.error(e)}requestAnimationFrame(raf)};requestAnimationFrame(raf);
 return {get on(){return on},get sim(){return sim},get cp(){return CPS[cp].id},get held(){return !!held},rounds:null,crouch,say,tip,draw,get stat(){return {...stat,fades:{...fades},op:layer&&layer.style.opacity,w:layer&&layer.width}},
  // tests: put him somewhere, as if walked there
  put(x,y,h=0,low=false){if(!Y)return;Object.assign(Y.player,{x,y,h,hp:h,v:0,vx:0,vy:0});crouch(low);Y.cam={camX:x,camY:y,camYaw:h};prev=null;if(sim){sim.player.fresh=true}}}})();
window.Sneak=Sneak;
