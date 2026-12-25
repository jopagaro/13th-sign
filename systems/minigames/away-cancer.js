// ---------- activities-away (24 Dec 2026): errand #9, the lighthouse (docs/design/WEEKEND-PLAY.md §4; systems/minigames/away.js) ----------
// Packed into the Cancer page after story.js (routes/cancer/files.txt): it reads the page's own W, beat, talk, getIn/getOut, CARS, trail/follow,
// the road (at, heading, A, finish, track) and the point (LIGHT, GATE, PF, ground). Nothing of the story moves: the ask is only offered in the
// after-race walk while Charlie sleeps (beat 'sleep', or 'go' to hand the picture over), and Charlie's own talk and the drive away stay as they are.
// How it plays: Coralie, by Charlie's lounger: "Okay, so my mother needs the card photo" (yes / no). Yes: the red car out of its bay and up the coast
// road the race took, round the point to the gate in the fence; out, along the gravel to the keeper's door, up the stair (the camera climbs the
// tower with him), out on the gallery; E: the phone's camera, the house in the frame, E again. Down, back in, on round the loop and back the same
// road, into the bay; Coralie: "Is the house in it?" "Mostly." Turkey and brie. Away13.finish('light'): the Altair set +4, the photo, the flags.
// The clock does not move (a slack window): the page's own 14:15 and 14:20 stay where they are. No fades: every step is driven or walked.
(()=>{
 if(typeof W==='undefined'||typeof hooks!=='function'||typeof LIGHT==='undefined'||typeof GATE==='undefined')return;
 const AW=()=>window.Away13,ID='light',LH={on:0,shot:0,tries:0};window.LH13=LH;
 const st=()=>AW()?AW().state(ID):undefined;
 const lh=()=>typeof W.ph==='string'&&W.ph.slice(0,3)==='lh-';
 // the point, in the world's metres: the light's foot, its door (where at3 in places.js puts it), the gallery, the house to have in the picture
 const B=[LIGHT[0],LIGHT[1],ground(LIGHT[0],LIGHT[1])-.3],A0=heading(A.j)+PI*.5+1.4,DOOR=[B[0]+cos(A0)*4.75,B[1]+sin(A0)*4.75];
 const GAL=B[2]+18.45,GR=2.42,HOUSE=[B[0]-13+3.6,B[1]+9+2.4,B[2]+3.2];
 const GATEW=at(GATE.s,PF),SIDE=(()=>{const p=at(GATE.s,PF+3),q=at(GATE.s,PF-3);return [p,q]})();
 const KEEP=[[B[0]-13+3.5,B[1]+9+2.5,6.4],[B[0]+12,B[1]-12,6.2],[B[0]-8,B[1]-13,2.6],[B[0]+7,B[1]-6,.4]];   // the keeper's house, the fog signal, the oil house, the flagpole
 // a world point on the loop's road frame: the segment whose perpendicular passes through it, the nearest side (at() is exact on a segment)
 function sxOf(wx,wy){let best=null;for(let s=A.j-60;s<A.k;s++){const i=s-roadStart,a=track[i],b=track[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,px=wx-a[0],py=wy-a[1],q=(px*dx+py*dy)/L;
  if(q<-.001||q>1.001)continue;const x=(px*dy-py*dx)/L;if(!best||abs(x)<abs(best.x))best={s:s+clamp(q,0,1),x,z:mix(a[2],b[2],clamp(q,0,1))}}return best}
 // Eli at a world point: the page draws him at at(s, x) plus z0 (posOf), facing H0 + a
 function place(e,wx,wy,wz){const m=sxOf(wx,wy);if(!m)return false;e.s=m.s;e.x=m.x;e.z0=(wz===undefined?ground(wx,wy):wz)-m.z;e.wx=wx;e.wy=wy;return true}
 const faceW=(e,phi)=>{e.a=phi-H0;e.phi=phi};
 const D2=(x0,y0,x1,y1)=>hypot(x1-x0,y1-y0);
 // (round 2) the station's buildings as places.js builds them, not as circles: keeper's house (with its porch), fog signal, oil house
 const hA=heading(A.j),BLD=[[-13,9,hA+2.6,-4.6,4.6,-2.2,7.6,10.4],[12,-12,hA+.9,-5.1,5.1,-.1,5.6,7.4],[-8,-13,hA+1.4,-1.7,1.7,-1.7,1.7,4.0]].map(([dx,dy,h,u0,u1,v0,v1,top])=>({o:[B[0]+dx,B[1]+dy],U:[cos(h),-sin(h)],V:[sin(h),cos(h)],u0,u1,v0,v1,top:ground(B[0]+dx,B[1]+dy)+top}));
 const PORCH=(()=>{const a=A0,h=-a+PI/2,o=[B[0]+cos(a)*3.05,B[1]+sin(a)*3.05];return {o,U:[cos(h),-sin(h)],V:[sin(h),cos(h)],u0:-.95,u1:.95,v0:-.3,v1:1.75,top:B[2]+4.7}})();
 const inBox=(b,x,y,m,z)=>{const dx=x-b.o[0],dy=y-b.o[1],u=dx*b.U[0]+dy*b.U[1],v=dx*b.V[0]+dy*b.V[1];return u>b.u0-m&&u<b.u1+m&&v>b.v0-m&&v<b.v1+m&&(z===undefined||z<b.top+m)};
 const camHit=(p,m=.5,skip)=>[...BLD,PORCH].some(b=>!(skip&&skip.includes(b))&&inBox(b,p[0],p[1],m,p[2]));
 const boxesAt=(p,m=.5)=>[...BLD,PORCH].filter(b=>inBox(b,p[0],p[1],m,p[2]));
 const inBld=(x,y,m,z)=>BLD.some(b=>{const dx=x-b.o[0],dy=y-b.o[1],u=dx*b.U[0]+dy*b.U[1],v=dx*b.V[0]+dy*b.V[1];return u>b.u0-m&&u<b.u1+m&&v>b.v0-m&&v<b.v1+m&&(z===undefined||z<b.top+m)});
 // where he may walk at the point: the loop's road, through the gate, the lawn inside the fence; not the tower or the buildings
 function walkable(wx,wy){if(D2(wx,wy,B[0],B[1])<4.05&&D2(wx,wy,DOOR[0],DOOR[1])>1.0)return false;if(inBld(wx,wy,.35))return false;if(D2(wx,wy,KEEP[3][0],KEEP[3][1])<.4)return false;
  const m=sxOf(wx,wy);if(!m)return false;if(abs(m.x)<4.6)return true;if(m.x>PF+.25)return true;return abs(m.s-GATE.s)<.7&&m.x>4&&m.x<PF+1}
 Object.assign(LH,{B,DOOR,GAL,HOUSE,GATEW,place,sxOf});
 // (round 2) what the camera must not go into: the cypress round the point (recorded as land.js plants them), the houses (KEEP), the tower
 const CYP=[];LH.CYP=CYP;if(typeof cypress==='function'){const c0=cypress;cypress=function(x,y,z,h){if(hypot(x-LIGHT[0],y-LIGHT[1])<110)CYP.push([x,y,z,h]);return c0.apply(this,arguments)}}
 let OB=null;const obs=()=>{if(OB&&OB.n===CYP.length)return OB;OB=[];OB.n=CYP.length;
  OB.push([KEEP[3][0],KEEP[3][1],.5,ground(KEEP[3][0],KEEP[3][1])+12,-99]);
  for(const [x,y,z,h] of CYP)OB.push([x,y,max(1.8,h*.45),z+h+.9,z+h*.2]);
  OB.push([B[0],B[1],4.35,B[2]+24.6,-99]);return OB};
 const inOb=(p,o)=>hypot(p[0]-o[0],p[1]-o[1])<o[2]&&p[2]<o[3]&&p[2]>o[4];
 const blockedAt=(p,skip)=>camHit(p,.6)||obs().some(o=>o!==skip&&inOb(p,o));
 // the camera pulled in towards what it looks at, to just short of the first thing in the way (never through it), and kept off the ground
 function clear(v,minF=.12){if(!v||!v.pos||!v.look)return v;const L=v.look,P=v.pos,tw=D2(L[0],L[1],B[0],B[1])<6.5,T=obs()[obs().length-1],skip=obs().filter(o=>inOb(L,o)||tw&&o===T),sb=boxesAt(L,.5);if(tw)sb.push(PORCH);let f=1;   // looking at the tower or its door: the tower and its porch are what it looks at
  for(let i=1;i<=28;i++){const t=i/28,p=[L[0]+(P[0]-L[0])*t,L[1]+(P[1]-L[1])*t,L[2]+(P[2]-L[2])*t];if(camHit(p,.5,sb)||obs().some(o=>!skip.includes(o)&&inOb(p,o))){f=max(minF,(i-1.6)/28);break}}
  LH.cf2=f<(LH.cf2??1)?f:mix(LH.cf2??1,f,.06);const k=LH.cf2,pos=[L[0]+(P[0]-L[0])*k,L[1]+(P[1]-L[1])*k,L[2]+(P[2]-L[2])*k];pos[2]=max(pos[2],ground(pos[0],pos[1])+.7);return {...v,pos}}
 // a camera move round the tower (angle, distance and height about its axis), not through it
 function orbitWay(a,b){const ca=atan2(a.pos[1]-B[1],a.pos[0]-B[0]),cb=atan2(b.pos[1]-B[1],b.pos[0]-B[0]),d=wrap(cb-ca),cost=dd=>{let n=0;for(let i=1;i<20;i++){const q=i/20,an=ca+dd*q,z=mix(a.pos[2],b.pos[2],q);for(const r of [7.5,9.5])if(blockedAt([B[0]+cos(an)*r,B[1]+sin(an)*r,z],obs()[obs().length-1]))n++}return n};
  const alt=d-Math.sign(d||1)*TAU;return cost(d)<=cost(alt)+2?d:alt}
 function orbit(a,b,q){if(!a||!a.pos)return b;if(LH.ow===undefined||LH.owA!==a)(LH.owA=a,LH.ow=orbitWay(a,b));const ca=atan2(a.pos[1]-B[1],a.pos[0]-B[0]),an=ca+LH.ow*q,
   ra=hypot(a.pos[0]-B[0],a.pos[1]-B[1]),rb=hypot(b.pos[0]-B[0],b.pos[1]-B[1]),fl=mix(mix(max(5.2,min(ra,7.5)),7.5,sm(0,.12,q)),max(5.2,min(rb,7.5)),sm(.75,1,q)),rr=max(mix(ra,rb,q),fl);
  return {pos:[B[0]+cos(an)*rr,B[1]+sin(an)*rr,mix(a.pos[2],b.pos[2],q)],look:lerp(a.look,b.look,q),f:mix(a.f||44,b.f||44,q)}}
 // the climb's camera stands well round the tower from the door (2.3-2.7 rad), so the door and whoever goes in at it are behind the tower;
 // of the two sides and three distances, the first with nothing between it and the tower all the way up
 const FRONT=[B[0]+cos(A0)*4.95,B[1]+sin(A0)*4.95];
 function side(){if(LH.th!==undefined&&LH.thn===CYP.length)return;LH.thn=CYP.length;const T=obs()[obs().length-1];
  for(const R of [15,13,11])for(const dA of [2.5,2.35,2.65])for(const sg of [1,-1]){const th=A0+sg*dA,p=[B[0]+cos(th)*R,B[1]+sin(th)*R],z0=max(2.6,ground(p[0],p[1])+1.4-B[2]);let ok=true;
   for(const z of [z0,8,14,21.4]){for(let i=1;i<=20&&ok;i++){const t=i/20,q=[B[0]+(p[0]-B[0])*t,B[1]+(p[1]-B[1])*t,B[2]+z];if(blockedAt(q,T))ok=false}}
   if(ok){LH.th=th;LH.R=R;LH.z0=z0;return}}
  LH.th=A0+2.5;LH.R=15;LH.z0=2.6}
 Object.assign(LH,{BLD,inBld,clear,obs,FRONT,A0,camHit,inOb});
 function footSide(e){for(const d of [1.1,-1.1,.6,-.6,0]){const A_=e.phi+d,c=[e.wx-sin(A_)*4.2,e.wy-cos(A_)*4.2],z=ground(c[0],c[1])+1.9;if(!camHit([c[0],c[1],z],.6)&&D2(c[0],c[1],B[0],B[1])>4.6&&!obs().some(o=>inOb([c[0],c[1],z],o)))return A_}return e.phi}
 const climbCam=(th,z,lz,f)=>({pos:[B[0]+cos(th)*LH.R,B[1]+sin(th)*LH.R,B[2]+z],look:[B[0],B[1],B[2]+lz],f});
 const say=(t,fn)=>{W.prompt=t;W.act=fn};
 const hint=(t,ms)=>{const u=AW()&&AW().ui;if(!u)return;u.hint(t);clearTimeout(LH.ht);if(ms)LH.ht=setTimeout(()=>u.hint(''),ms)};

 // ----- E at the Solarium: the ask, the car, the hand-over -----
 const offer0=offer;
 offer=function(){
  offer0();const e=W.eli,c=W.coralie,b=W.beat;if(!AW()||W.talking||W.busy||!e||e.hide||!c||c.hide||lh()||W.ph!=='after')return;
  const dc=hypot(e.s-c.s,e.x-c.x),L=SOL.loungers[9],dl=hypot(e.s-L[0],e.x-L[1]);
  if(b==='sleep'&&AW().can(ID)&&dc<2.3&&dc<dl&&!c.go)say('Coralie',ask);
  else if((b==='sleep'||b==='go')&&st()==='taken'&&AW().k(ID)>=2&&dc<2.4&&!c.go)say('Coralie \u00b7 the picture',give);
  else if(b==='sleep'&&st()==='taken'&&AW().k(ID)<2&&door(e,SOL.bay.red))say('Drive to the lighthouse',drive)};
 async function ask(){const e=W.eli,c=W.coralie;W.busy=true;c.aim=e;e.aim=c;e.a=atan2(c.x-e.x,c.s-e.s);
  const ok=await AW().ask(ID,id=>talk(id,{with:['ELI','CORALIE']}));c.aim=null;e.aim=null;W.busy=false;
  if(ok)objective('Coralie\u2019s card photo \u00b7 the red car, out to the lighthouse')}
 async function give(){const e=W.eli,c=W.coralie;W.busy=true;c.aim=e;e.aim=c;e.a=atan2(c.x-e.x,c.s-e.s);
  await talk('play-err-light-give',{with:['ELI','CORALIE'],cue(){}});c.aim=null;e.aim=null;
  AW().finish(ID);AW().paid('The card photo','Coralie \u00b7 turkey and brie');W.busy=false;
  objective(W.beat==='go'?'Back to the Porsche \u00b7 follow Coralie to the vineyard':'Charlie \u00b7 the loungers')}
 // into the red car and out of the bay, the way away() does it (backwards out, then forwards), round in the parking's mouth and onto the road
 async function drive(){const e=W.eli;W.busy=true;objective('');LH.on=1;
  await getIn(e,'red',()=>{CARS.red.who='eliday'},e.s>SOL.bay.red[0]-.6?[[e.s,max(e.x,-19.8)],[SOL.bay.red[0]-1.3,-19.8]]:[]);
  mine('red');CARS.red.show=0;CARS.red.who=null;CARS.cream.show=1;Object.assign(CARS.cream,{s:SOL.bay.cream[0],x:SOL.bay.cream[1],a:-PI/2,lot:1});parkMe(SOL.bay.red);RIDER.who.eli=ELIDAY;blocks();
  const b=SOL.bay.red,x0=-18.0;
  LH.out={back:trail([[b[0],b[1]],[b[0]+.2,-20.6],[b[0]+1.6,-18.6],[b[0]+3.6,x0]]),fwd:trail([[b[0]+3.6,x0],[b[0]-2,x0+.4],[-30,-16.6],[-43,-13],[-48.5,-8.6],[-52.5,-4.2],[-54,-.4],[-51.5,2.8],[-45,3.4],[-36,2.2],[-26,1.7]]),d:0,v:0,leg:0,t:0};
  W.busy=false;go('lh-pull')}
 function go(ph){W.ph=ph;LH.t=0;W.camFrom={...(W.lastCam||{})};W.prompt='';W.act=null}

 // ----- the phases, each frame (raceStep, wrapped below) -----
 function lhStep(r,h,a){
  LH.t+=h;const e=W.eli,ph=W.ph;hideRivals();
  if(ph==='lh-pull'){const O=LH.out,P=O.leg?O.fwd:O.back,vmax=O.leg?min(6.5,1.5+O.t*1.2):1.8;O.t+=h;const left=P.len-O.d;
   O.v=max(0,min(vmax,O.v+2.5*h,O.leg?(left<1?4:99):sqrt(2*1.2*max(0,left))+.2));O.d=min(P.len,O.d+O.v*h);const [s,x,ya]=P.at(O.d);
   Object.assign(r,{s,x,yaw:O.leg?ya:ya+PI,v:O.leg?O.v:-O.v,vel:0,turn:0,skid:0,roll:0,rpm:1000+O.v*140});
   if(!O.leg&&O.d>=P.len-.02){O.leg=1;O.d=0;O.t=0;O.v=0}
   else if(O.leg&&O.d>=P.len-.05){r.v=O.v;r.yaw=0;go('lh-drive');LH.d0=W.t;objective(LH.shot?'Back to the Solarium \u00b7 Coralie':'The lighthouse \u00b7 out along the coast, round the point to the gate')}
   peopleStep(h);return}
  if(ph==='lh-drive'||ph==='lh-ret'){
   const want={...a};if(r.v>27)want.gas=0;step0(r,h,want);r.v=min(r.v,29);r.end=0;peopleStep(h);
   const onLoop=r.s>A.j-2&&r.s<A.k+2,cw=at(r.s,r.x),dg=hypot(cw[0]-GATEW[0],cw[1]-GATEW[1]);
   if(!LH.shot&&onLoop&&dg<18&&abs(r.v)<5)say('Park \u00b7 the lighthouse',park);else{W.prompt='';W.act=null}
   if(!LH.shot&&r.s<-160)hint('The lighthouse is the other way \u00b7 out past the Solarium',2500);
   if(r.s>A.k&&finish-r.s<62)home(r);
   return}
  if(ph==='lh-home'){const [s,x,ya,done]=follow(LH.hm,LH.hm.P,h,8);Object.assign(r,{s,x,yaw:ya,v:LH.hm.v,vel:0,turn:0,skid:0,roll:0,rpm:900+LH.hm.v*110});peopleStep(h);
   if(done&&!LH.parked){LH.parked=1;arrive()}return}
  if(ph==='lh-park'||ph==='lh-wait'){r.v=0;Object.assign(r,{vel:0,turn:0,skid:0,rpm:900});peopleStep(h);return}
  if(ph==='lh-foot'){r.v=0;footWalk(e,a,h);peopleStep(h);footOffer(e);return}
  if(ph==='lh-climb'||ph==='lh-down'){r.v=0;climbStep(e,h);peopleStep(h);return}
  if(ph==='lh-gallery'){r.v=0;galleryStep(e,a,h);peopleStep(h);return}
  if(ph==='lh-photo'){r.v=0;photoStep(a,h);peopleStep(h);return}}

 // stopped by the gate: out of the car, on foot at the point
 async function park(){go('lh-park');objective('');const e=W.eli,r0=r;r0.v=0;
  await getOut(e,'me',()=>{RIDER.who.eli=NONE});const p=at(e.s,e.x);e.wx=p[0];e.wy=p[1];place(e,p[0],p[1]);
  faceW(e,atan2(GATEW[0]-p[0],GATEW[1]-p[1]));W.camA=e.phi;go('lh-foot');LH.camA=e.phi;
  objective(LH.shot?'Back in the car \u00b7 Coralie is waiting':'Through the gate \u00b7 the keeper\u2019s door, up the stair')}
 // walking at the point: the keys move him about the camera's view, as on the deck; Shift walks
 function footWalk(e,a,h){
  if(e.ride||e.hide||e.auto||e.wx===undefined)return;
  let f=(+a.gas||0)-(+a.brake||0),sd=(+a.right||0)-(+a.left||0);const n=hypot(f,sd);
  if(W.busy||!n){e.v=ease(e.v,0,10,h);e.want='stand';place(e,e.wx,e.wy);return}
  const dir=LH.camA+atan2(sd,f),sp=!a.boost?3.4:1.5;let phi=e.phi===undefined?dir:e.phi;phi+=wrap(dir-phi)*min(1,h*9);faceW(e,phi);
  const stp=sp*h*clamp(cos(wrap(dir-phi))*1.3,0,1),nx=e.wx+sin(phi)*stp,ny=e.wy+cos(phi)*stp;let m=0;
  if(walkable(nx,ny)){e.wx=nx;e.wy=ny;m=stp}else if(walkable(nx,e.wy)){m=abs(nx-e.wx);e.wx=nx}else if(walkable(e.wx,ny)){m=abs(ny-e.wy);e.wy=ny}
  e.v=ease(e.v,m/h,12,h);place(e,e.wx,e.wy);
  if(e.v>.3&&abs(wrap(phi-LH.camA))<1.4)LH.camA+=wrap(phi-LH.camA)*min(1,.02*(1+e.v*.6))}   // (round 2) not while he walks towards it
 function footOffer(e){W.prompt='';W.act=null;if(W.busy||e.hide||e.ride)return;
  if(!LH.shot&&D2(e.wx,e.wy,DOOR[0],DOOR[1])<1.7)say('Climb the keeper\u2019s stair',climb);
  else{const c=carOf('me'),sp=carPt(c,...INOUT.e911.stand),w=at(sp[0],sp[1]);if(D2(e.wx,e.wy,w[0],w[1])<2.0)say('Get in',backIn)}}
 async function backIn(){const e=W.eli;go('lh-wait');e.z0=undefined;e.wx=undefined;
  await getIn(e,'me',()=>{RIDER.who.eli=ELIDAY});e.wx=undefined;r.v=0;go('lh-ret');LH.d0=W.t;
  objective(LH.shot?'Back to the Solarium \u00b7 round the point and back along the coast':'The lighthouse \u00b7 the gate in the fence')}

 // up the keeper's stair: into the porch, and the camera climbs the tower while he climbs inside it; out on the gallery
 const galPos=g=>[B[0]+cos(g)*GR,B[1]+sin(g)*GR];
 function climb(){const e=W.eli;go('lh-climb');LH.from=[e.wx,e.wy];LH.cf={...W.lastCam};side();objective('');
  if(AW().k(ID)<1)AW().step(ID)}
 function climbStep(e,h){const t=LH.t,up=W.ph==='lh-climb';
  if(up){
   if(t<1.3){const q=sm(0,1.3,t),x=mix(LH.from[0],FRONT[0],q),y=mix(LH.from[1],FRONT[1],q);faceW(e,atan2(B[0]-x,B[1]-y));e.v=1.3;place(e,x,y);e.wx=x;e.wy=y}
   else if(t<2.2){e.v=0;e.want='stand';faceW(e,atan2(B[0]-e.wx,B[1]-e.wy))}   // at the door, the latch; the camera is going round the tower
   else if(t<7.6){e.hide=1;e.v=0}
   else{e.hide=0;LH.g=LH.th+PI;const p=galPos(A0);place(e,p[0],p[1],GAL);faceW(e,atan2(cos(A0),sin(A0)));e.v=0;go('lh-gallery');LH.cf={...W.lastCam};
    objective(LH.shot?'Back down the stair':'The card photo \u00b7 the house in the frame');}
  }else{
   // down: he stays on the gallery while the camera goes round to the far side of the lantern from him, then he is inside; out at the door
   // only when the camera is round the tower from it again
   if(t<1.5){e.v=0}
   else if(t<7.8){e.hide=1}
   else if(t<9.2){e.hide=0;const q=sm(7.8,9.2,t),x=mix(FRONT[0],B[0]+cos(A0)*6.6,q),y=mix(FRONT[1],B[1]+sin(A0)*6.6,q);faceW(e,atan2(cos(A0),sin(A0)));e.v=1.3;e.wx=x;e.wy=y;place(e,x,y)}
   else{e.v=0;LH.fromDown=1;go('lh-foot');LH.camA=footSide(e);objective('Back in the car \u00b7 Coralie is waiting')}}}
 // round the gallery with left and right
 function galleryStep(e,a,h){const turn=(+a.left||0)-(+a.right||0),fw=(+a.gas||0);W.prompt='';W.act=null;
  if(!W.busy&&(turn||fw)){const d=(turn||1)*.5*h;LH.g+=d;faceW(e,atan2(-sin(LH.g)*Math.sign(d),cos(LH.g)*Math.sign(d)));e.v=1.2}else{e.v=ease(e.v,0,10,h);if(e.v<.2)faceW(e,atan2(cos(LH.g),sin(LH.g)))}
  const p=galPos(LH.g);place(e,p[0],p[1],GAL);
  if(W.busy)return;if(!LH.shot)say('The phone \u00b7 take the card photo',photo);else say('Back down the stair',down)}
 function down(){go('lh-down');LH.cf={...W.lastCam};side();LH.dth=LH.g+PI;objective('')}
 // the phone's camera: 640×480, the house somewhere in it. Arrows aim, E takes it
 function photo(){const e=W.eli;go('lh-photo');LH.yaw=e.phi;LH.pitch=-.42;AW().ui.viewfinder('The house in the frame \u00b7 E takes it');e.hide=1}
 const houseOff=()=>{const eye=[...galPos(LH.g),GAL+1.6],d=sub(HOUSE,eye),yaw=atan2(d[0],d[1]),pitch=atan2(d[2],hypot(d[0],d[1]));return [wrap(yaw-LH.yaw),pitch-LH.pitch]};
 function photoStep(a,h){W.prompt='';
  if(LH.snap){LH.snap-=h;if(LH.snap<=0){LH.snap=0;AW().ui.viewfinder(null);W.eli.hide=0;go('lh-gallery');LH.cf={...W.lastCam};objective('Back down the stair')}return}
  LH.yaw+=((+a.right||0)-(+a.left||0))*.7*h;LH.pitch=clamp(LH.pitch+((+a.gas||0)-(+a.brake||0))*.5*h,-1.1,.35);W.act=snap}
 function snap(){const [dy,dp]=houseOff();LH.tries++;
  if(abs(dy)<.36&&abs(dp)<.3){AW().ui.flash();AW().ui.viewfinder('Saved \u00b7 IMG_0412.JPG');LH.shot=1;LH.snap=1.6;try{if(window.Phone13&&Phone13.snap)Phone13.snap('lighthouse')}catch(_){}if(AW().k(ID)<2)AW().step(ID);try{if(window.Sign13)Sign13.flag('photo.lighthouse.tries',LH.tries)}catch(_){}}
  else{AW().ui.flash();AW().ui.viewfinder(LH.tries>2?'Still no house. It\u2019s white, with a red roof \u00b7 below':'Sea, mostly. No house \u00b7 again');W.act=snap}}

 // back at the Solarium: off the road into the parking, round to the red car's bay (the way goHome brings the cars in), out, and the car swapped back
 function home(r){const g=finish-r.s,xo=-r.x;LH.parked=0;
  LH.hm={d:0,v:max(2,r.v),P:trail([[g,xo],[min(g-6,-44),xo-.6],[-49.5,-4.2],[-48.8,-9.6],[-43,-13.4],[-33,-16.2],[-17,-16.6],[-11.6,-17.6],[-8.6,-20.4],[SOL.bay.red[0],SOL.bay.red[1]]])};
  go('lh-home');objective('')}
 async function arrive(){const e=W.eli;go('lh-wait');e.wx=undefined;e.z0=undefined;
  await getOut(e,'me',()=>{RIDER.who.eli=NONE});
  // the player's car back to the cream one in its bay and the red one a car in the parking again, as after the race (away() swaps them again)
  Object.assign(CARS.red,{show:1,s:SOL.bay.red[0],x:SOL.bay.red[1],a:-PI/2,who:null,lot:1});mine('cream');CARS.cream.show=0;parkMe(SOL.bay.cream);RIDER.who.eli=NONE;blocks();
  LH.on=0;W.ph='after';W.camA=wrap(e.a);W.camFrom={...W.lastCam};W.blend=0;W.prompt='';W.act=null;
  objective(LH.shot?'Coralie \u00b7 the picture, on the deck':'Charlie \u00b7 the loungers')}

 // ----- the camera for these phases -----
 const E3=(e,z)=>[e.wx,e.wy,(e.z0||0)+(e.s!==undefined?at(e.s,0)[2]:0)+z];
 function lhCam(args){const e=W.eli,ph=W.ph,t=LH.t,kit={pos:args[0],look:args[1],f:args[2]};
  if(ph==='lh-pull'){const ch=chaseView();return W.camFrom&&W.camFrom.pos?arcMix(W.camFrom,ch,sm(0,3.2,t)):ch}
  if(ph==='lh-drive'||ph==='lh-ret'){if(W.camFrom&&W.camFrom.pos&&t<3)return clear(arcMix(W.camFrom,kit,sm(.3,3,t)));return null}
  if(ph==='lh-home'){const b={pos:at(-30,-3.2,5.2),look:at(r.s,r.x,.7),f:44};return W.camFrom&&W.camFrom.pos?arcMix(W.camFrom,b,sm(0,3.2,t)):b}
  if(ph==='lh-park'||ph==='lh-wait'){return W.lastCam||kit}
  if(ph==='lh-foot'&&e.wx!==undefined){const A_=LH.camA,d=[sin(A_),cos(A_)],p=E3(e,0);let cx=p[0]-d[0]*4.2,cy=p[1]-d[1]*4.2;const dl=D2(cx,cy,B[0],B[1]),rmin=inBox(PORCH,cx,cy,.5)?5.6:4.6;if(dl<rmin){cx=B[0]+(cx-B[0])/dl*rmin;cy=B[1]+(cy-B[1])/dl*rmin}
   const v={pos:[cx,cy,max(p[2]+1.9,ground(cx,cy)+1.2)],look:[p[0]+d[0]*2.2,p[1]+d[1]*2.2,p[2]+1.15],f:44};
   if(W.camFrom&&W.camFrom.pos&&t<2.4)return clear(LH.fromDown?orbit(W.camFrom,v,sm(0,2.4,t)):arcMix(W.camFrom,v,sm(0,2.4,t)));LH.fromDown=0;return clear(v)}
  if(ph==='lh-climb'){const q=sm(2.2,7.4,t),v=climbCam(LH.th,mix(LH.z0,21.4,q),mix(2.4,18.9,q),mix(44,40,q));return LH.cf&&LH.cf.pos&&t<2.0?clear(orbit(LH.cf,v,sm(0,2.0,t))):v}
  if(ph==='lh-down'){if(t<1.4){const v=climbCam(LH.dth,21.4,18.9,40);return LH.cf&&LH.cf.pos?orbit(LH.cf,v,sm(0,1.4,t)):v}
   const q=sm(1.6,7.4,t),th=LH.dth+wrap(LH.th-LH.dth)*q;return clear(climbCam(th,mix(21.4,LH.z0,q),mix(18.9,2.4,q),mix(40,44,q)))}
  if(ph==='lh-gallery'){const g=LH.g+.62,v={pos:[B[0]+cos(g)*7.4,B[1]+sin(g)*7.4,GAL+2.3],look:[...galPos(LH.g),GAL+1.3],f:42};return LH.cf&&LH.cf.pos&&t<1.6?orbit(LH.cf,v,sm(0,1.6,t)):v}
  if(ph==='lh-photo'){const eye=[...galPos(LH.g),GAL+1.6],c=cos(LH.pitch);return {pos:eye,look:add(eye,[sin(LH.yaw)*c*20,cos(LH.yaw)*c*20,sin(LH.pitch)*20]),f:34}}
  return null}
 // over the picture while he drives: where the light is, and how far
 function lhHud(){
  const box=document.querySelector('.s13');if(box)box.classList.toggle('walking',W.ph==='lh-drive'||W.ph==='lh-ret'||W.ph==='lh-foot'||W.ph==='lh-gallery');
  if(W.ph!=='lh-drive'&&W.ph!=='lh-ret')return;
  const toLight=!LH.shot&&r.s<A.k,left=toLight?max(0,GATE.s-r.s):max(0,finish-r.s);
  ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=6;txt(toLight?'THE LIGHTHOUSE':'THE SOLARIUM',1230,52,'italic bold 20px Arial',pearl,'right',1);
  txt(left<30?'HERE':left>=1000?(left/1000).toFixed(1)+' km':round(left/10)*10+' m',1232,84,'italic bold 22px Arial',gold,'right');txt(round(abs(r.v)*2.23694)+' MPH',1232,110,'bold 14px Arial',pearl,'right',2);ctx.restore()}

 // ----- into the page's own hooks (build.js setupRoute → hooks()) -----
 const hooks0=hooks;
 hooks=function(){hooks0.apply(this,arguments);
  const rs=raceStep;raceStep=(r,h,a)=>{if(lh()){W.t+=h;r.end=0;lhStep(r,h,a||{});return}rs(r,h,a)};
  const cm=camera;camera=(...args)=>{if(lh()){const v=lhCam(args);if(v){W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args);return}cm(...args)};
  const pt=paint;paint=(...a)=>{pt(...a);if(lh()&&STORY)lhHud()};
  const sd=soundTick;soundTick=()=>{const ph=W.ph,drv=ph==='lh-pull'||ph==='lh-drive'||ph==='lh-ret'||ph==='lh-home';if(lh())W.ph=drv?'drive':'walk';try{sd()}finally{W.ph=ph}}};
 // the after-race walk may also be where the step's slack window opens on this page (no Play13 tick of its own here)
 setInterval(()=>{if(AW()&&STORY)AW().tick()},1000);
})();
