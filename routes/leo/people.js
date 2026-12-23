// ---------- LEO: the people on foot, the cars standing about, the scarf ----------
// Everybody on foot is from routes/leo/cast.py (racekit/media/cast/l_*: the new cast's own skeletons and clips: stand, talk, walk, run, sit).
// Places are Leo's (s, x): x to the right of the way the race goes at that s. a: the way somebody faces against the line there (0 along it).
const NOAIR=[0,0,0,0];
const wrap=a=>atan2(sin(a),cos(a));
const PEOPLE_ON=[];
// the ground: the street (0) or the pavement and the square (15 cm up)
const groundZ=(s,x)=>{const k=kuOf(s);return abs(x)<paved(k)+.05?0:.15};
// what stands in the way on foot: boxes [s0,s1,x0,x1] (x0 < x1) and the cars standing (CARS, and the player's)
const BLOCK=[];
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x-dx,x+dx]);
 // the square: the column with the star on its stepped base, trees, lamps, the kiosk and the news stand, benches (city.js ctySquare, turned to Leo's metres)
 b(sOut(8468),37,4.6,4.6);for(let k=8404;k<8650;k+=25)b(sOut(k),13.4,.45,.45);for(let k=8410;k<8640;k+=25){b(sOut(k),19,.25,.25);b(sOut(k),32,.25,.25)}
 b(sOut(8438),13.2,1.6,1.4);b(sOut(8443),12.6,.8,.7);for(const k of [8416,8466,8516,8566,8616])for(const x of [22,29])b(sOut(k),x,1.1,.4);
 for(const k in CARS){const c=CARS[k];if(c.show)b(c.s,c.x,c.k==='bike'?1.05:2.3,c.k==='bike'?.45:1.0)}
 if(typeof r!=='undefined'&&r&&r.v<.5&&W.ph!=='race')b(r.s,r.x,2.3,1.0)}
// where one may walk: by the fan, the street and the square up to the column; outside Altair, the street and the pavement to the doors
function free(s,x,who){
 const plaza=s>-34&&s<44&&x>-7.2&&x<42,altair=s>sBack(8850)&&s<sBack(8950)&&x>-7.2&&x<ALT.wall;
 if(!plaza&&!altair)return false;
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.3&&s<s1+.3&&x>x0-.3&&x<x1+.3)return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&who&&hypot(p.s-s,p.x-x)<.6&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;
 return true}
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:1.4,hide:false,lift:0},o);
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>at(p.s,p.x,(p.z0??groundZ(p.s,p.x))+p.lift);
const headPos=p=>add(posOf(p),[0,0,p.w.sit>.5?1.15:1.55]);
const yawOf=p=>heading(p.s)+p.a;
// to a place, along a list of points; then turn to face `face` (an angle, or a person)
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run};}
function stepPerson(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 if(p.go&&p.go.pts.length){const [ts,tx]=p.go.pts[0],ds=ts-p.s,dx=tx-p.x,d=hypot(ds,dx),sp=p.go.run?3.4:p.speed;
  if(d<.12){p.go.pts.shift();if(!p.go.pts.length){const f=p.go.face;p.go=null;if(f!=null)p.aim=f}}
  else{const want=atan2(dx,ds);p.a+=wrap(want-p.a)*min(1,h*7);const k=clamp(cos(wrap(want-p.a))*1.2,0,1),st=min(d,sp*h*k);
   if(p.ghost||free(p.s+ds/d*st,p.x+dx/d*st,p)){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}else{p.wait=(p.wait||0)+h;if(p.wait>1.2){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}}}}
 else if(p.aim!=null){const tgt=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;p.a+=wrap(tgt-p.a)*min(1,h*4)}
 p.v=ease(p.v,move,10,h);
 const run=p.go&&p.go.run,clip=p.v>.25?(run?'run':'walk'):p.want;
 for(const k in I.clips){const on=k===clip?1:0;p.w[k]=ease(p.w[k]||0,on,7,h)}
 for(const k of ['walk','run'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h*(p.v>.25?p.v/(k==='run'?I.runstride||1.8:I.stride||1.05):0);
 for(const k of ['stand','talk'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2];
 faceStep(p,h,t)}
// the head: to whoever speaks, else to whoever they talk to, else a little about; the jaw while they speak; blinking
function faceStep(p,h,t){
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look||(W.talking&&W.speaker!==p?W.speaker:null);
 if(L&&L!==p&&!L.hide){const a=headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-yawOf(p);y=wrap(y);f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
// everyone on foot. The light where they stand is the city's own (Keep Up's lamps, baked: sceneInfo.lightAt), the player's lamps, and Leo's torch
function drawPeople(t){
 const a=airAt(curS),air=[a[1],a[2],a[3],a[4]];
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),e=sub(o,eye),d=hypot(...e);if(d>160||dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2)continue;
  const M=mm(tr(o),rz(-yawOf(p))),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push(['stand',0,1]);
  if(!p.L||p.Lt===undefined||abs(p.Lt-p.s)+abs(p.Lx-p.x)>3){KU=1;p.L=sceneInfo.lightAt(add(o,[0,0,1.1]));KU=0;p.Lt=p.s;p.Lx=p.x;
   // on the column's steps Leo stands in the floodlights on its stone, which would burn him white: there he takes about a third of it, no more than the stone shows
   const steps=p.key==='leo'&&p.z0!==undefined;p.L=p.L.map(v=>steps?min(.72,v*.4)+.04:v*1.25+.05)}
  const beam=p.torch?[0,0,0,0]:W.torch&&W.torch[3]>0?W.torch:[0,0,0,0];
  RIDER.stand(p.model,M,air,{d:max(d,3),near:7,six:p.L,beam,moves:mv,head:p.face,jaw:p.jaw,blink:p.blink})}
 gl.bindVertexArray(null)}
// ----- the cars standing about: the racers' own cars and motorcycles while they are not racing (in the fan before the scarf, at Altair's kerb after it),
// and Eli's black F4, the motorcycle he rode in on from Orpheus (Scorpio ends here), parked on its stand at the end of the fan with nobody on it -----
// who: who sits at the wheel or on the seat (the kit's driver, or the rider by name), null while it stands empty. Coralie's 911 is 'red', the rig's own
// parts made a car of their own (doors.js), so that it keeps its doors while the player's are open. wide: how far its driver's door opens (radians)
const CARS={
 leo:{mesh:'v10',paint:null,k:'car',who:null},aria:{mesh:'aria',k:'car'},grant:{mesh:'tourer',k:'car'},coralie:{mesh:'red',k:'car',wide:.72},alexander:{mesh:'aria',k:'car'},
 gemma:{mesh:'996',k:'bike'},scarlett:{mesh:'996',k:'bike'},black:{mesh:'996',k:'bike'}};
function fanCars(){for(const k in CARS){const c=CARS[k],f=FAN[k];Object.assign(c,{s:f[0],x:f[1],a:f[2],show:1,v:0,roll:0,who:null,brake:0,go:0,lean:.13});if(c.doors)Object.assign(c.doors,{L:0,R:0,toL:0,toR:0});
 const o=RT.opponents.find(d=>d.name.toLowerCase()===k);if(o)c.paint=o.paint}
 CARS.black.paint=[.02,.02,.025]}
// the scarf: a long silk square, navy with a gold border (Bianca's mother's). SCARF.on, where it is and how it turns
let SCARFMESH=null;const SCARF={on:0,p:[0,0,0],a:0,b:0,c:0};
function scarfMesh(){const V=[],X=[];
 const quad=(x0,y0,x1,y1,z,c,k)=>{const b=V.length;for(const [x,y] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]])V.push([[x,y,z],[0,0,1],c,k]);X.push(b,b+1,b+2,b,b+2,b+3,b,b+2,b+1,b,b+3,b+2)};
 const w=.42,l=.85,e=.035;quad(-w,-l,w,l,0,[14,22,70],1);for(const [x0,y0,x1,y1] of [[-w,-l,w,-l+e],[-w,l-e,w,l],[-w,-l,-w+e,l],[w-e,-l,w,l]])quad(x0,y0,x1,y1,.002,[190,150,60],2);
 const B=new Uint8Array(V.length*18),D=new DataView(B.buffer);
 V.forEach(([p,n,c,k],i)=>{for(let j=0;j<3;j++){D.setInt16(i*18+j*2,round(p[j]*9000),true);D.setInt8(i*18+6+j,round(n[j]*127));D.setUint8(i*18+14+j,c[j])}D.setUint8(i*18+17,k)});
 return {parts:[{p:-1,m:I,s:{vao:meshVao(B,0,V.length,new Uint16Array(X)),t:X.length}}]}}
function parkedInView(){
 // Keep Up's kerb cars: a 911 among them is the 'red' copy, which keeps its doors while the player's rig has its own open (rigDoors)
 const out=kParkedInView();if(CARMESH.red)for(const o of out)if(o.m===CARMESH.e911)o.m=CARMESH.red;
 for(const k in CARS){const c=CARS[k];if(!c.show)continue;let m=CARMESH[c.mesh]||CARMESH.e911;if(!m)continue;const open=c.k==='car'&&anyOpen(c.doors)&&CARMESH[c.mesh+'_open'];if(open)m=open;
  // somebody on a motorcycle standing still sits up with the left boot on the ground, the kit's own pose for a rider stopped on the grid
  // (BIKE.rival at no speed, the brake on), so that it is the same rider when the race takes over at the scarf, and at Altair's kerb when it hands back
  const ride=c.k==='bike'&&c.who&&typeof BIKE==='object';
  const q=at(c.s,c.x,0),M=mm(tr(q),mm(rz(-heading(c.s)-c.a),c.k==='bike'&&!ride?ry(c.lean??.13):I)),e=sub(q,eye),z=dot(e,fwd),d=hypot(...e);if(d>320||z<-6||abs(dot(e,right))>z*1.9/focus+7)continue;
  // on a motorcycle, the rider is drawn by name (rider.js); in a car, the kit's driver at the wheel
  const o={m,k:c.k,s:c.roll||c.s,M,d:max(z,1),vis:1,paint:c.paint,brake:c.brake||0,steer:0,lean:c.k==='bike'?(c.lean??.13):0,rider:c.k==='bike'&&c.who||'none',P:ride?BIKE.rival(W.t||0,c.s,0,c.lean||0,1):null};if(c.who){o.ph=1;o.who=c.who}out.push(o);
  if(open){const P=m.parts;doorsOf(out,c.mesh,c.doors,mm(mm(mm(M,P[0].m),P[1].m),P[10].m),c.paint,o.s,o.d)}}
 // the player's car, the kit's rig, with its driver's door open: its bodywork was placed just before (pose() in engine.js)
 if(anyOpen(RDOOR)&&pts[10].model)doorsOf(out,'red',RDOOR,pts[10].model,null,r.s,3);
 if(SCARF.on&&SCARFMESH)out.push({m:SCARFMESH,k:'car',s:0,M:mm(tr(SCARF.p),mm(rz(SCARF.a),mm(rx(SCARF.b),ry(SCARF.c)))),d:3,vis:1,paint:null,brake:0,steer:0,lean:0});
 return out}
