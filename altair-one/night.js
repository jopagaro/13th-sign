// Altair, outside and in: what joins the two scenes, and what happens between the Porsche, the bar and the cars again
const $S=window.Sign13,PI=Math.PI,STEPS=['altair-street','altair','leaving'],HERE='../altair-one/The-13th-Sign-Altair-One.html';
$S.config.depth=1;$S.config.cards=false;$S.config.sceneUrl=s=>STEPS.includes(s.id)?HERE:s.scene;
for(const n of ['FRIEND','HER FRIEND'])((window.Sign13Data||{}).speakers||{})[n]={color:'#b9c2d6'};
const unzip=async s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
const run=()=>$S.mission.here,stp=()=>run()&&$S.mission.step()?$S.mission.step().id:'',snd=()=>window.Sound13,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),tip=document.getElementById('tip');
const words=id=>((window.Sign13Data||{}).dialogue||{})[id],ease=(k,dt)=>1-Math.exp(-k*dt),dist=(p,x,y)=>Math.hypot(p.x-x,p.y-y);
// is there a step of its own for the way home (systems/friday.js, 'leaving')?
const hasLeaving=()=>{const s=$S.mission.find&&$S.mission.find('leaving');return !!s&&!s.off};
let D,dw,S,C,street,club,ELI;                        // the door, its doorway, the two scenes and their stages; Eli's actor (../opening/people/actor.js)
// the talking camera (frame.js), in whichever scene he is
const T=TalkCam({clear:(x,y,z)=>active.scene.inC0(x,y,z)&&active.clear(x,y,z),people:()=>active.scene.chars.filter(c=>!c.off)});
const director={met:false,out:false,
 // ---------- through the doorway
 crossed(d,from,to){ELI.cross(d,from);if(to===club){if(stp()==='altair-street')$S.goal();C.$('place').lastChild.textContent='Port Aurelia \u00b7 '+(run()?$S.time.label():'23:24')}
  else if(this.met&&!this.out){this.out=true;if(run()){if(stp()==='altair'&&hasLeaving())$S.goal();else $S.flag('altair.out',1);$S.save();S.$('place').lastChild.textContent='Downtown Port Aurelia \u00b7 Friday \u00b7 '+$S.time.label()}}
  const s=snd();if(s){s.scene(to===club?'altair-corridor':'altair-street',{intro:false,fade:1.2});this.hear(9)}},
 // ---------- his hand on the door. From the street he steps beside the pull, draws the leaf toward him and lets go of it half way; from inside he leans on it and goes
 press(){const s=active.scene;if(this.act||s.state!=='play'||run()&&$S.busy)return;const w=this.offer();if(w)w[1]()},
 // what E does here: [words, deed]
 offer(){const s=active.scene,p=s.player;if(this.act||s.talk)return null;
  const fv=run()&&globalThis.Sign13Favours&&Sign13Favours.near('altair',p,{DOORMAN:active===street?S.npcs.find(n=>!n.who&&Math.hypot(n.x-9.55,n.y-S.DY-1.75)<.9):null,FRIEND:active===club?this.friends()[0]:null,'HER FRIEND':active===club?this.friends()[1]:null},{where:active===street?'street':'club',stage:C.stage,met:this.met});
  if(fv)return [fv.label,()=>this.converse(fv.who,fv.lines).then(()=>fv.done()).then(()=>this.release(p.h))];   // fun-favours (systems/favours.js): Marco's jacket, Julian's note
  if(D.a<=.35&&!D.to&&!(this.met&&active===club)){const [q,t]=dw.local(active,p.x,p.y);if(q>-1.5&&Math.abs(t)<1.15)return [active===street?'Open the door':'Out',()=>{this.act={out:active===street,t:0,k:0,go:0};s.state='door'}]}
  if(active===club&&!this.met&&C.stage===0&&this.friends().some(n=>dist(p,n.x,n.y)<1.7))return ['Vera\u2019s friends',()=>this.talkFriends()];
  if(active===club&&!this.met&&C.stage===1&&!(window.WalkTalk&&WalkTalk.on())&&dist(p,this.aria().x,this.aria().y)<1.9)return ['Aria',()=>this.talkAria()];
  if(active===club&&!this.met&&C.stage===1&&this.vera.state==='here'&&words('altair-vera-lost')&&dist(p,this.vera.a.x,this.vera.a.y)<1.5)return ['Vera',()=>this.talkVera()];
  if(active===street&&(this.talked||this.late)&&S.CAR&&S.CAR.near(p))return ['Get in',()=>{s.state='boarding';S.CAR.getIn(p);this.boarding=1;this.board=$S.cutscene.begin({label:'into the 911',skip:()=>this.skipBoarding()})}];
  return null},
 grip(){return active===street?[...D.la.place(S.XR-.115,S.DY-.13),S.KH+1.16]:[...D.lb.place(.15,C.VY+.075),1.14]},
 before(dt){const A=this.act;if(!A)return;const s=active.scene,p=s.player;A.t+=dt;hand.env=active;hand.d=dw;hand.at=this.grip();
  const spot=A.out?[S.XR-.66-.30*smooth(0,.5,D.a),S.DY+.30+.16*smooth(0,.4,D.a)]:[.36,C.VY+.66-.12*smooth(.0,.5,D.a)],dx=spot[0]-p.x,dy=spot[1]-p.y,r=Math.hypot(dx,dy),face=Math.atan2(hand.at[0]-p.x,hand.at[1]-p.y)+(A.out?.16:.12),top=A.go?.55:1.25,v=r<.015?0:Math.min(top,r*(A.go?5:4.2));
  // he walks the last step or two, then turns to the door
  p.vx=r?dx/r*v/.86:0;p.vy=r?dy/r*v/.86:0;if(A.go||r<.42)p.h+=wrap(face-p.h)*ease(9,dt);
  if(!A.go){if(r<.2||A.t>1.6)A.k=Math.min(1,A.k+dt/.34);if(A.k>=1&&(r<.09||A.t>2)){A.go=1;D.swing(1);const q=snd();q&&q.door&&q.door('open',{heavy:true})}}
  else if(D.a>(A.out?.5:.42)||A.t>5){A.k-=dt/.3;s.state='play';if(A.k<=0){this.act=null;hand.k=0;return}}
  hand.k=Math.max(0,A.k)},
 // ---------- talks. Everybody in the ring turns to whoever speaks, and the camera looks at the speaker over the listener's shoulder (frame.js)
 ring:null,backs:[],friends:()=>[C.npcs[2],C.npcs[3]],aria:()=>C.who('Aria'),
 // who: {name in the lines: person}; cue(line): beats without words; to(i,line): a listener other than Eli
 converse(who,lines,{cue,to,letterbox}={}){
  if(window.WalkTalk&&WalkTalk.on())$S.dialogue.skip();   // fun-walktalk: a walked talk still going stops for this one
  const s=active.scene,p=s.player,all=Object.values(who),was=new Map(all.map(n=>[n,[n.clip,n.h]]));let other=all[0];
  const clip=(n,c)=>{if(n.clip!==c)C.play(n,c)},rest=n=>was.get(n)[0]==='talk'?'stand':was.get(n)[0];
  if(!this.ring)T.begin(eyeOf(active));const R=this.ring={all,say:null,hear:null,at:null,was};if(active===club){s.state='talk';s.$('goal').textContent=''}
  return Promise.resolve($S.dialogue.play(lines,{letterbox,onLine:(name,L,i,info)=>{for(const n of all)n.says=0;if(name&&this.vera.seen&&this.vera.state==='here'&&active===club)this.veraGoes();
   if(!name||info&&info.skipped){if(!name)cue&&cue(L,i);return}
   const say=name==='ELI'?p:who[name]||other,hear=say===p?other:to&&to(i,L)||p;if(say!==p){other=say;say.says=performance.now()}
   clip(p,say===p?'talk':'idle');for(const n of all)clip(n,n===say&&!/glass/.test(was.get(n)[0])?'talk':rest(n));
   this.turn(say,hear)}})).then(()=>{clip(p,'idle');for(const n of all){n.says=undefined;clip(n,was.get(n)[0])}})},
 turn(say,hear){const R=this.ring;R.say=say;R.hear=hear;R.at=[say.x,say.y,hear.x,hear.y];
  // far apart: whoever is near the camera is seen by himself
  const p=active.scene.player,d=dist(say,hear.x,hear.y);if(say===p&&d>3.2){const k=2/d;T.frame(say,{x:say.x+(hear.x-say.x)*k,y:say.y+(hear.y-say.y)*k,z:say.z})}else T.frame(say,hear)},
 // the walking camera again, looking along yaw
 release(yaw){const s=active.scene;for(const [n,[,h]] of this.ring.was)if(!n.mate)this.backs.push([n,h]);this.ring=null;s.free=null;s.cam={camYaw:yaw,camPitch:.1,since:.1};s.cam={camD:s.camTarget().dist};if(active===club)s.state='play';
  T.end(()=>{const f=s.free;s.free=null;const c=camOf(active);s.free=f;return c})},
 talkStep(dt){const s=active.scene,p=s.player,R=this.ring,face=(c,q,k)=>c.h+=wrap(Math.atan2(q.x-c.x,q.y-c.y)-c.h)*ease(k,dt);
  if(this.goes){const g=this.goes;if(dist(p,g.x,g.y)<.1||(g.t-=dt)<0){this.goes=null;s.sim=null;g.done()}}
  // passers-by wait a moment instead of walking through the picture
  if(R&&active===street)for(const n of S.npcs)if(n.lane!==undefined&&Math.abs(n.y-p.y)<9)n.wait=Math.max(n.wait,1.3);
  if(R&&R.say){if(!this.goes)face(p,p===R.say?R.hear:R.say,6);for(const n of R.all)if(!n.mate&&n!==this.vera.a)face(n,n===R.say?R.hear:R.say,3.5);
   // they moved: look again
   const a=R.at,off=Math.hypot(R.say.x-a[0],R.say.y-a[1])+Math.hypot(R.hear.x-a[2],R.hear.y-a[3]);if(off>1.2||off>.45&&R.say.v<.3&&R.hear.v<.3)this.turn(R.say,R.hear)}
  this.backs=this.backs.filter(([n,h])=>{const a=wrap(h-n.h);n.h+=a*ease(2.5,dt);return Math.abs(a)>.02&&!(R&&R.all.includes(n))&&!n.mate});
  T.step(dt);if(T.on)s.free=T.cam;else if(this.held)s.free=null;this.held=T.on},
 // the club's soft fill light: on the face of whoever speaks, from the camera's side
 light(l,dt){const R=this.ring,q=active===club&&R&&(R.say||R.lit);if(!q){this.lk=Math.max(0,(this.lk||0)-Math.max(0,dt)*2);if(!this.lk||!this.lp){this.lp=null;return false}const k=this.lk,to=[C.player.x,C.player.y,C.player.z+1.95];l.p=this.lp.map((v,i)=>v+(to[i]-v)*(1-k));l.c=[1,.78,.56].map((v,i)=>v+([.5,.6,.95][i]-v)*(1-k));l.i=.8+.65*k;return true}
  const e=T.cam.eye,d=Math.hypot(e[0]-q.x,e[1]-q.y)||1,to=[q.x+(e[0]-q.x)/d*.95,q.y+(e[1]-q.y)/d*.95,(q.z||0)+1.95],a=this.lp||(this.lp=l.p.slice()),k=ease(7,dt);this.lk=Math.min(1,(this.lk||0)+dt*3);
  this.lp=a.map((v,i)=>v+(to[i]-v)*k);l.p=this.lp.slice();l.c=[1,.78,.56].map((v,i)=>[.5,.6,.95][i]+(v-[.5,.6,.95][i])*this.lk);l.i=.8+.65*this.lk;return true},
 // the lines written in altair.js: [who, words, the picture, seconds of a beat]
 lines:a=>a.map(L=>L[1]?{who:L[0],text:L[1]}:{cue:L[2],pause:L[3]*1000}),
 talkFriends(){const [a,b]=this.friends();
  // fun-walktalk (24 Dec): Vera's friends talk as he walks on down the bar to Aria (../systems/walktalk.js), as altair.js always meant: no stop, no
  // talking camera, walking pace (Shift runs). Aria can be spoken to once they have said their piece; if he walks off, the rest is dropped
  if(window.WalkTalk){C.stage=1;if(run())$S.mission.task('friends');const who={FRIEND:a,'HER FRIEND':b},was=new Map([[a,a.clip],[b,b.clip]]),clip=(n,c)=>{if(n.clip!==c)C.play(n,c)};
   WalkTalk.play(this.lines(C.friends()),{drop:2,near:()=>active===club&&[a,b].some(n=>dist(C.player,n.x,n.y)<6),
    onLine:name=>{for(const n of [a,b]){n.says=0;clip(n,n===who[name]&&!/glass/.test(was.get(n))?'talk':was.get(n))}if(who[name])who[name].says=performance.now()}})
   .then(()=>{for(const n of [a,b]){n.says=undefined;clip(n,was.get(n))}});return}
  this.converse({FRIEND:a,'HER FRIEND':b},this.lines(C.friends())).then(()=>{C.stage=1;if(run())$S.mission.task('friends');this.release(Math.atan2(this.aria().x-.9-C.player.x,this.aria().y-C.player.y))})},
 // Aria, further down the bar: he goes to his place beside her while the camera is already on its way
 talkAria(){if(window.WalkTalk&&WalkTalk.on())$S.dialogue.skip();   // fun-walktalk: the friends' walked lines stop when he turns to Aria
  const a=this.aria(),s=C,to=[.66,11.12];s.state='talk';
  // one cutscene (Sign13.cutscene): Esc, X or the pad's B puts him at his place beside her at once, and the talk is skipped; it ends where it always ends (finish(): Vera gone, 'Leave with Aria')
  const cs=$S.cutscene.begin({label:'Aria',skip:()=>{const g=this.goes;if(!g)return;Object.assign(s.player,{x:to[0],y:to[1],vx:0,vy:0});this.goes=null;s.sim=null;g.done()}});s.$('goal').textContent='';T.begin(eyeOf(active));this.ring={all:[a],say:a,hear:s.player,at:[a.x,a.y,...to],was:new Map([[a,[a.clip,a.h]]])};
  T.frame(a,{x:to[0],y:to[1],z:0,is:s.player});s.sim={f:0,r:0,run:0,to};
  this.goes={x:to[0],y:to[1],t:2.4,done:()=>this.converse({ARIA:a},this.lines(s.ARIA),{cue:L=>{if(L.cue==='vera'){if(!this.vera.seen){this.vera.seen=1;const v=this.vera.a;T.look({eye:[-.35,11.75,1.5],at:[v.x,v.y,1.42],fov:.6},1.1);this.ring.say=null;this.ring.lit=v}else{this.veraGone();T.look({eye:[-.35,11.75,1.5],at:[-2.16,12.35,1.42],fov:.6},1.1);this.ring.say=null;this.ring.lit={x:-2.16,y:12.35}}}}}).then(()=>{if(run())$S.mission.task('aria');C.stage=2;this.finish()}).finally(()=>cs.end())}},
 // ---------- Vera. She stands across from Aria with a drink, her helmet on the ledge. She can be talked to once he has met her friends; while he talks to Aria she leaves
 vera:{state:'here',a:null,v:0,way:[]},
 talkVera(){const V=this.vera,won=run()&&$S.flag('race.won')===1,id='altair-vera-'+(won?'won':'lost'),again=this.spoke||run()&&$S.flag('talk.altair-vera');this.spoke=1;V.look=1;
  this.converse({VERA:V.a},again?id+'.repeat':id,{cue:L=>{if(L.cue==='vera-looks-past-him'){V.look=2;this.turn(V.a,C.player)}}}).then(()=>{V.look=0;if(run()){$S.flag('talk.altair-vera',1);$S.save()}this.release(C.player.h)})},
 // she goes once the camera has turned away from her: the next time it shows the ledge, no helmet, nobody (she rides, so she had no drink)
 veraGoes(){const V=this.vera;V.state='walks';V.a.mate=1;V.way=this.veraWay.slice();C.play(V.a,'stand');V.a.glass=0;const P=club.props;P.helmet.on=false;P.glass.on=P.drink.on=false},
 veraGone(){const V=this.vera;if(V.state==='gone')return;V.state='gone';V.a.off=1;V.a.mate=1;V.a.x=V.a.y=99;V.hold=0;const P=club.props;P.helmet.on=false;P.glass.on=P.drink.on=false;S.bikeGone()},
 veraStep(dt){const V=this.vera,a=V.a,p=C.player;if(V.state==='here'){const to=V.look===1?Math.atan2(p.x-a.x,p.y-a.y):V.look===2?PI/2-.35:a.h0;a.h+=wrap(to-a.h)*ease(V.look?3:1.6,dt);return}
  if(V.state!=='walks')return;let go;V.v+=(1.5-V.v)*ease(4,dt);go=V.v*dt;while(go>1e-5&&V.way.length){const t=V.way[0],e=dist(a,t[0],t[1]);if(e<.02){V.way.shift();continue}const m=Math.min(e,go);a.h+=wrap(Math.atan2(t[0]-a.x,t[1]-a.y)-a.h)*ease(6,dt);a.x+=(t[0]-a.x)/e*m;a.y+=(t[1]-a.y)/e*m;go-=m}
  a.v=V.v;V.hold=a.y<C.VY+2.2;if(V.hold&&!D.to)D.swing(1);if(!V.way.length)this.veraGone()},
 // ---------- Aria. She walks beside him, half a step behind and out of the line from the camera to him. Where it is too narrow for two she lets him (and the camera) go first
 // and comes after. Her place is kept in the club's measure and shown in whichever scene can see her. rest: places of her own, one after the other
 free(x,y){const s=y>C.VY?C:S,q=s===C?[x,y]:dw.map(club,[x,y,0]),m=s===C?0:.22;return s.AREAS.some(a=>q[0]>=a[0]-.02&&q[0]<=a[2]+.02&&q[1]>=a[1]-.02&&q[1]<=a[3]+.02)&&!s.BOXES.some(b=>q[0]>b[0]-m&&q[0]<b[2]+m&&q[1]>b[1]-m&&q[1]<b[3]+m)&&!s.npcs.some(n=>!n.mate&&!n.off&&dist(n,q[0],q[1])<.45)},
 way(ax,ay,bx,by){const n=Math.ceil(Math.hypot(bx-ax,by-ay)/.12);for(let i=1;i<=n;i++)if(!this.free(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false;return true},
 mate(dt){const a=C.who('Aria'),s=active.scene,p=s.player;if(!this.met)return;const M=this.M||(this.M={x:a.x,y:a.y,v:0,vx:0,vy:0,h:a.h,trail:[],side:0});if(M.vx===undefined)M.vx=M.vy=M.side=0;
  const own=active===club,here=own?[p.x,p.y]:dw.map(street,[p.x,p.y,0]),T_=M.trail,l=T_[T_.length-1],near=Math.hypot(here[0]-M.x,here[1]-M.y);
  if(!M.rest&&(!l||Math.hypot(here[0]-l[0],here[1]-l[1])>.1))T_.push([here[0],here[1]]);
  let vx=0,vy=0;
  if(M.rest){const W=M.rest;let lag=0,q=[M.x,M.y];for(const t of W){lag+=Math.hypot(t[0]-q[0],t[1]-q[1]);q=t}while(W.length>1&&Math.hypot(W[0][0]-M.x,W[0][1]-M.y)<.12)W.shift();const t=W[0],e=Math.hypot(t[0]-M.x,t[1]-M.y),v=lag<.05?0:Math.min(1.9,lag*2.4);if(e>1e-3){vx=(t[0]-M.x)/e*v;vy=(t[1]-M.y)/e*v}M.want=v}
  else{const e=eyeOf(active),ce=own?e.eye:dw.map(street,e.eye),dx=here[0]-ce[0],dy=here[1]-ce[1],cd=Math.hypot(dx,dy)||1,yaw=s.cam.camYaw+(own?0:dw.turn(street)),f=cd>.6?[dx/cd,dy/cd]:[Math.sin(yaw),Math.cos(yaw)],r=[f[1],-f[0]],
    rx=M.x-here[0],ry=M.y-here[1],along=rx*f[0]+ry*f[1],lat=rx*r[0]+ry*r[1],k=dw.turn(street),pv=own?[p.vx,p.vy]:[p.vx*Math.cos(k)+p.vy*Math.sin(k),-p.vx*Math.sin(k)+p.vy*Math.cos(k)],sp=Math.hypot(...pv);
   // a place on either side of him, as wide as the room allows
   let Q=null;const now=M.side||(lat<0?-1:1);for(const side of [now,-now]){for(const w of [.86,.74,.62]){const x=here[0]+r[0]*side*w-f[0]*.22,y=here[1]+r[1]*side*w-f[1]*.22;if(this.free(x,y)&&this.free(here[0]+r[0]*side*w*.6,here[1]+r[1]*side*w*.6)){Q=[x,y];M.side=side;break}}if(Q)break}
   // behind him she first comes out of the camera's way, then up beside him
   const behind=along<-.55,q=Q&&behind&&Math.abs(lat)<.6?[M.x+r[0]*M.side*(.95-lat*M.side),M.y+r[1]*M.side*(.95-lat*M.side)]:Q;
   if(q&&this.way(M.x,M.y,q[0],q[1])){const ex=q[0]-M.x,ey=q[1]-M.y,d=Math.hypot(ex,ey),still=sp<.15,far=still?d>(M.v>.2?.07:.3):true;if(far){const g=still?Math.min(1.5,d*2.2):Math.min(2.4,d*2);vx=ex/(d||1)*g+(still?0:pv[0]);vy=ey/(d||1)*g+(still?0:pv[1])}T_.length=0;M.file=0}
   else{ // one behind the other: she waits until the camera has gone by, then takes the way he took
    M.file=1;let lag=0,z=[M.x,M.y];for(const t of T_){lag+=Math.hypot(t[0]-z[0],t[1]-z[1]);z=t}while(T_.length>1&&Math.hypot(T_[0][0]-M.x,T_[0][1]-M.y)<.15)T_.shift();
    const t=T_[0],d=t?Math.hypot(t[0]-M.x,t[1]-M.y):0,gap=Math.min(cd,3.1)+.75,v=Math.max(0,Math.min(4.4,(lag-gap)*2));if(d>1e-3&&(along<-cd-.35||lag>gap+.2||near>4)){vx=(t[0]-M.x)/d*v;vy=(t[1]-M.y)/d*v}}
   const v=Math.hypot(vx,vy),top=Math.max(4.4,sp);if(v>top){vx*=top/v;vy*=top/v}}
  const g=ease(M.rest?5:7,dt);M.vx+=(vx-M.vx)*g;M.vy+=(vy-M.vy)*g;M.v=Math.hypot(M.vx,M.vy);if(M.v<.06&&!vx&&!vy)M.v=M.vx=M.vy=0;
  let nx=M.x+M.vx*dt,ny=M.y+M.vy*dt;if(!M.rest&&!M.file&&!this.free(nx,ny)&&this.free(M.x,M.y)){if(this.free(nx,M.y))ny=M.y;else if(this.free(M.x,ny))nx=M.x;else{nx=M.x;ny=M.y}}
  M.v=Math.min(M.v,Math.hypot(nx-M.x,ny-M.y)/Math.max(dt,1e-4)+.02);M.x=nx;M.y=ny;
  if(M.v>.25)M.h+=wrap(Math.atan2(M.vx,M.vy)-M.h)*ease(8,dt);else M.h+=wrap((M.face!==undefined?M.face:Math.atan2(here[0]-M.x,here[1]-M.y))-M.h)*ease(2.5,dt);
  // if he turns back into her she makes room
  if(near<.5&&near>1e-3){const k=(.5-near)/near,x=M.x+(M.x-here[0])*k,y=M.y+(M.y-here[1])*k;if(M.rest||this.free(x,y)){M.x=x;M.y=y}}
  this.show()},
 // one Aria, two scenes
 show(){const M=this.M,a=C.who('Aria'),b=this.twin,past=M.y<C.VY,own=past?b:a,o=past?a:b,[x,y]=dw.map(club,[M.x,M.y,0]),k=dw.turn(club),sh=dw.isOpen;
  a.x=M.x;a.y=M.y;a.h=M.h;a.v=M.v;a.z=0;b.x=x;b.y=y;b.h=M.h+k;b.v=M.v;b.z=S.zAt(x,y);a.off=past&&!sh||M.in?1:0;b.off=!past&&!sh||M.in?1:0;
  for(const n of ['ph','idle','mixT','clip','clip0','idle0','blink','says','lp','bk'])o[n]=own[n];for(let i=0;i<3;i++)o.w[i]=own.w[i]},
 send(pts,face){const M=this.M;if(!M)return;M.rest=pts.map(q=>dw.map(street,[q[0],q[1],0]).slice(0,2));M.trail.length=0;M.face=face===undefined?undefined:face-dw.turn(club)},
 shadow(){if(this.M)this.show()},
 // ---------- what is heard: the tune runs on through the wall; the door lets it out as far as it is open
 hear(dt){const s=snd();if(!s||!s.music)return;const p=active.scene.player,a=smooth(0,.7,D.a),q=S.DOORAT;let op,lv=1,cl=0;
  if(active===street){const d=dist(p,q[0],q[1]),n=clamp(1-d/11,0,1);op=.34*n*n+.30*a*Math.exp(-d/4.5);lv=.45+.55*clamp(1-(d-5)/16,0,1);cl=.28*a*Math.exp(-d/3)}
  else{const k=smooth(-2.2,2.8,p.y);op=.34+.66*k;op+=(1-op)*.45*a*(1-k)*smooth(8,0,p.y-C.VY);cl=.15+.85*op}
  this.op=op;s.music.openness(op,.14);if(Math.abs(cl-(this.cl??-1))>.04){this.cl=cl;s.ambience&&s.ambience({club:cl},.4)}
  const I=s.instance;if(I&&I.musicIn&&Math.abs(lv-(this.lv??-1))>.01){this.lv=lv;I.musicIn.gain.setTargetAtTime(lv,s.ctx.currentTime,.3)}},
 // ---------- words on the screen
 hud(){const s=active.scene,p=s.player,pad=navigator.getGamepads&&[...navigator.getGamepads()].some(g=>g&&g.connected),w=s.state==='play'&&!$S.busy&&this.offer(),t=w?'<b>'+(pad?'A':'E')+'</b>'+w[0]:'';if(t&&tip.dataset.t!==t){tip.dataset.t=t;tip.innerHTML=t}tip.style.opacity=t?1:0;
  if(s.state!=='play')return;const g=s.$('goal'),far=(d,n)=>d>n?' \u00b7 '+d.toFixed(0)+' m':'';if(active===street){g.textContent=this.met?this.talked||this.late?'Get in the Porsche':'To the cars'+far(dist(p,6.1,18.6),3):'Go inside'+far(dist(p,S.DOORAT[0],S.DOORAT[1]),3)}
  else if(this.met)g.textContent='Leave with Aria'+far(p.y-C.VY,2)},
 // out of the car: Vera texts
 onStreet(){if(this.met){this.cars();return}if(run()&&stp()==='altair-street'&&!this.texted&&S.clock>1){this.texted=1;$S.phone.receiveScript('vera-altair')}},
 // ---------- the talk at the bar is over: they leave together. The doorman has seen them coming and holds the door
 finish(){this.met=true;this.veraGone();if(this.ring)this.release(PI);C.state='play';const a=C.who('Aria');a.mate=1;a.home='stand';C.play(a,'stand');C.play(C.player,'idle');if(run()){$S.mission.objective('Leave with Aria');$S.save()}this.doorman()},
 doorman(){const n=S.npcs[0];n.x=10.36;n.y=S.DY-1.32;n.h=.5;n.z=S.KH;
  // Marina, first in the line, has got in meanwhile
  const q=S.npcs.find(n=>n.who==='Marina');if(q){q.off=1;q.mate=1;q.x=q.y=99}},
 leaveTalk(){const W=words('altair-out');if(this.said||!W)return;this.said=1;C.say(W.filter(l=>l.text).map(l=>[l.who,l.text]),{})},
 // ---------- by the cars: hers red, his red, and between them the dry place where the Ducati stood
 cars(){const p=S.player,M=this.M;if(this.talked||this.talking||!M)return;
  if(window.WalkTalk&&words('leaving')){this.walkLeaving();return}   // fun-walktalk
  const atCurb=dist(p,6.1,18.9)<2.6;
  const atDriverDoor=S.CAR&&dist(p,S.CAR.spot.x,S.CAR.spot.y)<1.8;
  if(!atCurb&&!atDriverDoor)return;this.talking=1;const W=words('leaving'),eyes=(x,y)=>this.eyes=[x,y];
  const end=()=>{this.talking=0;this.talked=1;this.eyes=null;this.toHers();if(run())$S.mission.objective('Get in the Porsche')};if(!W){end();return}
  // she stops at the front of the dry place, facing him; the camera has the two of them and the road, then each of them in turn
  this.send([[6.35,17.3]]);const a=this.twin;
  this.converse({ARIA:a},'leaving',{cue:L=>{
   if(L.cue==='the-dry-patch'){eyes(4.72,17.05);this.ring.say=null;T.look({eye:[7.35,19.75,1.75],at:[4.6,16.6,.15],fov:.95},1.2)}
   else if(L.cue==='aria-looks-in'){this.send([[6.2,19.2],[5.82,21.2]],-PI/2);this.eyes=null;this.turn(a,p)}
   else if(L.cue==='aria-at-her-car'){this.toHers();this.eyes='her';this.turn(a,p)}}}).then(()=>{this.release(p.h);end()})},
 // fun-walktalk (24 Dec): the talk by the cars is walked (../systems/walktalk.js). It begins as they come out of the door, Aria at his side (mate()),
 // and goes on while he walks to the cars; "Is that a tape deck?" waits until he is at the Porsche, where she looks in, then she goes to hers.
 // He keeps the keys (walking pace, Shift runs; Enter hurries a line, Esc skips). Once she is at her car he may get in; the last lines go on as he does
 walkLeaving(){this.talking=1;const A=()=>[C.who('Aria'),this.twin],at=()=>dist(S.player,6.1,18.9)<3.4||!!S.CAR&&dist(S.player,S.CAR.spot.x,S.CAR.spot.y)<2.2;
  this.walkTalk=WalkTalk.play('leaving',{gate:{'aria-looks-in':at},catchup:[{who:'ARIA',text:'The cars are this way.'},{who:'ARIA',text:'Eli. The cars.'}],drop:60,
   onLine:(name,L)=>{for(const n of A())n.says=0;if(name==='ARIA')for(const n of A())n.says=performance.now();
    if(L.cue==='aria-looks-in')this.send([[6.2,19.2],[5.82,21.2]],-PI/2);else if(L.cue==='aria-at-her-car'){this.toHers();this.late=1}}})
   .then(()=>{this.walkTalk=null;this.talking=0;this.talked=1;this.late=0;this.toHers();for(const n of A())n.says=undefined;if(run()){$S.mission.objective('Get in the Porsche');$S.save()}})},
 toHers(){if(this.atHers||!this.M)return;this.atHers=1;this.send([[6.3,19],[4.75,16.6],[3.22,14.9],[3.2,12.75]],PI/2)},
 // he sits in the Porsche. If the night goes on, the next step takes over; if the run ends here, Charlie's texts come first
 seated(){if(this.gone)return;this.gone=1;const s=snd();if(s&&s.vehicle){s.vehicle.use('flat6');s.vehicle.level(.6);s.vehicle.update({rpm:930,throttle:0,load:0,gear:0,speed:0,slip:0,wet:0})}
  const cs=this.board;this.board=null;
  if(!run()){S.$('end').style.opacity=1;S.state='done';if(cs)cs.end();return}
  const said=this.walkTalk;$S.cutscene.wait(1500).then(()=>said).then(()=>{$S.goal();if(cs)cs.end()})},   // fun-walktalk: and Aria's last lines are said
 // Esc while he gets in: he is in his seat at once (the car's own steps run to their end in one go), Aria in hers, and seated() goes on to the next step
 skipBoarding(){const car=S.CAR,dt=1/20;for(let i=0;i<300&&car.state!=='seated';i++){car.update(dt,S.player,false);this.eli(dt)}for(let i=0;i<30;i++)this.eli(dt);   /* his body goes through the same clip, so he sits as he always does */const M=this.M;if(M&&M.rest&&M.rest.length){const q=M.rest[M.rest.length-1];M.x=q[0];M.y=q[1];M.rest=[q];M.vx=M.vy=M.v=0;M.in=1}},
 // ---------- every frame
 step(dt){const a=active,s=a.scene,p=s.player;this.veraStep(dt);this.mate(dt);this.talkStep(dt);
  if(this.eyes){const e=this.eyes==='her'?[this.twin.x,this.twin.y]:this.eyes;p.h+=wrap(Math.atan2(e[0]-p.x,e[1]-p.y)-p.h)*ease(3.5,dt)}
  if(this.boarding&&S.CAR.state==='seated')this.seated();if(this.boarding&&this.M&&this.M.rest&&this.M.v<.05)this.M.in=1;
  if(a===club&&this.met&&s.state==='play'){if(p.y<9.4)this.leaveTalk();if(!D.to&&D.a<.5&&p.y<C.VY+2.3&&p.v>.3&&Math.cos(p.h)<-.3){D.swing(1);const q=snd();q&&q.door&&q.door('open',{heavy:true})}}
  const l=D.la,tipx=l.place(S.XR-.03,S.DY-.008);street.gap[0]=smooth(0,.75,D.a);street.gap[1]=tipx[0];street.gap[2]=tipx[1];
  // the open leaf is in the way like any other thing
  if(D.a>.85!==!!this.box){const B=S.BOXES;if(this.box){B.splice(B.indexOf(this.box),1);this.box=null}else B.push(this.box=[S.XR-1.15,S.DY-1.5,S.XR+.1,S.DY-.84])}
  if(dw.isOpen&&!s.free){const [ds,t]=dw.local(a,p.x,p.y),cam=s.camera().eye,[cs]=dw.local(a,cam[0],cam[1]),r=Math.hypot(ds,t);let hold=!!this.vera.hold;
   if(this.M){const [as]=dw.local(club,this.M.x,this.M.y),ps=a===club?ds:-ds;hold=hold||(Math.sign(as)!==Math.sign(ps)?r<9:Math.abs(as)<1.25)}
   let shut=!!(D.to&&r>1.75&&!this.act||dw.shut&&r>1.15);
   // the camera comes in after him, but while it would stand too close behind him there it stays in the doorway
   if(shut&&!dw.shut&&r<3.4){dw.shut=true;const c=s.camera().eye;dw.shut=false;if(Math.hypot(c[0]-p.x,c[1]-p.y)<1.9)shut=false}
   if(shut!==dw.shut)glide(()=>dw.shut=shut);
   const coming=a===club&&this.met&&p.y<C.VY+2.4;if(D.to&&r>1.75&&cs<-.25&&!drift&&!this.act&&!hold&&!coming)D.swing(0);else if(!D.to&&(r<1.15||hold)&&D.a>.15&&!this.act){dw.shut=false;D.swing(1)}}
  else if(dw.isOpen&&s.free&&D.to&&!this.vera.hold&&!this.act)D.swing(0);
  this.hear(dt);this.hud();this.eli(dt)},
 // ---------- Eli's body follows where the scene has put him: his walk, the car, his hands and mouth when he speaks
 eli(dt){const s=active.scene,p=s.player;ELI.step(dt,p,{car:active===street?S.CAR:null,talking:p.clip==='talk'})}};
// a way round the furniture: steps of 12 cm on a grid, then only the corners that matter
function wayTo(s,a,b){const g=.12,ok=(x,y)=>s.AREAS.some(q=>q[0]<=x&&x<=q[2]&&q[1]<=y&&y<=q[3])&&!s.BOXES.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]),key=(i,j)=>i*1000+j,at=k=>[b[0]+(Math.floor(k/1000)-500)*g,b[1]+(k%1000-500)*g],
  clear=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.05);for(let i=1;i<n;i++)if(!ok(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n))return false;return true};
 if(clear(a,b))return [b];const from=new Map([[key(500,500),0]]),Q=[key(500,500)];let end=0;
 for(let h=0;h<Q.length&&!end;h++){const k=Q[h],[x,y]=at(k);if(Math.hypot(x-a[0],y-a[1])<.4&&clear(a,[x,y])){end=k;break}for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=k+i*1000+j;if(!from.has(n)&&ok(...at(n))){from.set(n,k);Q.push(n)}}}
 if(!end)return [b];const P=[];for(let k=end;k;k=from.get(k))P.push(at(k));P.push(b);const out=[];let p=a;while(P.length){let i=P.length-1;while(i>0&&!clear(p,P[i]))i--;p=P[i];out.push(p);P.splice(0,i+1)}return out}
(async()=>{const Z=window.PACK,t0=performance.now(),times=window.times={};
 $S.boot({manual:true,fadeIn:false});if(!$S.join.arriving)$S.ui.fade(true,0);   // transitions: a join's held picture (or the app's live one) covers the load, no black
 // the save says where he is; a save that is somewhere else goes there. With no run going on, the place can be walked by itself
 if(!run()){const cur=$S.mission.step();if(cur&&!$S.state.finished&&!STEPS.includes(cur.id)&&!/[#&](alone|from)/.test(location.hash)){$S.go();return}$S.phone.enabled=false}
 if(/[#&]end=/.test(location.hash))return;
 const id=stp()||'altair-street',inside=id==='altair',left=inside?$S.mission.tasksLeft():2,outAgain=id==='leaving'||inside&&left===0&&!!$S.flag('altair.out');
 if(!$S.join.arriving)$S.ui.card({date:$S.time.dateLabel(),title:'Altair',sub:run()?$S.time.label():'11:20 PM'},6e5);await new Promise(r=>setTimeout(r,480));
 const set=async o=>({info:o.info,bin:await unzip(o.bin),anim:await unzip(o.anim),morph:await unzip(o.morph),atlas:o.atlas}),hero={info:Z.info,bin:await unzip(Z.bin),anim:await unzip(Z.anim)};
 // Eli on the men's body: the mesh is drawn by the crowd engine, the pose comes from motion.js
 const eli={...Z.eli,bin:await unzip(Z.eli.bin),morph:await unzip(Z.eli.morph),anim:await unzip(Z.eli.anim)},LIB=Motion.load(Z.motion.info,(await unzip(Z.motion.bin)).buffer);ELI=EliActor(LIB,Motion.body(Z.motion.body),eli.info,(x,y)=>active.scene.gz(x,y));
 const women=await set(Z.women),men=await set(Z.men),veh={meshes:Z.veh.meshes,bin:await unzip(Z.veh.bin)},car=await unzip(Z.car),ecar=Z.ecar,atlas=Z.atlas;window.PACK=null;ARM=findArm(eli.bin,eli.info);times.unpack=performance.now()-t0|0;
 const begun=async e=>{await e.start();await new Promise(r=>setTimeout(r,0));return e.scene};
 club=makeScene('club',{...hero,atlas,women,men,eli},{press:()=>director.press(),finish:()=>director.finish(),talking:()=>T.on,light:(l,dt)=>director.light(l,dt)});
 street=makeScene('street',{info:hero.info,women,men,veh,car,ecar},{press:()=>director.press(),out:()=>director.onStreet(),talking:()=>T.on,ariaLook:()=>C.lookOf(C.who('Aria')),
  // the camera does not go through the open leaf
  clear:(x,y,z)=>{if(!D||D.a<.02||z>3.25)return true;const [hx,hy]=D.la.hinge,[ex,ey]=D.la.place(S.XR-.03,S.DY-.008),dx=ex-hx,dy=ey-hy,k=clamp(((x-hx)*dx+(y-hy)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(x-hx-dx*k,y-hy-dy*k)>.13}});
 C=await begun(club);S=await begun(street);times.club=club.ms|0;times.street=street.ms|0;
 S.zAt=(x,y)=>x>5.5?S.KH:0;director.twin=S.npcs.find(n=>n.who==='Aria');const V=director.vera;V.a=C.who('Vera');director.veraWay=[...wayTo(C,[V.a.x,V.a.y],[.5,-2.6]),[.54,C.VY+.4],[.54,C.VY-1.1]];
 const XR=S.XR,DY=S.DY,mesh=(v,h=[0,0],o=0,home=true)=>{const l=new Leaf(GL,v,h,o,home);v.length=0;return l};for(const n in C.PROPS){const q=club.props[n]=mesh(C.PROPS[n]);q.clear=n==='glass';q.on=n==='helmet'}
 dw=doorway('altair',{env:street,x:XR,y:DY-.54,z:S.KH,h:PI/2},{env:club,x:.54,y:C.VY,z:0,h:0},{half:.51,top:2.92,light:[[.30,.62,2.3],[1.15,.95,.8]]});dw.sink={club:.2,street:.012};dw.reach=1.1;
 const la=mesh(S.LEAF,[XR,DY-1.065],1.64),lb=mesh(C.LEAF,[1.065,C.VY],1.64,false);street.leaves.push(la);club.leaves.push(lb);street.glow=mesh(S.GLOW);club.glow=mesh(C.GLOW);
 D=door(dw,la,lb,{onShut(){const q=snd();q&&q.door&&q.door('close',{heavy:true,gain:.85})}});
 // where he is
 S.reset();C.reset();C.$('toast').style.display='none';S.$('place').lastChild.textContent='Downtown Port Aurelia \u00b7 Friday \u00b7 '+(run()?$S.time.label():'11:20 PM');C.$('place').lastChild.textContent='Port Aurelia \u00b7 '+(run()?$S.time.label():'23:24');
 // every view the door can show is drawn once behind the card, so that nothing is made ready in the middle of a step
 const put=(s,x,y,h,z=0)=>{Object.assign(s.player,{x,y,h,z,v:0,vx:0,vy:0});s.cam={camX:x,camY:y,camZ:z,camYaw:h,camPitch:.1}},alone=(env,f)=>()=>{const o=dw.isOpen;dw.set(false);active=env;f();dw.set(o)},look=(env,eye,at)=>()=>{active=env;picture({eye,at,fov:.95})};
 active=street;size();put(S,XR-1.1,DY-.3,PI/2,S.KH);director.eli(1/60);D.set(1);street.gap.set([1,XR-1,DY-1]);const t1=performance.now();for(let i=0;i<3;i++){S.live(1/60);C.live(1/60);picture()}wait1();times.warm=performance.now()-t1|0;
 times.ms=measure([look(street,[XR-3.2,DY-.6,1.75],[XR,DY-.54,1.5]),look(club,[.5,-1.2,1.6],[.5,-4.6,1.4]),alone(club,()=>picture({eye:[.2,2.2,1.6],at:[.5,10,1.4],fov:.95})),alone(street,()=>picture({eye:[6.6,18.2,1.7],at:[9,25,1.6],fov:.95}))]);times.q=+quality.toFixed(2);
 D.set(0);street.gap.fill(0);S.reset();C.reset();
 const begin=env=>{active=env;for(const n in scenes)scenes[n].host.style.opacity=scenes[n]===env?1:0},hearAs=n=>{const q=snd();if(q){const bar=run()&&$S.flag('music.bar');if(bar&&inside)q.music.play('altair',{from:bar,intro:false,fade:.6});q.scene(n,{intro:false,fade:1})}};
 if(id==='altair-street'){begin(street);S.opening();hearAs('altair-street')}
 else{if(S.CAR){S.CAR.reset(S.player);S.reset()}
  if(outAgain||left===0){const a=C.who('Aria');director.met=true;C.stage=2;director.veraGone();director.doorman();a.mate=1;
   if(outAgain){
    director.out=director.said=true;
    director.talked=!!$S.flag('dlg.leaving');
    begin(street);put(S,9.3,24.6,-PI/2,S.KH);
    const m=dw.map(street,[10.0,25.5,0]);
    director.M={x:m[0],y:m[1],v:0,h:PI,trail:[]};
    if(director.talked){
     director.toHers();
     $S.mission.objective('Get in the Porsche');
    }
    hearAs('altair-street');
   }
   else{begin(club);put(C,.5,10.4,PI);director.M={x:a.x,y:a.y,v:0,h:-PI/2,trail:[]};hearAs('altair')}if(run()&&!outAgain)$S.mission.objective('Leave with Aria')}
  else{C.stage=left<2?1:0;begin(club);if(left<2){put(C,.3,6.4,0);hearAs('altair')}else hearAs('altair-corridor')}}
 director.eli(1/60);last=performance.now();requestAnimationFrame(loop);times.all=performance.now()-t0|0;window.ready=true;
 $S.manual=false;$S.ui.card({date:$S.time.dateLabel(),title:'Altair',sub:run()?$S.time.label():'11:20 PM'},id==='altair-street'?1500:50);setTimeout(()=>$S.ui.fade(false),120)})().catch(e=>{console.error(e.stack||e);window.ready='failed '+e.message});
