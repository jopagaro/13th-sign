// ---------- Friday afternoon, 3:32 to 3:50 PM (writing/friday-afternoon/SCRIPT.md): the errand, the library, the Regents, the back stair ----------
// All of it belongs to the step `hall` and none of it is needed: he can walk past everybody to Room 207. Nothing here cuts or fades. What has been said is kept in the save
// (dlg.<id>), with these flags beside it: lib.book (he has the book), lib.met (he has met Elliot), shortcut.back (the green door is unlocked, backstair/join.js).
// Tucker, Elliot and Mrs. Finch have looks of their own (cast/s.json, cast/t.json; art/look/afternoon-proposals: A, A and C). They borrow the faces of s11, s12 and Mrs. Caldwell,
// so s11 stays out of this wing. The boys at the tables: Max s09, Louis s13, Gus s05, Jasper roommate. Tripp s08, Brooks s14, Fitz s06, Ashby, Darius and Theo are their own.
const Afternoon=(()=>{
 const DT=window.Sign13Data,said=id=>!!$S.flag('dlg.'+id),has=()=>!!$S.flag('lib.book'),far2=(p,x,y)=>Math.hypot(p.x-x,p.y-y),ease=(k,dt)=>1-Math.exp(-k*dt);
 const on=()=>director.day&&!director.home&&!!(scenes.yard&&scenes.yard.schoolDay)&&stp()==='hall';
 // the clock only goes forward
 const clock=(h,m)=>{const n=$S.time.get(),t=n-n%1440+h*60+m;if(n<t)$S.time.set(t)};

 // ---------- words on the screen: the key to press, what somebody says while he walks on, a mark over the place he wants, the card ----------
 const host=document.createElement('div');host.id='afternoon';stage.append(host);
 host.innerHTML=`<style>#afternoon{position:absolute;inset:0;pointer-events:none;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;text-shadow:0 1px 3px #000}
#afternoon>.t{position:absolute;left:0;right:0;bottom:15%;text-align:center;font-size:clamp(11px,1.2vw,17px);letter-spacing:.18em;text-transform:uppercase;opacity:0;transition:opacity .15s}
#afternoon>.t b{display:inline-block;min-width:1.5em;margin-right:.7em;padding:.15em .35em;border:1px solid #c9a24a;border-radius:.3em;color:#c9a24a;letter-spacing:0}
#afternoon>.s{position:absolute;left:50%;bottom:21%;transform:translateX(-50%);max-width:62%;padding:.65em 1.3em .75em;background:rgba(8,12,26,.82);border:1px solid rgba(201,162,74,.6);border-radius:.4em;text-align:center;opacity:0;transition:opacity .2s;font-size:clamp(12px,1.35vw,20px);line-height:1.35}
#afternoon>.s b{display:block;font-size:.66em;letter-spacing:.2em;color:#c9a24a;font-weight:normal;margin-bottom:.2em}
#afternoon>.m{position:absolute;transform:translate(-50%,-100%);text-align:center;font-size:clamp(9px,.95vw,13px);letter-spacing:.16em;text-transform:uppercase;opacity:0;transition:opacity .3s;white-space:nowrap}
#afternoon>.m i{display:block;width:.62em;height:.62em;margin:.45em auto 0;transform:rotate(45deg);background:#c9a24a;box-shadow:0 0 4px #000}
#afternoon>.c{position:absolute;inset:0;background:rgba(9,6,3,.62);opacity:0;transition:opacity .25s;text-shadow:none;font-size:min(1.55vw,2.75vh)}
#afternoon>.c div{position:absolute;box-sizing:border-box;box-shadow:0 .4em 1.4em rgba(0,0,0,.6)}
#afternoon .title{left:33.5%;top:22%;width:25em;height:24em;padding:2.2em 1.6em;background:linear-gradient(90deg,#b9a67e,#e0d2ad 9%,#e6d9b7 60%,#d3c49c);color:#2c2118;text-align:center;transform:rotate(1.2deg)}
#afternoon .title em{font-style:normal;display:block;font-size:.95em;letter-spacing:.22em}#afternoon .title strong{display:block;font-weight:normal;font-size:2.5em;line-height:1.1;letter-spacing:.06em;margin:.55em 0 .5em}
#afternoon .title hr{width:6em;border:0;border-top:1px solid #2c2118;margin:.9em auto}#afternoon .title u{position:absolute;right:3.4em;bottom:4.4em;text-decoration:none;font:italic 1.25em "Bradley Hand","Segoe Print","Comic Sans MS",cursive;color:#67625c;opacity:.85;transform:rotate(-5deg)}
#afternoon .slip{left:4%;top:19%;width:18.5em;padding:1.7em 1.8em 1.9em;background:#efe7d2;color:#23201c;transform:rotate(-3.2deg);font:1em/1.62 "American Typewriter","Courier New",Courier,monospace}
#afternoon .due{left:75.5%;top:42%;width:15.5em;height:19em;padding:1.2em 1.1em;background:repeating-linear-gradient(#0000 0 2.02em,rgba(70,90,130,.28) 2.02em 2.1em),#d9c69a;color:#2a2622;transform:rotate(5deg);font:.92em/2.1 "American Typewriter","Courier New",Courier,monospace}
#afternoon .due span{float:right;color:#6d2b2b;letter-spacing:.06em}
#afternoon .c p{position:absolute;left:0;right:0;bottom:7.5%;margin:0;text-align:center;letter-spacing:.18em;text-transform:uppercase;font-size:.85em;color:#eadfc4;text-shadow:0 1px 3px #000}#afternoon .c p b{padding:.15em .45em;border:1px solid #c9a24a;border-radius:.3em;color:#c9a24a;margin-right:.7em}
</style><div class="t"></div><div class="s"></div><div class="m"></div><div class="m"></div>
<div class="c"><div class="title"><em>THE TRAGEDY OF</em><strong>JULIUS<br>CAESAR</strong><hr><em>WILLIAM SHAKESPEARE</em><u>he dies</u></div>
<div class="slip">Mr. Ophiuchus.<br><br>Is character destiny?<br><br>1,000 words. Typed. Monday.<br><br>V. Sinclair<br><br>P.S. Read the play first. People can tell.</div>
<div class="due">822.33<br>Julius Caesar<br><br>V. Moretti<span>16 OCT</span></div><p><b>E</b>Put it away</p></div>`;
 const [tipEl,sayEl,mk0,mk1,cardEl]=host.querySelectorAll(':scope>div');
 let tip=null,padWas=false,cardOpen=null;
 const showTip=t=>{tip=t;if(t){const k='<b>'+(padUsed?'A':'E')+'</b>'+t[0];if(tipEl.dataset.k!==k){tipEl.dataset.k=k;tipEl.innerHTML=k}}tipEl.style.opacity=t&&!$S.busy&&!cardOpen?1:0};let padUsed=false;
 function press(){if(cardOpen){const f=cardOpen;cardOpen=null;cardEl.style.opacity=0;f();return true}if(tip&&!$S.busy){const f=tip[1];tip=null;f();return true}return false}
 // E is his when there is something to do with it (the tower's E and Q turn the camera). While the card is up no key reaches the scene
 let eDown=false;for(const n of ['keydown','keyup'])addEventListener(n,e=>{if(e.code==='KeyE')eDown=n==='keydown'},true);addEventListener('blur',()=>eDown=false);     // for what is held down (saturday.js)
 addEventListener('keydown',e=>{if(!cardOpen&&!(e.code==='KeyE'&&tip&&!$S.busy))return;if(e.repeat){e.stopImmediatePropagation();return}
  if(cardOpen&&!['KeyE','Enter','Space','Escape'].includes(e.code)){e.stopImmediatePropagation();return}padUsed=false;if(press()){e.stopImmediatePropagation();e.preventDefault()}},true);
 function pads(){const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected),a=!!(g&&g.buttons[0]&&g.buttons[0].pressed);if(a&&!padWas){padUsed=true;press()}padWas=a}
 const card=()=>new Promise(r=>{cardOpen=r;cardEl.style.opacity=1;const k=active.scene.keys;for(const n in k)k[n]=0});
 // said in passing: nobody stops for it
 const bark={q:[],t:0};
 const say=(who,text,wait=0,ms)=>bark.q.push([who,text,ms||900+text.length*62,wait]),hush=()=>{bark.q.length=0;bark.t=0;sayEl.style.opacity=0};
 function stepBark(dt){if($S.busy){sayEl.style.opacity=0;return}if(bark.t>0){bark.t-=dt*1000;if(bark.t<=0)sayEl.style.opacity=0;else sayEl.style.opacity=1;return}if(bark.t>-200){bark.t-=dt*1000;return}const b=bark.q[0];if(!b)return;if((b[3]-=dt*1000)>0)return;bark.q.shift();
  sayEl.innerHTML='<b></b><span></span>';sayEl.firstChild.textContent=b[0];sayEl.lastChild.textContent=b[1];sayEl.style.opacity=1;bark.t=b[2];if(window.People&&People.say)People.say(b[0],b[2])}
 function mark(el,p,name){if(!p){el.style.opacity=0;return}const c=eyeOf(active),e=c.eye,f=[c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2]],l=Math.hypot(...f),F=f.map(v=>v/l),rl=Math.hypot(F[0],F[1]),r=[F[1]/rl,-F[0]/rl,0],u=[r[1]*F[2],-r[0]*F[2],r[0]*F[1]-r[1]*F[0]],
   d=[p[0]-e[0],p[1]-e[1],p[2]-e[2]],dot=a=>a[0]*d[0]+a[1]*d[1]+a[2]*d[2],w=dot(F),T=1/Math.tan(c.fov/2);if(w<.3||$S.busy||cardOpen){el.style.opacity=0;return}
  const x=dot(r)*T/(cv.width/cv.height)/w,y=dot(u)*T/w;if(Math.abs(x)>.96||Math.abs(y)>.94){el.style.opacity=0;return}if(el.dataset.n!==name){el.dataset.n=name;el.innerHTML='';el.append(name,document.createElement('i'))}
  el.style.left=50+50*x+'%';el.style.top=50-50*y+'%';el.style.opacity=.92*smooth(1.6,3,w)}

 // ---------- conversations: he turns to whoever speaks, the camera comes round to show both, the speaker's hands move ----------
 let talking=null;
 async function talk(src,people,{cue={},main,then,side=-.6}={}){hush();const names=Object.keys(people),first=main||names[0];talking={n:people[first],all:Object.values(people),side};
  const quiet=()=>{for(const n of talking?talking.all:[])if(n&&n.clip0_!==undefined){n.clip=n.clip0_;delete n.clip0_}};
  await $S.dialogue.play(src,{onLine(who,line){if(!talking)return;quiet();if(line&&line.cue&&cue[line.cue]){cue[line.cue]();return}const n=people[who];if(n){talking.n=n.gone?talking.n:n;n.clip0_=n.clip;n.clip=/^sit/.test(n.clip)?'sittalk':'talk'}}});
  quiet();talking=null;for(const n of Object.values(people))if(n&&n.back_!==undefined){n.home=n.back_;delete n.back_}then&&then();$S.save()}
 const again=(id,people,o)=>{const R=DT.repeat[id]||[],k='rep.'+id,n=$S.flag(k)||0;$S.flag(k,n+1);const L=R[n%R.length];return talk([L],people,{main:L.who,...o})};
 function facing(dt,p,s){if(!talking||!talking.n)return;const n=talking.n,a=Math.atan2(n.x-p.x,n.y-p.y),G=talking.all.filter(q=>q&&!q.gone),m=k=>.35*n[k]+.65*G.reduce((u,q)=>u+q[k],0)/(G.length||1),b=G.length?Math.atan2(m('x')-p.x,m('y')-p.y):a;p.h+=wrap(a-p.h)*ease(7,dt);
  // over his right shoulder, with those who talk to the right of him
  const c=s.cam;s.cam={camYaw:c.camYaw+wrap(b+talking.side-c.camYaw)*ease(3,dt),camPitch:c.camPitch+(.05-c.camPitch)*ease(3,dt),since:0};
  for(const q of talking.all)if(q&&!q.gone&&q.home!==undefined&&!/^sit/.test(q.clip)&&!q.path){if(q.back_===undefined)q.back_=q.home;q.home=Math.atan2(p.x-q.x,p.y-q.y)}}

 // whoever is walking by waits a moment rather than cross between the camera and the two who talk
 function giveWay(p,s){if(!talking||!talking.n||!s.npcs)return;const e=s.camera().eye,off=(x,y,q)=>{const dx=q.x-e[0],dy=q.y-e[1],k=Math.max(0,Math.min(1,((x-e[0])*dx+(y-e[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-e[0]-dx*k,y-e[1]-dy*k)},near=(x,y)=>Math.min(off(x,y,p),off(x,y,talking.n));
  for(const n of s.npcs){if(!n.path||n.gone||talking.all.includes(n)||Math.abs(n.z-p.z)>1)continue;const d=near(n.x,n.y);if(d>.6&&d<2.2&&near(n.x+Math.sin(n.h)*.7,n.y+Math.cos(n.h)*.7)<Math.min(d,.75))n.hold=.4}}

 // ---------- the library ----------
 let W=null,L=null,N={},doorL=null,bookL=null,noise=0,quietFor=0,loud=0,out=null,outs=0,backIn=false,wasPale=false,heard={},brought=false;
 const DX=()=>L.door.x,DY=()=>L.door.y,inside=p=>p.y<DY()-.55&&p.z<8&&L.inLib(p.x,p.y,p.z);
 HOOKS.connect.push(leaf=>{if(!scenes.wing||!scenes.wing.scene.LIB)return;W=scenes.wing.scene;L=W.LIB;for(const n of W.npcs)if(n.id)N[n.id]=n;
  const a=leaf(scenes.wing,L.leafA,L.hingeA,L.openA),b=leaf(scenes.wing,L.leafB,L.hingeB,L.openB);doorL={a:0,to:0,walk:false,set(v){const k=v*v*(3-2*v);a.a=b.a=k}};
  bookL=leaf(scenes.wing,L.book.verts,[0,0],0);if(has())hideBook();
  if($S.flag('lib.met'))sayElliot()});
 const hideBook=()=>{const l=scenes.wing.leaves,i=l.indexOf(bookL);if(i>=0)l.splice(i,1)};
 // somebody walks a list of points and stands at the last
 function send(n,pts,h,done){n.path=pts.map(([x,y],i)=>i<pts.length-1?[x,y]:[x,y,{wait:1e6,h}]);n.at=0;n.wait=0;n.was=null;n.clip='idle';n.onEnd=done}
 function walkersDone(){for(const n of Object.values(N))if(n.path&&n.was&&n.wait>1e5&&n.v<.12){const f=n.onEnd;n.home=n.was.h;n.path=null;n.wait=0;n.was=null;n.onEnd=null;f&&f()}}
 const FDOOR=[26.98,-5.75],ROUND=[[28.0,-7.15],[27.75,-6.35],FDOOR],HOME=[[27.75,-6.4],[28.0,-7.15],[29.7,-6.8]];
 function libDoors(dt,p,cam){const r=far2(p,DX(),DY()),low=Math.abs(p.z-L.Z0)<.6,busy=out&&(out.ph==='open'||out.ph==='stand')||(brought==='walk'||brought==='door'||brought==='back')&&N.elliot.y>-8;
  let to=doorL.to;const shutOut=out&&out.ph==='barred';
  const atDesk=p.x>28.3&&p.y<DY()-.5;          // the leaf behind him would stand in the picture
  if(busy||low&&r<2.15&&!shutOut&&!atDesk)to=1;else if(shutOut||r>2.9||atDesk){const s=v=>v[1]<DY()?-1:1;if(!cam||s(cam)===s([p.x,p.y])||r>4.5||atDesk&&talking)to=0}
  if(to!==doorL.to){doorL.to=to;doorSound(to?'open':'close',{heavy:true,gain:to?.4:.32})}
  if(doorL.a!==doorL.to){doorL.a=Math.max(0,Math.min(1,doorL.a+Math.sign(doorL.to-doorL.a)*dt/.8));doorL.set(doorL.a)}
  const w=doorL.a>.55;if(w!==doorL.walk){doorL.walk=w;if(w||active!==scenes.wing)L.libDoor(w);else glide(()=>L.libDoor(false))}}
 const F=()=>({FINCH:N.finch}),T_=()=>({TUCKER:N.tucker}),EL=()=>({ELLIOT:N.elliot});
 // the third noise and she comes round the desk, opens the door and waits by it
 function tooLoud(){noise++;if(noise<3){hush();say('FINCH',noise===1?'Shh.':'Walk.')}else{noise=0;outs++;out={ph:'open',n:outs};hush();$S.save();send(N.finch,ROUND,1.2,()=>{if(out&&out.ph==='open')out.ph='stand'});if(outs>1&&!has())bring()}}
 // the second time Elliot comes after him with the book
 function bring(){if(brought)return;brought='sent';const n=N.elliot;setTimeout(()=>{n.x=24.45;n.y=-17.35;n.h=.3;n.clip='idle';n.chair=null;brought='coming';send(n,[[24.6,-16.85],[27.2,-16.7],[26.3,-8.6]],.6,()=>brought='near')},300)}
 // when Eli is outside he comes through the door to him
 const comeOut=()=>{brought='walk';send(N.elliot,[[27.2,-7.2],[27.6,-5.6],[27.65,-4.6]],0,()=>brought='door')};
 function backToSeat(){const n=N.elliot;brought='back';send(n,[[27.6,-5.6],[27.2,-7.2],[27.2,-16.7],[24.35,-16.85]],PI,()=>{n.x=L.elliot.seat[0];n.y=L.elliot.seat[1];n.h=n.home=L.elliot.seat[2];n.clip='sit'})}
 async function takeBook(){await card();$S.flag('lib.book',1);hideBook();const sound_=sound();sound_&&sound_.rustle&&sound_.rustle(.6);await talk('lib-book',{FINCH:null});clock(15,37)}
 function library(dt,p){const f=N.finch,e=N.elliot;let t=null,lib=inside(p);
  if(!lib&&!(out||brought)){if(p.y>-3.6&&noise){noise=0}}
  // the noise he makes: running, and the pale boards
  if(lib&&!out&&!$S.busy&&brought!=='walk'){quietFor-=dt;loud=p.v>2.5?loud+dt:Math.max(0,loud-2*dt);const q=L.pale.some(b=>p.x>b[0]&&p.x<b[2]&&p.y>b[1]&&p.y<b[3])&&L.onGallery(p.x,p.y,p.z)&&p.v>.3;
   if(q&&!wasPale){const s=sound();s&&s.step&&s.step('wood',1,0)}if(quietFor<=0&&(loud>.55||q&&!wasPale)){quietFor=3.6;loud=0;tooLoud()}wasPale=q}
  if($S.busy)return null;
  if(out){
   if(out.ph==='open'&&p.y>DY()+.3)out.ph='gone';                                   // he has left by himself before she got there
   if(out.ph==='stand'&&lib&&far2(p,f.x,f.y)<2.1&&!out.told){out.told=1;if(!said('lib-put-out')||out.n===1)talk('lib-put-out',F());else say('FINCH','Out.')}
   if(out.ph==='stand'&&p.y>DY()+.6)out.ph='gone';
   if(out.ph==='gone'){out.ph='barred';out.t=out.n>1&&!has()?1e9:2.6;if(!(out.n>1&&!has()))send(f,HOME,L.finch[2])}
   if(out.ph==='barred'){out.t-=dt;if(brought==='near')comeOut();if(brought==='walk'||brought==='door'){out.ph='elliot'}else if(out.t<=0){out=null;backIn=true}}
   if(out&&out.ph==='elliot'&&brought==='door'&&far2(p,e.x,e.y)<3.4){out.ph='talk';talk('lib-elliot-brings',EL(),{then:async()=>{$S.flag('lib.met',1);sayElliot();await card();$S.flag('lib.book',1);hideBook();clock(15,37);$S.save();backToSeat();send(f,HOME,L.finch[2]);out=null;backIn=true}})}
   return null}
  if(lib&&backIn){if(far2(p,DX(),DY())<2.6&&p.y<DY()-1){backIn=false;if(!said('lib-back-in')){talk('lib-back-in',F());return null}}}
  if(lib)clock(15,33);
  // what the two tables say
  if(lib&&!out&&p.z<1&&!bark.q.length&&bark.t<=-200){for(const [id,x,y] of [['lib-listening',...L.near],['lib-words',...L.far]])if(!heard[id]&&far2(p,x,y)<3.4){heard[id]=1;DT.scraps[id].forEach((l,i)=>say(l.who,l.text,i?260:300));for(const w of ['max','louis'])if(id==='lib-listening')N[w].clip='sittalk';for(const w of ['gus','jasper'])if(id==='lib-words')N[w].clip='sittalk'}}
  const atDesk=far2(p,L.desk.stand[0],L.desk.stand[1])<1.45&&p.y>-5.6,deskAuto=far2(p,L.desk.stand[0],L.desk.stand[1])<2.3&&p.y>-6.6;
  if(lib&&!f.path){if(has()){if(!said('lib-desk')&&deskAuto){talk('lib-desk',F(),{side:-1.25,then:()=>clock(15,38)});return null}if(atDesk)t=['Speak to Mrs. Finch',()=>again('lib-desk',F(),{side:-1.25})]}
   else if(!said('lib-finch')){if(atDesk){talk('lib-finch',F(),{side:-1.25});return null}if(deskAuto)t=['Speak to Mrs. Finch',()=>talk('lib-finch',F(),{side:-1.25})]}else if(atDesk)t=['Speak to Mrs. Finch',()=>again('lib-finch',F(),{side:-1.25})]}
  if(lib&&!e.path&&said('lib-finch')&&far2(p,e.x,e.y)<2.1&&p.z<1){if(!said('lib-elliot')&&!has())t=['Talk to him',()=>talk('lib-elliot',EL(),{then:()=>{$S.flag('lib.met',1);sayElliot()}})];else if(!has()||said('lib-elliot'))t=['Talk to Elliot',()=>again('lib-elliot',EL())]}
  if(L.onGallery(p.x,p.y,p.z)&&said('lib-elliot')&&!has()&&far2(p,L.book.stand[0],L.book.stand[1])<.85)t=['Take the red book',takeBook];
  return t}
 // at the foot of the tower stair
 // he has been waiting for Eli: as Eli comes down the last flight he goes and stands between the stair and the doors, so nobody walks past him
 let met=false;
 function tucker(p){const n=N.tucker;if(!met&&!has()&&!said('lib-errand')&&p.z<2.4&&p.y<-1.5&&p.x<27){met=true;send(n,[[22.4,-.2],[21.75,-1.05]],2.75)}
  const d=far2(p,n.x,n.y);if(p.z>.42||p.y<-3.5||$S.busy)return null;
  if(!said('lib-errand')&&!has()){if(d<2.6)talk('lib-errand',T_(),{then:()=>clock(15,32)});return null}
  if(has()&&!said('lib-tucker-after')){if(d<2.5&&!out&&brought!=='walk')talk('lib-tucker-after',T_());return null}
  return d<1.7?['Talk to Tucker',()=>again(has()?'lib-tucker-after':'lib-errand',T_())]:null}
 // later, in the corridor of North Hall, Elliot knows who he is
 function sayElliot(){const w=scenes.hall&&scenes.hall.fakeWin.WRITING,d=w&&w.hall&&w.hall.find(t=>t.id==='elliot');if(!d||d.met)return;d.met=1;d.state[0]={when:'always',once:true,lines:DT.dialogue['hall-elliot-after']}}

 // ---------- the quad: four Regents by the south path, Darius and Theo at the green door ----------
 let Y=null,Q=null,H=null,called=false,wasNear=false,shoe=null,open_=0;
 const BENCH=[.24,0],REG=[['TRIPP','s08',1.75,-5.15,-.35,'stand'],['BROOKS','s14',2.75,-5.45,-.75,'idle'],['FITZ','s06',1.05,-6.05,.55,'stand'],['ASHBY','ashby',2.35,-6.45,-.2,'idle']],DAR=[-20.95,-16.45,2.45],THEO=[-20.75,-18.75,.75];
 function people(){if(Q||!Y.castLook)return;Q={};const add=(k,look,x,y,h,clip,o)=>{const n=Q[k]=Object.assign(Y.makeChar(x,y,h,Y.castLook(look)),{home:h,clip,who:k},o);Y.chars.push(n);return n};
  for(const [k,l,x,y,h,c] of REG)add(k,l,x,y,h,c);
  for(const [k,l,x,y,h,c,o] of OUT){const n=add(k,l,x,y,h,c,{ph:Math.random(),idle:Math.random()*4,...o});if(n.path)delete n.home;if(n.bench){n.x+=Math.sin(h)*BENCH[0];n.y+=Math.cos(h)*BENCH[0];n.z=BENCH[1]}}
  const done=!!$S.flag('shortcut.back');add('DARIUS','darius',...DAR,'stand',done?{}:{sock:1});add('THEO','theo',...THEO,'stand',{gone:done?0:1});
  // his shoe was white: the foot of the same body, by itself. Theo has it
  
  shoe=add('SHOE','darius',0,0,0,'stand',{gone:1,shoeOnly:[1.36,.0,-.13]});if(done)Q.DARIUS.sock=0}
 // everybody else who is out there at a quarter to four. [name, look, x, y, heading, clip, more]; bench: sits on the bench he is put at; path: goes round it, resting where a point says so
 // Father Benedict's walk round the north-east lawn, with Nate behind him, doing his walk
 const LOOP=[[18.0,1.0],[18.55,3],[18.55,16.1],[17.2,17],[1.0,17,5],[-1.7,15],[-1.7,5.2],[2.2,3.4],[5,1.0],[17.4,.9]];
 const OUT=[['HOLLIS','hollis',.62,-5.05,1.75,'stand'],['PEMBROKE','pembroke',-8.3,1.75,1.75,'talk'],['BRIGGS','briggs',-7.35,1.6,-1.5,'idle'],['DONNELLY','donnelly',1.25,9.0,-1.7,'talk'],['DASH','dash',.15,9.35,1.95,'stand'],['CALLUM','callum',.2,8.35,1.15,'idle'],
  ['PARKER','parker',3.35,-11.45,-PI/2,'sit',{bench:1}],['BRAM','bram',3.35,-12.2,-PI/2,'sittalk',{bench:1}],['SAM','sam',13.4,3.35,PI,'sit',{bench:1}],['KIP','kip',11.6,2.05,.75,'talk'],['FORD','ford',-13.4,-3.35,0,'sittalk',{bench:1}],['RAJ','raj',-12.6,-3.35,0,'sit',{bench:1}],['HUGO','hugo',-3.35,11.6,PI/2,'sit',{bench:1}],
  ['BENEDICT','benedict',18.45,8,0,'idle',{sp:.82,path:LOOP,at:1}],['NATE','nate',18.4,6.0,0,'idle',{sp:.84,path:LOOP,at:1}]];
 function stroll(dt,p){dt=Math.min(dt,.1);for(const k in Q){const n=Q[k],g=n.path&&n.path[n.at|0];if(!g)continue;if(n.rest>0){n.rest-=dt;n.v+=(0-n.v)*ease(7,dt);continue}
  const dx=g[0]-n.x,dy=g[1]-n.y,d=Math.hypot(dx,dy);if(d<(g[2]?.25:.5)){n.at=((n.at|0)+1)%n.path.length;if(g[2])n.rest=g[2];continue}
  const near=[p,...Object.values(Q)].some(o=>o!==n&&!o.gone&&Math.hypot(o.x-n.x-dx/d*.7,o.y-n.y-dy/d*.7)<.7);const w=wrap(Math.atan2(dx,dy)-n.h);n.h+=w*ease(4,dt);n.v+=((near?0:n.sp*Math.max(0,Math.cos(w))**2)-n.v)*ease(5,dt);n.x+=Math.sin(n.h)*n.v*dt;n.y+=Math.cos(n.h)*n.v*dt}}
 // what is said there as he goes by, once each
 const PASS={yard:[['quad-lawn','PEMBROKE'],['quad-track','DASH'],['quad-cards','FORD'],['quad-film','BRAM'],['quad-towel','KIP'],['quad-walk','NATE'],['quad-phone','HUGO']],wing:[['stair-maths','hargreaves'],['stair-gears','emmett']]};
 let by=null;function passing(a,p){const n=a.name;if($S.busy)return;if(by&&(by.a!==a||far2(p,by.m.x,by.m.y)>7)){if(bark.q.length||bark.t>0)hush();by=null}
  if(bark.q.length||bark.t>-200||out||wasNear&&!said('chirp'))return;
  for(const [id,k] of PASS[n]||[]){if(heard[id]||!DT.scraps[id])continue;const m=n==='yard'?Q[k]:scenes.wing.scene.npcs.find(q=>q.who===k);if(!m||m.gone||Math.abs(m.z-p.z)>.8||far2(p,m.x,m.y)>3.7)continue;heard[id]=1;by={a,m};DT.scraps[id].forEach((l,i)=>say(l.who,l.text,i?260:200));return}}
 function clear_(){if(!Q)return;Y.chars.length=1;Q=null;shoe=null}
 const reg=()=>({TRIPP:Q.TRIPP,BROOKS:Q.BROOKS,FITZ:Q.FITZ,ASHBY:Q.ASHBY}),two=()=>({DARIUS:Q.DARIUS,THEO:Q.THEO.gone?null:Q.THEO});
 const hallTheo=()=>H&&H.npcs.find(n=>n.who==='theo');
 // Theo comes out by the door he has opened: in the hall as far as the sill, in the quad from there
 function theo(dt){if(!open_)return;const h=hallTheo(),D_=doorways.find(d=>d.name==='back');if(!h||!D_)return;open_+=dt;
  const walk=(n,x,y,dt,top=1.2)=>{const dx=x-n.x,dy=y-n.y,d=Math.hypot(dx,dy);n.v+=(Math.min(top,d*2.2)-n.v)*ease(6,dt);if(d<.06){n.v=0;return true}const m=Math.min(d,n.v*dt);n.x+=dx/d*m;n.y+=dy/d*m;n.h+=wrap(Math.atan2(dx,dy)-n.h)*ease(8,dt);return false};
  if(Q.THEO.gone){if(h.gone){h.gone=0;h.x=-8.4;h.y=38.2;h.h=-PI/2}if(open_<.75){h.v=0;return}walk(h,-10.2,38.2,dt,1.15);if(D_.local(scenes.hall,h.x,h.y)[0]*(D_.a.env===scenes.hall?1:-1)>0||h.x<-9.42){const [x,y]=D_.map(scenes.hall,[h.x,h.y,h.z]),t=Q.THEO;Object.assign(t,{x,y,z:0,h:h.h+D_.turn(scenes.hall),v:h.v,ph:h.ph,idle:h.idle,gone:0,w:[...h.w],way:[[-21.15,-17.75],[THEO[0],THEO[1]]]});delete t.home;h.gone=1;h.x=h.y=-50}}
  else{const t=Q.THEO,g=t.way&&t.way[0];if(g){if(walk(t,g[0],g[1],dt)||t.way.length>1&&far2(t,...g)<.35){t.way.shift();if(!t.way.length){t.home=THEO[2];t.v=0;t.way=null;open_=0}}}}}
 // once Theo is through and the talk is over, Darius's shoe goes in the green door's jamb ("Any door stays open if you've got a shoe") and stays (../props/hold.js)
 let jamb=null;function shoeInDoor(){if(jamb||!said('shortcut')||Q.THEO.gone||Q.THEO.way||Q.DARIUS.sock!==1||!globalThis.Hold||!globalThis.THINGS)return!!jamb;
  jamb=Hold.thing('shoe_white',Hold.carDrawer(Y)).put({x:-21.84,y:-17.6+.38,z:0,h:-PI/2+.5,roll:.12});return true}
 function holdShoe(){if(!shoe)return;const t=Q.THEO;if(shoeInDoor()){shoe.gone=1;return}shoe.gone=t.gone||Q.DARIUS.sock!==1?1:0;const c=Math.cos(t.h),s=Math.sin(t.h),x=.31,y=.10;shoe.h=t.h;shoe.x=t.x+x*c+y*s;shoe.y=t.y-x*s+y*c;shoe.z=t.z+.86;shoe.v=0}
 function shortcut(){const D=Q.DARIUS;clock(15,45);return talk('shortcut',two(),{main:'DARIUS',cue:{'theo-knocks'(){for(let i=0;i<3;i++)$S.after(150+i*190,()=>{const s=sound();s&&s.step&&s.step('wood',1,0)})},'theo-opens'(){BACKSTAIR.unlock();open_=.001}},
   then:async()=>{if(has()&&!said('shortcut-book'))await talk('shortcut-book',{THEO:Q.THEO})}})}
 function quad(dt,p){clock(15,40);let t=null;const tr=Q.TRIPP,r=far2(p,tr.x,tr.y);
  // nobody walks through anybody
  for(const n of Y.chars)if(n!==p&&!n.gone&&!n.shoeOnly){const dx=p.x-n.x,dy=p.y-n.y,d=Math.hypot(dx,dy);if(d<.52&&d>1e-3){p.x+=dx/d*(.52-d);p.y+=dy/d*(.52-d)}}
  if($S.busy)return null;
  if(!said('chirp')){if(r<2.85){hush();clock(15,43);talk('chirp',reg())}else{if(r<6)wasNear=true;if(wasNear&&r>7&&!called){called=true;const l=DT.dialogue['chirp-call'][0];say(l.who,l.text)}}}
  else if(r<2)t=['Talk to the Regents',()=>again('chirp',reg())];
  const d=far2(p,Q.DARIUS.x,Q.DARIUS.y);
  if(!said('shortcut')){if(d<2.3)shortcut()}
  else if(!open_){if(d<1.6)t=['Talk to Darius',()=>talk([DT.repeat.shortcut[0]],{DARIUS:Q.DARIUS})];else if(far2(p,Q.THEO.x,Q.THEO.y)<1.5)t=has()&&!said('shortcut-book')?['Talk to Theo',()=>talk('shortcut-book',{THEO:Q.THEO})]:['Talk to Theo',()=>talk([DT.repeat.shortcut[1]],{THEO:Q.THEO})]}
  return t}

 // ---------- what he is after ----------
 function aim(a,p){const n=a.name;
  {const po=window.Play13&&Play13.objective&&Play13.objective(n);if(po&&!out)return po}   // activities: once free time is over (systems/play13.js), Room 207
  if(n==='wing'){const low=p.z<.7||W.LIB.inLib(p.x,p.y,p.z),lib=low&&inside(p);
   if(out&&!lib&&/barred|elliot|talk/.test(out.ph))return out.n>1&&!has()?['Wait at the library doors',null]:['Go back in, quietly',null];
   if(out)return ['Leave the library',lib?[DX(),DY(),2.6]:null,'Out'];
   if(has())return ['Head out to the quad',null];
   if(!said('lib-errand'))return ['Head downstairs to the quad',null];
   if(!lib)return low?['Fetch Miss Sinclair\u2019s essay from the library',[DX(),DY(),2.75],'Library']:['Fetch Miss Sinclair\u2019s essay from the library',null];
   if(!said('lib-finch'))return ['Ask at the front desk',[N.finch.x,N.finch.y,2.35],'Desk'];
   if(!said('lib-elliot'))return ['Look at the back of the library',[23.8,-18.3,2.1],'The back'];
   return ['Find shelf 822, up in the gallery',L.onGallery(p.x,p.y,p.z)?[L.book.at[0],L.book.at[1],L.book.at[2]+.45]:[25.2,-19.0,2.2],L.onGallery(p.x,p.y,p.z)?'822':'Up']}
  if(n==='yard'&&said('lib-errand')&&!has()&&!$S.flag('shortcut.back'))return ['Fetch Miss Sinclair\u2019s essay from the library',[20.2,0,3.4],'Library'];
  if(n==='yard')return $S.flag('shortcut.back')?['Get to Room 207',[-22,-17.6,2.7],'Back stair']:['Cross the quad to North Hall',null];
  if(n==='hall')return window.WhitJoin&&WhitJoin.on?null:['Go upstairs to Room 207',null];          // the hall dressed as Whitcombe (mischief, whitcombe/join.js) has its own
  return null}
 let shown='',night_=false;
 // the words at the top of the wing's screen (wing/director.js asks): [where, what next]
 function wing(p){if(!on()||!L)return null;const o=aim(scenes.wing,p),lib=L.inLib(p.x,p.y,p.z)&&p.y<DY();if(lib)return [L.onGallery(p.x,p.y,p.z)?'The gallery':'Teaching Wing \u00b7 ground floor',''];
  if(p.y<-2.4&&p.z<.6&&p.x>25.5)return ['Outside the library',said('lib-errand')&&!has()?'':null];return [null,said('lib-errand')&&!has()&&p.z<.55?'Library \u00b7 west doors to the quad':has()&&p.z<.55?'Exit through the west doors':null]}

 HOOKS.step.push((dt,a,p)=>{if(director.sat)return;const s=a.scene;
  if(!on()){if(tip||tipEl.style.opacity!=='0')showTip(null);mark(mk0);mark(mk1);if((bark.t>0||bark.q.length)&&!(home3&&home3.barked&&a.name==='yard'))hush();
   if(!director.day&&Q)clear_();if(!director.day){if($S.flag('lib.met'))sayElliot();if(!night_)evening()}return}
  Y=scenes.yard.scene;H=at('hall');if(H&&H.gone)H=null;people();pads();
  if(a.name!=='yard'&&scenes.yard.open.length)for(const n of Y.chars)if(n!==Y.player)Y.animate(n,dt);
  for(const k in Q){const n=Q[k];if(n.home!==undefined)n.h+=wrap(n.home-n.h)*ease(3,dt)}theo(dt);holdShoe();if(jamb)Hold.step(dt);stroll(dt,p);
  const cam=s.free?null:s.camera().eye;
  if(L){if(a.name==='wing')libDoors(dt,p,cam);walkersDone()}
  facing(dt,p,s);giveWay(p,s);stepBark(dt);passing(a,p);
  let t=null;if(!cardOpen){if(a.name==='wing')t=library(dt,p)||tucker(p);else if(a.name==='yard')t=quad(dt,p)}
  showTip(cardOpen?null:t);
  if(a.name==='wing'&&L){const w=L.inLib(p.x,p.y,p.z)&&p.y<DY()?'The library':W.GH&&W.GH.where(p)||W.CK&&W.CK.where(p)||'Main \u00b7 the tower stair',k=w+$S.time.label(),el=s.$('place');if(el.dataset.w!==k){el.dataset.w=k;el.innerHTML='<b>'+w+'</b><span id="floor"></span> \u00b7 Friday '+$S.time.label()}}
  const g=aim(a,p);if(g){if(g[0]!==shown||$S.mission._obj!==g[0]){shown=g[0];$S.mission.objective(g[0])}mark(mk0,a===active?g[1]:null,g[2])}else mark(mk0);
  if(a.name==='yard'){const D=Q.DARIUS,nh=far2(p,-22,0);if(!said('shortcut'))mark(mk1,[D.x,D.y,2.15],'Darius');else mark(mk1,[-22,0,3.1],'Main doors');
   s.$('goal').textContent='North Hall \u00b7 '+nh.toFixed(0)+' m';const w='<b>Redwood Academy</b>Main quad \u00b7 Friday '+$S.time.label();if(s.$('place').dataset.w!==w){s.$('place').dataset.w=w;s.$('place').innerHTML=w}}else mark(mk1)});
 // the evening: if he never ran the errand, the book has been brought to his room, and Charlie has texted about it. They came at 10:31, while the evening went by
 function evening(){night_=true;if(!DT||has()||stp()!=='room'&&stp()!=='hall')return;const id='elliot-left-a-book',L=DT.texts[id];if($S.phone.delivered(id))return;$S.after(900,()=>{L.forEach((m,i)=>{$S.phone.receive(m.from,m.text,{nosave:true,silent:i<L.length-1}).at=22*60+31});$S.flag('sms.'+id,L.length);$S.save()})}
 HOOKS.start.push(()=>{if($S.flag('lib.met'))sayElliot()});
 // ---------- 3:30 AM, back from Siberia (step service-entrance): what the afternoon and the night left in the quad (../props/things.py, ../props/hold.js) ----------
 // Darius's white shoe still in the service door, where Theo wedged it ("Service door. Darius's shoe's still in it."); the drainpipe off North Hall's wall,
 // on Mr. Briggs's shoulder in the quad (BRIGGS FOUND A DRAINPIPE ON THE LAWN; his barks, writing/friday-part-two "In passing", which until now never played)
 let home3=null;
 HOOKS.start.push(id=>{const Y=at('yard');if(id!=='service-entrance'||!Y||!globalThis.Hold||!globalThis.THINGS)return;const d=Hold.carDrawer(Y);if(jamb)jamb.hide();   // Theo has moved it from the green door to the service door
  home3={shoe:Hold.thing('shoe_white',d).put({x:-21.84,y:-13.3+.36,z:0,h:-PI/2+.5,roll:.12}),barked:0};
  if(Y.castLook){let l=null;try{l=Y.castLook('briggs')}catch(x){}if(l){const B=home3.briggs=Object.assign(Y.makeChar(-18.6,-9.4,-1.2,{...l,as:'briggs'}),{home:-1.2,clip:'idle',who:'BRIGGS'});Y.chars.push(B);
    home3.pipe=Hold.thing('drainpipe',d).hold(B,{grip:'shoulder',off:[.02,-.35,0],pitch:.12})}}
  Y.staticShadows()});
 HOOKS.step.push((dt,a,p)=>{if(!home3||a.name!=='yard')return;if(globalThis.Hold)Hold.step(dt);stepBark(dt);const B=home3.briggs;if(!B)return;
  // he looks up at the wall the pipe came off, and says so to nobody when Eli is near
  B.h+=wrap((far2(p,B.x,B.y)<6?Math.atan2(p.x-B.x,p.y-B.y):-1.2)-B.h)*ease(3,dt);
  if(!home3.barked&&!$S.busy&&far2(p,B.x,B.y)<6.5){home3.barked=1;const L=(globalThis.Sign13Data&&Sign13Data.barks.briggs_outside||{}).barks||[];L.forEach((l,i)=>say(l.who,l.text,i?1400:0))}});
 // saturday.js uses the same words on the screen, the same talks and the same manners
 const kit={host,said,again,talk,say,hush,showTip,mark,far2,ease,pads,stepBark,facing,giveWay,clock,get marks(){return [mk0,mk1]},get held(){return eDown},get talking(){return !!talking},get barking(){return bark.t>0||bark.q.length>0}};
 return {kit,wing,said,get people(){return Q},stroll,get npcs(){return N},get out(){return out},get outs(){return outs},get noise(){return noise},get door(){return doorL},get brought(){return brought},get tip(){return tip&&tip[0]},get card(){return !!cardOpen},get bark(){return sayEl.style.opacity==='1'?sayEl.textContent:''}}})();
window.Afternoon=Afternoon;
