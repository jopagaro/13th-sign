// what joins what, and what happens on the way from the desk to the Porsche
const $S=window.Sign13,PI=Math.PI,STEPS=['classroom','hall','room','sneak','courtyard','service-entrance','bed','sat-morning','sat-quad','sat-dusk','bt-card','bt-hanger','bt-carrow','bt-dressed','bt-out','sat-home','sat-bed','sun-wake','damage-control','sun-car-park','gates','late-for-class','class'];
$S.config.depth=1;$S.config.cards=false;$S.config.sceneUrl=s=>STEPS.includes(s.id)?('../opening/'+(location.pathname.endsWith('/The-13th-Sign-Schoolwalk.html')?'The-13th-Sign-Schoolwalk.html':'The-13th-Sign-Opening.html')):s.scene;
const unzip=async s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
const sound=()=>window.Sound13,scene13=(n,o)=>{const s=sound();if(s)s.scene(n,o)},doorSound=(how,o)=>{const s=sound();s&&s.door&&s.door(how,o)},stp=()=>$S.mission.here&&$S.mission.step()?$S.mission.step().id:'';
const at=n=>scenes[n]&&scenes[n].scene,far=(p,q)=>Math.hypot(p.x-q[0],p.y-q[1]);
const schoolwalk=typeof installSchoolwalk==='function';
// what other files add to the walk (afternoon.js, backstair/join.js): connect(leaf, id) once the doors are hung, start(id) when the picture comes up,
// step(dt, env, player) every frame, crossed(doorway, from, to) at a doorway (return true and nothing else is done there)
const HOOKS={connect:[],start:[],step:[],crossed:[]};
const D={},CRANE=3.4;                                         // the three doors: en (English), r7 (Room 207), out (the front doors)
const director={lapse:0,day:true,
 goal:()=>$S.goal(),
 // ---------- through a doorway
 crossed(d,from,to){const n=to.name;
  for(const f of HOOKS.crossed)if(f(d,from,to))return;
  if(schoolwalk&&schoolwalkCrossed(d,from,to))return;
  if(this.home){
   if(n==='room'){scene13('dorm-night',{fade:2});if(stp()==='service-entrance')$S.goal();bedtime.enter()}
   if(n==='hall'){scene13('dorm-hall',{fade:2});if(stp()==='service-entrance')$S.mission.objective('Get up to Room 207')}
   if(n==='yard'){scene13('campus-night',{fade:2});if(stp()==='service-entrance')$S.mission.objective(null)}
   return
  }
  if(d.name==='en'&&n==='hall'){if(stp()==='classroom')$S.goal();scene13('dorm-hall',{fade:3})}
  if(d.name==='207'&&n==='room'){if(this.day){scene13('dorm-night',{fade:3});if(stp()==='hall'){$S.flag('in207',1);$S.mission.objective('Get some rest');$S.save()}}}
  if(d.name==='207'&&n==='hall'&&!this.day)scene13('dorm-hall',{fade:2});
  if(d.name==='out'&&n==='yard')this.outside();
  if(d.name==='out'&&n==='hall')scene13('dorm-hall',{fade:2})},
 outside(){scene13('campus-night',{fade:2.5});if(this.told)return;this.told=1;const T=Sign13Data.texts;for(const t of PACK.yardWords)T[t.id]=T[t.id]||t.messages;$S.after(2500,()=>$S.phone.receiveScript('charlie-which-one'))},
 // ---------- the evening goes by: he sits down on his bed, and in seven seconds the light goes from half past three to 10:38
 // He finds his own way there: the player presses E anywhere in the room, or leaves keys and mouse alone for twenty seconds. A movement key on the way there stops him at once
 sit(){const R=scenes.room,s=R.scene,p=s.player;R.sit=true;this.way=wayTo(s,[p.x,p.y],s.STAND);this.seat=0;this.seated=0;this.lapse=0;this.quick=0;this.let=0;s.$('tip').style.opacity=0},
 sitting(dt,move){const R=scenes.room,s=R.scene,p=s.player,A=s.STAND,B=s.seatAt;
  // once he has seen the evening go by, it can be hurried along
  const q=this.seat&&this.lapse<1&&seen();if(q&&s.keys.use)this.quick=1;
  if(this.seat<1&&move&&this.let){R.sit=false;touched=performance.now();return}if(!move)this.let=1;
  if(this.seat<1){const g=this.way[0],dx=g[0]-p.x,dy=g[1]-p.y,d=Math.hypot(dx,dy),end=this.way.length<2,top=end?Math.max(.45,Math.min(1.35,d*2.4)):1.35;p.v+=(top-p.v)*(1-Math.exp(-6*dt));const m=Math.min(d,p.v*dt);
   if(d>1e-4){p.x+=dx/d*m;p.y+=dy/d*m}p.vx=p.vy=0;if(d>.25||!end)p.h+=wrap(Math.atan2(dx,dy)-p.h)*(1-Math.exp(-9*dt));else p.h+=wrap(PI/2-p.h)*(1-Math.exp(-7*dt));
   if(d<(end?.02:.16)){this.way.shift();if(end)this.seat=1}return}
  p.v=p.vx=p.vy=0;p.h+=wrap(PI/2-p.h)*(1-Math.exp(-8*dt));
  if(this.seated<1){this.seated=Math.min(1,this.seated+dt/.95);const k=1-this.seated,e=smooth(.1,1,k);p.x=B[0]+(A[0]-B[0])*e;p.y=B[1]+(A[1]-B[1])*e;p.mixk=smooth(0,.85,k);s.rise=k;return}
  p.x=B[0];p.y=B[1];
  if(D.r7&&D.r7.d.isOpen&&!bedtime.on){D.r7.swing(0);return}
  if(this.home||this.satEnd){if(!this.ending){this.ending=true;if(this.satEnd)SatEnd.lightsOut();else bedtime.lightsOut()}return}
  // the light itself
  this.from??=Math.max(15.5,Math.min(22.5,$S.time.get()/60));this.lapse=Math.min(1,this.lapse+dt/(this.quick?.9:7.2));const k=this.lapse,e=k*k*(3-2*k),h=this.from+(22.6334-this.from)*e;R.hour=h;R.mate=smooth(17.9,18.6,h);
  const now=Math.floor(h*60+1e-6);if(now!==$S.time.get()&&stp()==='hall')$S.time.set(now);s.$('now').textContent=$S.time.label();const c=document.querySelector('.s13-card .c');if(this.card&&c)c.textContent=$S.time.label();
  if(k>.5&&!this.card){this.card=1;$S.ui.card({date:$S.time.dateLabel(),title:'Lodge Gate',sub:$S.time.label()},4700)}
  if(k>=1){try{localStorage.setItem('s13-evening','1')}catch(x){}R.sit=false;s.rise=0;this.night();$S.goal()}},
 // North Hall changes over while his door is shut
 night(){if(!this.day)return;this.day=false;const H=at('hall'),R=scenes.room;R.hour=22.6334;R.mate=1;if(H){H.MODE=H.NIGHT;H.MODE.setup();H.state='play';H.place(.6,32.5,-PI/2,-PI/2);this.rehearse=40;scenes.hall.look={eye:[1.2,32.5,1.6],at:[0,30,1.5],fov:.95};scenes.hall.pre=8}},
 // what the room's door and bed do
 room(dt,pad){const R=scenes.room,s=R.scene,p=s.player,$=s.$,st=stp();$('now').textContent=$S.time.label();let t='',act=null,key=true;
  if(this.home||this.satEnd){if(!R.sit&&!$S.busy&&!bedtime.on&&!this.hushed&&far(p,s.doorAt)>1){t='Get into bed';act=()=>this.sit()}}
  else if(R.sit){if(this.seated===1&&!this.quick&&this.lapse<.85&&seen())t='Skip'}
  else if(st==='hall'&&this.day&&!$S.busy){const [gone]=D.r7.d.isOpen?D.r7.d.local(R,p.x,p.y):[-9];if(gone<-1){t='Sit on your bed';act=()=>this.sit();if(p.v>.1)touched=performance.now();if(performance.now()-touched>2e4&&!(window.Play13&&Play13.holdBed&&Play13.holdBed()))act()}}
  else if(!this.day&&!D.r7.to&&far(p,s.doorAt)<1.15){if(st==='room'&&!$S.phone.delivered('vera-gates')){key=false;t=s.texting()?'Not yet. She is still texting':'Not yet. She has not texted'}else{t='Slip out';act=()=>this.slipOut()}}
  const el=$('tip');if(t){const h=(key?'<b>'+(pad?'A':'E')+'</b>':'')+t;if(el.dataset.t!==h){el.dataset.t=h;el.innerHTML=h}}el.style.opacity=t?1:0;if(act&&s.keys.use)act()},
 slipOut(){const H=at('hall');if(stp()==='room')$S.goal();H.MODE.start();H.state='play';D.r7.swing(1);doorSound('open',{gain:.45})},
 // down the stairs: nobody is after him any more, and there is no going back up
 stairs(){const H=at('hall');if(H.MODE!==H.NIGHT)return;H.hush();H.MODE=H.OUTSIDE;H.STAIRUP[2]=-4.06;for(const n of [H.NIGHT.she,H.NIGHT.ash])n.v=0;const $=H.$;$('eye').style.opacity=0;if(stp()==='sneak')$S.goal();this.down=0;
  const z=scenes.room;if(z){D.r7.swing(0);this.drop=z}},
 // ---------- in the Porsche, the lamps on: the camera rises off the car and over the car park wall until the clock tower stands lit above the roofs,
 // which is where the race's first picture is taken from (OPEN in ../routes/keep-up/build.js). Then the page hands over, and that picture comes up through this one
 crane(dt){const a=active;if(!a||a.name!=='yard'||this.home)return;const s=a.scene,C=s.CAR,p=s.player;
  if(!C||s.state!=='enter'||C.state!=='seated'||C.t<1.1)return;
  if(!this.cr){const c=C.camera()||s.camera();this.cr={t:0,e0:c.eye.slice(),a0:c.at.slice(),f0:c.fov||.95,e1:[-3.6,-55.5,15.6],a1:[11.5,0,9.6]}}
  const c=this.cr;c.t+=dt;const k=smooth(0,CRANE,c.t),m=(u,v)=>u.map((x,i)=>x+(v[i]-x)*k),car=[p.x+.3,p.y,.8];
  // it keeps the car in view as it goes up, then lifts its eyes over the roofs to the clock
  const eye=m(c.e0,c.e1),to=(q,r)=>{const v=q.map((x,i)=>x-r[i]),l=Math.hypot(...v);return v.map(x=>x/l)},h=smooth(0,.3,k),g=smooth(.34,1,k),d0=to(c.a0.map((x,i)=>x+(car[i]-x)*h),eye),d1=to(c.a1,eye);
  s.free={eye,at:eye.map((x,i)=>x+(d0[i]+(d1[i]-d0[i])*g)*20),fov:c.f0+(.64-c.f0)*k}},
 // while people talk, and while he gets into the car, the words round the edge of the screen go
 quiet(){const y=active.name==='yard'&&active.scene.CAR,q=!!(this.hushed||$S.dialogue.active||y&&y.busy||bedtime.on);if(q!==this.still){this.still=q;document.documentElement.classList.toggle('s13-still',q)}},
 craning(){return !this.home&&!(this.cr&&this.cr.t>=CRANE+.25)},
 // skip-onfoot: from E at the Porsche to the race page (the walk to the door, the get-in clip, the crane) is a cutscene: a tap of Esc runs the car's own steps
 // to the end (he sits as he does when it plays), puts the crane at its last picture, and the page hands over as it does after the crane (Sunday: its drive, sunday.js)
 carCut(){const a=active,s=a&&a.name==='yard'&&a.scene,C=s&&s.CAR,live=!!(C&&C.busy&&s.state==='enter'&&!this.home&&!this.mon&&(this.sun?!(this.cr&&this.cr.t>=99):this.craning()));
  if(live&&!this.carCs)this.carCs=$S.cutscene.begin({label:'into-the-car',skip:()=>{const p=s.player;for(let i=0;i<6&&C.state!=='seated';i++)C.update(4,p,false);C.update(2,p,false);
    if(this.sun){if(window.Sunday){Sunday.startDrive();const d=Sunday.driving;if(d)d.t=Math.max(d.t,7.3)}return}
    this.crane(0);if(this.cr){this.cr.t=CRANE+.3;this.crane(0)}}});
  else if(!live&&this.carCs){this.carCs.end();this.carCs=null}
  // the evening going by on his bed (sitting): Esc hurries it as E does once it has been seen; the light still runs to 10:38 and the step still ends
  const R=scenes.room,ev=!!(R&&R.sit&&this.seat&&this.lapse<1&&!this.home&&!this.satEnd);
  if(ev&&!this.evCs)this.evCs=$S.cutscene.begin({label:'evening',skip:h=>{this.quick=1;h.end()}});else if(!ev&&this.evCs){this.evCs.end();this.evCs=null}},
 // ---------- every frame
 step(dt){this.crane(dt);this.carCut();bedtime.step(dt);this.quiet();const Yc=at('yard');if(Yc&&Yc.setHands)Yc.setHands(($S.time.get()%1440+1440)%1440/60);   // the tower clock reads the story's clock
  if(active&&active.name==='yard'&&(!this.day||this.home)){const el=active.scene.$('place'),w='<b>Redwood Academy</b>'+yardWhere(active.scene.player)+' \u00b7 '+(this.home||this.satEnd?'':'Friday ')+$S.time.label();if(el&&el.dataset.w!==w){el.dataset.w=w;el.innerHTML=w}}   // at night the words follow him through the archif(this.rehearse>0){this.rehearse--;at('hall').update(1/60)}       // the guards' first steps, before anybody can see them
  const a=active,s=a.scene,p=s.player,cam=s.free?null:s.camera().eye;
  for(const f of HOOKS.step)f(dt,a,p);
  if(schoolwalk&&schoolwalkStep(a,p))return;
  // a door shuts once he and the camera are well through it, and opens again if he turns back while it is still closing
  for(const k in D){const o=D[k],d=o.d;if(!d.isOpen||!cam||k==='r7'&&bedtime.on||d.a.env!==a&&d.b.env!==a)continue;const [ds,dt_]=d.local(a,p.x,p.y),[cs]=d.local(a,cam[0],cam[1]),r=Math.hypot(ds,dt_);
   const left=this.bt?BlackTie.left(k,a):this.sun?Sunday.left(k,a):this.home||this.satEnd?(k!=='r7'?a.name==='hall':a.name==='room'):k==='en'?a.name==='hall':k==='out'?a.name==='yard':this.day&&!this.sat?a.name==='room':a.name==='hall';
   let shut=!!(o.to&&left&&r>1.75||d.shut&&r>1.15);
   // the camera comes in after him, but while it would stand too close behind him there it stays in the doorway
   if(shut&&!d.shut&&r<3.4){d.shut=true;const c=a.scene.camera().eye;d.shut=false;if(Math.hypot(c[0]-p.x,c[1]-p.y)<1.9)shut=false}
   if(shut!==d.shut)glide(()=>d.shut=shut);
   if(o.to&&left&&r>1.75&&cs<-.25&&!drift){o.swing(0);doorSound('close',{gain:.4})}else if(!o.to&&r<1.15&&o.a>.15){d.shut=false;o.swing(1)}}
  // scenes he has finished with give their memory back, one at a time, when their door is shut
  if(scenes.classroom&&a.name!=='classroom'&&!this.mon&&!D.en.d.isOpen){const z=scenes.classroom;delete D.en;freeScene(z)}
  else if(this.drop&&!D.r7.d.isOpen){const z=this.drop;this.drop=null;delete D.r7;freeScene(z)}
  else if(this.home&&a.name==='yard'){
   if(!this.greeted&&(!s.CAR||!s.CAR.busy)&&!$S.busy){this.greeted=true;$S.dialogue.play('yard').then(()=>{this.theoGo=1;$S.phone.receiveScript('charlie-not-briggs')})}
   // Theo got back first, by his shortcut and through the pond: he waits by the car, wet, and comes in behind him (once the outfits have come in)
   // he waits while Eli gets out, walks up to him, and after the talk comes in a few steps behind
   if(!this.theo&&s.castLook){let l=null;try{l=s.castLook('theo_night')}catch(x){}if(l){this.theo=Object.assign(s.makeChar(-7.6,-44.2,-2.4,{...l,as:'theo'}),{home:-2.4,clip:'stand',who:'THEO'});s.chars.push(this.theo)}}
   const T=this.theo;if(T&&!T.gone){const dx=p.x-T.x,dy=p.y-T.y,d=Math.hypot(dx,dy),want=Math.atan2(dx,dy),turn=((want-T.h+3*PI)%(2*PI))-PI;T.h+=Math.max(-3.5*dt,Math.min(3.5*dt,turn));T.home=T.h;
    const stop=this.theoGo?(window.Sneak&&Sneak.on?1e9:2.4):1.7,v=(!s.CAR||!s.CAR.busy)&&d>stop?Math.min(1.7,(d-stop+.2)*1.6):0;T.v+=(v-T.v)*Math.min(1,dt*5);T.x+=Math.sin(T.h)*T.v*dt;T.y+=Math.cos(T.h)*T.v*dt}
   for(const o of [D.service,D.out]){
    const r=far(p,[o.d.b.x,o.d.b.y]);
    if(r>4&&o.to)o.swing(0);
    if(r<3.2&&!a.open.length){o.swing(1);doorSound('open',{heavy:o===D.out,gain:.6})}
   }
  }
  else if(a.name==='yard'&&!this.bt&&!this.satEnd&&scenes.hall&&D.out&&!D.out.d.isOpen&&r_(a,p)>4){delete D.out;freeScene(scenes.hall)}
  if(a.name==='hall'){if(this.theo)this.theo.gone=1;const low=p.z<-1.6;if(this.low!==low){this.low=low;const f=s.$('floor');if(f)f.textContent=low?'ground floor':'second floor'}
   // the quad's working pictures are made while he is on the lower stairs; its doors open as he comes up to them
   if(s.MODE===s.OUTSIDE&&scenes.yard){if(this.down<1&&p.z<-1.2){this.down=1;prepareYard()}
    const q=D.out;if(this.down&&!q.to&&!D.r7&&far(p,[s.OUTX,s.YE])<2.9&&p.v>.2){q.swing(1);doorSound('open',{heavy:true,gain:.6})}}}}};
let touched=0;for(const t of ['keydown','pointermove','pointerdown','wheel'])addEventListener(t,()=>touched=performance.now(),true);
const seen=()=>{try{return localStorage.getItem('s13-evening')==='1'}catch(x){return false}};
// a way round the furniture: steps of 12 cm on a grid, then only the corners that matter
function wayTo(s,a,b){const g=.12,ok=(x,y)=>s.AREAS[0][0]<=x&&x<=s.AREAS[0][2]&&s.AREAS[0][1]<=y&&y<=s.AREAS[0][3]&&!s.BOXES.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]),key=(i,j)=>i*1000+j,at=k=>[b[0]+(Math.floor(k/1000)-500)*g,b[1]+(k%1000-500)*g],
  clear=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.04);for(let i=1;i<n;i++)if(!ok(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n))return false;return true};
 if(clear(a,b))return [b];const from=new Map([[key(500,500),0]]),Q=[key(500,500)];let end=0;                          // outwards from the bed until he can be reached
 for(let h=0;h<Q.length&&!end;h++){const k=Q[h],[x,y]=at(k);if(Math.hypot(x-a[0],y-a[1])<.5&&clear(a,[x,y])){end=k;break}for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=k+i*1000+j;if(!from.has(n)&&ok(...at(n))){from.set(n,k);Q.push(n)}}}
 if(!end)return [b];const P=[];for(let k=end;k;k=from.get(k))P.push(at(k));P.push(b);const out=[];let p=a;while(P.length){let i=P.length-1;while(i>0&&!clear(p,P[i]))i--;p=P[i];out.push(p);P.splice(0,i+1)}return out}
const r_=(a,p)=>Math.hypot(p.x+22,p.y);
// the quad is y -20..20; the gatehouse arch, then student parking down to the Lodge Gate (courtyard/layout.js)
const yardWhere=p=>p.y<-24?'Student car park':'Main quad';
// the courtyard's render targets, made before its door opens (see picture())
function prepareYard(){const y=scenes.yard;y.look={eye:[-19,0,1.6],at:[-18,0,1.6],fov:.95};y.pre=3}
(async()=>{const Z=PACK.zip,t0=performance.now();
 // who and when: the save (or the address) says where he is. The card stands on black while the place is made ready
 $S.boot({manual:true,fadeIn:false});if(!$S.join.arriving)$S.ui.fade(true,0);   // transitions: a join's held picture (or the app's live one) covers the load, no black
 if(!$S.mission.here){const cur=$S.mission.step();if(cur&&!$S.state.finished&&!STEPS.includes(cur.id)){$S.go();return}$S.mission.start('friday')}
 const st=$S.mission.step(),id=st.id,in207=id==='hall'&&$S.flag('in207'),skipCard=st.nocard&&st.nocard($S);
 const satEnd=id==='sat-home'||id==='sat-bed';if(satEnd&&$S.time.get()<2*1440)$S.time.set(2*1440+$S.time.get()%1440);   // past midnight it is Sunday by the clock (as on Virgo's page)
 const mon=id==='gates'||id==='late-for-class'||id==='class';if(mon&&$S.time.get()<3*1440)$S.time.set(3*1440+$S.time.get()%1440);   // Monday morning (monday.js)
 const bt=id.startsWith('bt-')||id==='sat-dusk',sat=id.startsWith('sat-')||bt,sun=id.startsWith('sun-')||id==='damage-control',card={date:$S.time.dateLabel(),title:mon?st.title:sun?(id==='sun-wake'?st.title:st.place):id==='classroom'||id==='room'||id==='sat-morning'||id==='bt-card'?st.title:id==='courtyard'||id==='sat-quad'||id==='bt-carrow'?'The quad':id==='bt-hanger'||id==='bt-dressed'||id==='bt-out'||id==='sat-bed'?'Room 207':id==='service-entrance'||id==='sat-home'||id==='sat-dusk'?'Redwood Academy':schoolwalk&&id==='hall'&&!in207?'Teaching Wing':'North Hall',sub:$S.time.label()};if(!$S.join.arriving)$S.ui.card(card,6e5);
 await new Promise(r=>setTimeout(r,480));
 SHARED.bin=await unzip(Z.bin);SHARED.anim=await unzip(Z.anim);SHARED.info=PACK.info;const im=SHARED.img=new Image;im.src=PACK.atlas;await im.decode();PACK.atlas=null;
 if(PACK.people)await People.load(PACK.people,Z,unzip);
 const vera=PACK.people?.vera;
 if(vera){vera.bin=await unzip(Z.vbin);vera.anim=await unzip(Z.vanim);if(Z.vmorph)vera.morph=await unzip(Z.vmorph)}
 const hero=()=>({info:SHARED.info,bin:SHARED.bin,anim:SHARED.anim,...(window.People?{eli:People.data}:{})});
 const cast=window.People?People.cast:{};
 const need={classroom:['classroom','hall','room','yard'],hall:['hall','room','yard'],room:['hall','room','yard'],sneak:['hall','yard'],courtyard:['yard'],'service-entrance':['hall','room','yard'],bed:['room'],'sat-morning':['wing','hall','room','yard'],'sat-quad':['yard'],'sat-dusk':['wing','hall','room','yard'],'bt-card':['hall','room','yard'],'bt-hanger':['hall','room','yard'],'bt-carrow':['hall','room','yard'],'bt-dressed':['hall','room','yard'],'bt-out':['hall','room','yard'],'sat-home':['hall','room','yard'],'sat-bed':['room'],'sun-wake':['hall','room','yard','office'],'damage-control':['yard','office'],'sun-car-park':['yard'],gates:['classroom','wing','yard'],'late-for-class':['classroom'],class:['classroom']}[id],made=[];
 if(schoolwalk&&['classroom','hall'].includes(id)&&!in207)need.splice(1,0,'wing');
 const times=window.times={unpack:performance.now()-t0};preMark('unpacked');
 if(need.includes('hall')){const H=PACK.hall;H.props.bin=await unzip(Z.pack);H.props.more[0].bin=await unzip(Z.art);if(Z.wbin){H.women.bin=await unzip(Z.wbin);H.women.anim=await unzip(Z.wanim)}makeScene('hall',{...hero(),...H,...cast},{WRITING:PACK.hallWords})}
 if(need.includes('classroom')){makeScene('classroom',{...hero(),...cast,...(vera?{women:vera}:{})});if(mon)scenes.classroom.monday=1}if(need.includes('room'))makeScene('room',{...hero(),...cast});if(need.includes('office'))makeScene('office',{...hero(),...cast});   // Pembroke's office (sunday.js)
 if(need.includes('yard')){const Y=PACK.yard;for(const k in Y.cars)Y.cars[k].bin=await unzip(Y.cars[k].bin);if(Y.car)Y.car=await unzip(Y.car);makeScene('yard',{...hero(),...Y,...(id==='classroom'||id==='hall'||id==='service-entrance'||id==='room'||id==='sneak'||id==='courtyard'||sat||sun||mon?cast:{}),...(sun&&vera?{women:vera}:{})});if(sun)scenes.yard.sunday=1;if(mon)scenes.yard.monday=1}   // coming home Theo waits in the car park; the hall holds the same set, so it costs nothing
 if(need.includes('wing')&&!need.includes('hall')){const H=PACK.hall;H.props.bin=await unzip(Z.pack);H.props.more[0].bin=await unzip(Z.art)}   // the wing's furniture is the hall's (Monday: the wing without the hall)
 if(need.includes('wing'))await installSchoolwalk(hero,PACK,Z);
 PACK.zip=PACK.hall=PACK.yard=PACK.people=null;
 for(const n of need){scenes[n].home=id==='service-entrance'||id==='sat-home';preMark('s0_'+n);await startScene(scenes[n]);preMark('s1_'+n);if(AHEAD()){await settle();preMark('s2_'+n)}made.push(scenes[n]);times[n]=scenes[n].ms|0;await new Promise(r=>setTimeout(r,0))}
 SHARED.img=null;SHARED.bin=null;SHARED.anim=null;if(window.People)People.data=People.cast=People.night=People.tux=null;
 const C=at('classroom'),H=at('hall'),R=at('room'),Y=at('yard');preMark('doors0');
 if(H){H.ENV.lampK=(i,e)=>i<H.LOW0?1-smooth(-5.5,-8.5,e[1]):e[1]<.2?1:smooth(-2.2,-3.6,e[0])*smooth(4.6,3.2,e[1]);H.ENV.stairs=()=>director.stairs();H.ENV.is207=()=>!!(D.r7&&D.r7.to)||scenes.hall.open.some(d=>d.name==='207');
  H.ENV.open207=()=>{if(Object.values(D).some(o=>o.d.isOpen))return;D.r7.swing(1);doorSound('open',{gain:.6})}}
 if(R){scenes.room.tail=(dt,pad)=>director.room(dt,pad);scenes.room.sitting=(dt,move)=>director.sitting(dt,move)}
 const leaf=(env,v,h,o)=>{const l=new Leaf(GL,v,h,o);env.leaves.push(l);v.length=0;return l};
 if(C&&at('wing'))connectClassroom(C,leaf);
 else if(C&&H)D.en=door(doorway('en',{env:scenes.classroom,x:C.DOORX,y:-.2,z:0,h:PI},{env:scenes.hall,x:H.CX1,y:H.ENG,z:H.FL,h:-PI/2},{top:2.15}),leaf(scenes.classroom,C.LEAF,[C.DOORX+C.DOORW,0],-PI/2),leaf(scenes.hall,H.LEAFE,[H.CX1+.2,H.ENG-.46],-PI/2));
 else if(C)leaf(scenes.classroom,C.LEAF,[C.DOORX+C.DOORW,0],-PI/2);          // Room 12 alone (monday.js): its back door shut
 if(!C&&at('wing'))leaf(scenes.wing,at('wing').LEAF,[at('wing').DOOR12+.455,at('wing').CY1+.2],-PI/2);          // Room 12 stays shut behind him
 if(H&&(!C||at('wing')))leaf(scenes.hall,H.LEAFE,[H.CX1+.2,H.ENG-.46],-PI/2);
 if(H&&R)D.r7=door(doorway('207',{env:scenes.hall,x:H.DW+.16,y:32.5,h:PI/2},{env:scenes.room,x:4.1,y:5.5,h:PI}),leaf(scenes.hall,H.LEAF,[H.DW+.155,32.955],1.75),leaf(scenes.room,R.LEAF,[4.555,5.5],1.75));
 else if(H)leaf(scenes.hall,H.LEAF,[H.DW+.155,32.955],1.75);
 if(H&&Y){const x0=H.OUTX-H.OUTW,x1=H.OUTX+H.OUTW,la=leaf(scenes.hall,H.LEAFL,[x0,H.YE-.15],PI/2*.97),lb=leaf(scenes.hall,H.LEAFR,[x1,H.YE-.15],-PI/2*.97);D.out=door(doorway('out',{env:scenes.hall,x:H.OUTX,y:H.YE,z:H.FL,h:PI},{env:scenes.yard,x:-22,y:0,z:0,h:PI/2},{half:H.OUTW,top:H.OUTH}),la,lb,{time:1.1,walk:.65})}
 if(at('wing'))connectSchoolCampus(leaf);
 for(const f of HOOKS.connect)f(leaf,id);
 if(id==='service-entrance'||id==='sat-home'){
  const panel=leaf(scenes.hall,H.LEAFS,[H.CX0+.065,H.SIDEY-H.SIDEW],-PI/2);
  D.service=door(doorway('service',
   {env:scenes.hall,x:H.CX0,y:H.SIDEY,z:H.FL,h:-PI/2},
   {env:scenes.yard,x:-22,y:-13.3,z:0,h:PI/2},
   {half:H.SIDEW,top:H.SIDEH}),panel,panel);
 }
 // where he is
 director.home=id==='service-entrance'||id==='bed';director.satEnd=satEnd;const night=director.home||satEnd||id==='room'||id==='sneak'||id==='courtyard';director.day=!night;director.sat=sat;director.bt=bt;director.sun=sun;director.mon=mon;
 if(H){H.MODE=H.NIGHT;H.MODE.setup();H.state='play';H.place(.6,32.5,-PI/2,-PI/2);H.MODE.back();for(let i=0;i<40;i++)H.update(1/60);H.hush();H.place(0,30,0,0);preMark('wh0');if(AHEAD())await warmSoft([scenes.hall]);else warm([scenes.hall]);preMark('wh1');if(!night){H.MODE=H.AFTERNOON;H.MODE.setup()}H.state='play'}
 if(R){R.reset();R.rise=1;R.player.mixk=1;if(!night){scenes.room.hour=15.5;scenes.room.mate=0}$now(R)}
 if(Y){Y.reset();Y.ENV.stay=()=>director.craning()}
 if(Y&&Y.setWet)Y.setWet(id==='service-entrance'||satEnd?1:0)   // the car park is dry at 11 PM, as the race leaves it, and in puddles at 3:30 AM (the story: it rained after midnight)
 preMark('warm0');if(AHEAD())await warmSoft(made);else warm(made);preMark('warm1');   // hitch: opened ahead, a draw at a time (shell.js)
 if(need.includes('hall'))times.ms=+(AHEAD()?await measureSoft([['classroom',null],['hall',{eye:[.3,9,1.6],at:[0,30,1.4],fov:.95}],['room',{eye:[4.1,.8,1.6],at:[4.1,5,1.2],fov:.95}]]):measure([['classroom',null],['hall',{eye:[.3,9,1.6],at:[0,30,1.4],fov:.95}],['room',{eye:[4.1,.8,1.6],at:[4.1,5,1.2],fov:.95}]])).toFixed(1);times.q=+quality.toFixed(2);preMark('measured');
 if(id==='service-entrance'){
  rounds(H);active=scenes.yard;Y.ENV.home=true;Y.reset();
  Y.$('place').innerHTML='<b>Redwood Academy</b>Main quad · '+$S.time.label();
  Object.assign(Y.player,{x:-10.7,y:-47.1,h:.5});Y.cam={camX:-10.7,camY:-47.1,camYaw:.5};
  if(Y.CAR){const C=Y.CAR;C.sit(Y.player);C.getOut(Y.player);C.lit.head=C.lit.tail=0;for(const l of C.lights)if(l.k!=='dome')l.i=0;for(const g of C.glows)g.c.fill(0)}   // the race put his lamps out 30 m short of the Lodge Gate: they stay out
  scene13('campus-night',{fade:2})
 }
 else if(id==='bed'){active=scenes.room;R.reset();bedtime.enter();scene13('dorm-night',{fade:2})}
 else if(id==='classroom'){active=scenes.classroom;D.en.a=D.en.la.a=D.en.lb.a=1;D.en.to=1;D.en.d.set(true);C.ENV.story()}
 else if(in207){active=scenes.room;Object.assign(R.player,{x:4.1,y:4.5,h:PI});R.cam={camX:4.1,camY:4.5,camZ:0,camYaw:PI,camPitch:.1};$S.mission.objective('Get some rest');scene13('dorm-night',{fade:2})}
 else if(id==='hall'&&at('wing')){active=scenes.wing;active.scene.place(active.scene.DOOR12-.4,5.75,active.scene.Z3,-PI/2);   // out of Room 12 and turned right, west along the corridor to the stair: facing the corridor's south wall put the camera in the doorway behind him
  $S.mission.objective('Head downstairs to the quad')}
 else if(id==='hall'){active=scenes.hall;H.place(H.CX1-.75,H.ENG,-PI/2,-PI/2);scene13('dorm-hall',{fade:2})}
 else if(id==='room'){active=scenes.room;R.reset()}
 else if(id==='sneak'){active=scenes.hall;H.MODE.start()}
 else if(sun)active=Sunday.begin(id)
 else if(mon)active=Monday.begin(id)
 else if(satEnd)active=SatEnd.begin(id)
 else if(bt)active=BlackTie.begin(id)
 else if(sat)active=Saturday.begin(id)
 else{active=scenes.yard;Y.reset();director.outside()}
 for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;
 last=performance.now();requestAnimationFrame(loop);times.all=performance.now()-t0;window.ready=true;
 $S.manual=false;$S.ui.card(card,skipCard?50:1500);setTimeout(()=>$S.ui.fade(false),120);if(st.onEnter)st.onEnter($S,{first:$S.state.entered!==id});for(const f of HOOKS.start)f(id)})().catch(e=>{console.error(e.stack||e);window.ready='failed '+e.message});
function $now(R){R.$('place').innerHTML='<b>Room 207</b>North Hall \u00b7 <span id="now"></span>'}
