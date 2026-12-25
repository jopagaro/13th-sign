// ---------- TAURUS: the people on foot, the cars standing about, Hank on his tractor, the boots under the old one, Vera riding away ----------
// Everybody is from the game's cast (racekit/media/cast, made by castkit/race.py): on foot v_eli, v_coralie, v_grant (they sit at the table too:
// dsit, dtalk, deat, dcarve, sitdown, standup), v_alexander, v_sinclair (a box under her arm: tstand, ttalk, twalk), v_boots (shins and boots out
// from under a tractor, and a hand); at the wheel eliday, coralie, grant, t_hank (Hank on his tractor); on the motorcycle vera. RIDER.stand() and RIDER.seat() draw them.
const NOAIR=[0,0,0,0];
const H0=0;                                            // the yard straight runs due north: a person's a is their heading
const inRect=(s,x,[s0,s1],[x0,x1],m=0)=>s>s0-m&&s<s1+m&&x<x0+m&&x>x1-m;
const BLOCK=[];                                        // [s0,s1,x0,x1] (x0 > x1): things that stand in the way
const B_=YD.barn;
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]);
 const T=YD.table;BLOCK.push([T.s[0]-.05,T.s[1]+.05,T.x[0]+.05,T.x[1]-.05]);
 for(const k in YD.seat){if(SEATED[k])continue;const [s,x]=YD.seat[k];b(s,x,.24,.24)}
 if(typeof VSSV==='object')for(const [s,x,ds,dx] of VSSV.box)b(s,x,ds,dx);   // visual-sat-sun: the farm stand (vss-vin.js)
 if(typeof VSSL==='object')for(const [s,x,ds,dx] of VSSL.box)b(s,x,ds,dx);   // visual-sat-sun: the lot's fence, lamps and trees (vss-vin.js)
 for(const [s,x] of YD.oaks)b(s,x,.55,.55);
 // the winery, the harvest bins and the barrels by the barn (grounds() in places.js)
 BLOCK.push([WIN.s[0],WIN.s[1],WIN.x[0],WIN.x[1]],[65.7,68.5,-32.5,-41.7],[37.1,38.1,-40.9,-44.6]);
 // the barn's walls, the door open in the east one; the bench inside
 const [s0,s1]=B_.s,[x0,x1]=B_.x,t=.3;BLOCK.push([s0-t,D0()-.05,x0+t,x0-t],[D1()+.05,s1+t,x0+t,x0-t],[s0-t,s1+t,x1+t,x1-t],[s0-t,s0+t,x0,x1],[s1-t,s1+t,x0,x1],[s1-1.1,s1,x0,x1]);
 // the two big doors slid open along the outside of the wall
 BLOCK.push([D0()-4.9,D0()+.1,x0+.4,x0+.05],[D1()-.1,D1()+4.9,x0+.4,x0+.05]);
 for(const [s,what] of YD.inside)carBlock(b,s,-38.4,-PI/2,2.35,1.05);           // across the barn (fix-clipping: shared/carblock.js, was turned 90°)
 carBlock(b,YD.jag[0],YD.jag[1],YD.jag[2],2.4,1.0);
 // the yard's clutter (yardDress() in places.js)
 for(const [s_,x_,ds,dx] of YCLUT)b(s_,x_,ds,dx);
 b(YD.tractor[0],YD.tractor[1]-.15,.95,1.3);
 for(const k in CARS){const c=CARS[k];if(c.show&&c.lot)carBlock(b,c.s,c.x,c.a||0,2.35,.98)}
 if(typeof r!=='undefined'&&r&&r.v<.5&&inRect(r.s,r.x,[-62,82],[-2,-74]))carBlock(b,r.s,r.x,r.yaw,2.35,.98)}
const D0=()=>B_.door[0],D1=()=>B_.door[1];
// where one can walk: the yard (parking, the table, round the barn and inside it), not the road
const YARDR={s:[-52,76],x:[-4.2,-58]};
function free(s,x,who){
 if(!inRect(s,x,YARDR.s,YARDR.x))return false;
 const inB=(s,x,[s0,s1,x0,x1])=>s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3;
 for(const b of BLOCK)if(inB(s,x,b)&&!(who&&inB(who.s,who.x,b)))return false;     // somebody already standing in a block's margin may step out of it
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&!p.sitting&&hypot(p.s-s,p.x-x)<(who&&who.player?.42:.62)&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;
 return true}
// one person on foot. a: the way they face (0 north, the way of the road; -π/2 west, to the table from Eli's side). w: the share of each move, eased
const PEOPLE_ON=[];const SEATED={};
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:1.35,hide:false,lift:0},o);
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>[p.x,p.s,YZ+(p.z0||0)+p.lift];
const headPos=p=>add(posOf(p),[0,0,p.sitting?1.18:1.55]);
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run};}
// which clip somebody shows now: a clip played once (sitting down, getting up), seated, walking, or what they want
function clipOf(p,I){
 if(p.once)return p.once.clip;
 if(p.sitting)return p.eat&&I.clips.deat?'deat':p.carve&&I.clips.dcarve?'dcarve':p.talk&&I.clips.dtalk?'dtalk':'dsit';
 const box=p.box&&I.clips.tstand;
 if(p.v>.25)return p.go&&p.go.run?'run':box?'twalk':p.carry&&I.clips.carry?'carry':'walk';
 if(p.talk&&p.want==='stand')return box?'ttalk':p.hold&&I.clips.hold?'hold':'talk';
 if(box&&p.want==='stand')return 'tstand';
 if(p.hold&&p.want==='stand'&&I.clips.hold)return 'hold';
 return p.want}
function clips(p,h,I){
 const c=clipOf(p,I),fast=p.once||p.sitting;
 for(const k in I.clips){const on=k===c?1:0;p.w[k]=p.once?on:ease(p.w[k]||0,on,fast?14:7,h)}
 if(p.once){const o=p.once,sec=I.clips[o.clip][2],q=(W.t-o.t0)/sec;p.ph[o.clip]=min(.999,q);if(q>=1){p.once=null;if(o.then)o.then()}}
 for(const k of ['walk','run','carry','twalk'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h*(p.v>.25?p.v/(k==='run'?I.runstride||1.8:I.stride||1.05):0);
 for(const k of ['stand','talk','dsit','dtalk','deat','dcarve','tstand','ttalk','hold','under','reach'])if(I.clips[k]&&k!==(p.once&&p.once.clip))p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}
function stepPerson(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 if(p.go&&p.go.pts.length&&!p.sitting&&!p.once){const [ts,tx]=p.go.pts[0],ds=ts-p.s,dx=tx-p.x,d=hypot(ds,dx),sp=p.go.run?3.4:p.speed;
  if(d<.12){p.go.pts.shift();if(!p.go.pts.length){const f=p.go.face;p.go=null;if(f!=null)p.aim=f}}
  else{const want=atan2(dx,ds);p.a+=wrap(want-p.a)*min(1,h*7);const k=clamp(cos(wrap(want-p.a))*1.2,0,1),st=min(d,sp*h*k);if(p.ghost||free(p.s+ds/d*st,p.x+dx/d*st,p)){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}else{p.wait=(p.wait||0)+h;if(p.wait>1.2){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}}}}
 else if(p.aim!=null&&!p.sitting){const tgt=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;p.a+=wrap(tgt-p.a)*min(1,h*4)}
 p.v=ease(p.v,move,10,h);clips(p,h,I);faceStep(p,h,t)}
// the head: to whoever speaks, else to whoever they talk to, else a little about
function faceStep(p,h,t){
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look||(W.talking&&W.speaker!==p?W.speaker:null);
 if(L&&L!==p&&!L.hide){const a=L.pos?L.pos:headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(H0+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
const wrap=a=>atan2(sin(a),cos(a));
// sit somebody at their place at the table (at once), or stand them up beside it
function seatAt(p,k,now=true){const [s,x,a]=YD.seat[k];Object.assign(p,{s,x,a,go:null,aim:null,v:0,sitting:1,seat:k});SEATED[k]=p;if(now)p.w={dsit:1};blocks()}
function sitDown(p,k,then){const [s,x,a]=YD.seat[k];Object.assign(p,{s,x,a,go:null,aim:null,v:0,sitting:1,seat:k});SEATED[k]=p;p.once={clip:'sitdown',t0:W.t,then};blocks()}
function standUp(p,then){const k=p.seat;p.once={clip:'standup',t0:W.t,then:()=>{p.sitting=0;delete SEATED[k];p.seat=null;const [s,x,a]=YD.seat[k];p.s=s-cos(a)*.55;p.x=x-sin(a)*.55;blocks();if(then)then()}}}
// where somebody stands to sit down at a place: beside the chair, away from the table
const besideSeat=k=>{const [s,x,a]=YD.seat[k];return [s-cos(a)*.62,x-sin(a)*.62]};
// draws everyone: on foot, at the wheel of the tractor, and for a shadow map S as shadows only
function drawPeople(t,S){
 const see=(p,far)=>{const e=sub(p,eye),d=hypot(...e);if(d>far||!S&&(dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2))return 0;return d||.01};
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),d=see(o,S?min(70,S.half+14):170);if(!d)continue;
  const M=mm(tr(o),rz(-(H0+p.a))),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push([p.sitting?'dsit':'stand',0,1]);
  ACT.stand(p,M,NOAIR,{d:S?99:d,shade:S&&S.p,moves:mv,head:p.face,jaw:p.jaw,blink:p.blink});p.M=M}   // motion-acting: gestures, nods, glances, weight shift, reach (people/acting.js)
 // Hank on his tractor in the vines, his head after the cars going by. As Eli comes up the road (Grant: "Wave.") he lifts his right hand off his knee and waves (castkit/race.py
 // t_hank: steer 0 is both hands on the wheel, -.5 and -1 the wave's two ends), and puts it back once the car has gone
 if(HANK.F&&RIDER.who.t_hank){const o=HANK.F(.337,-.505,.795),d=see(o,S?min(90,S.half+14):260);if(d){const M=mm(tr(o),rz(-HANK.a));let hd=null;
  if(!S&&typeof r!=='undefined'&&r){const c=at(r.s,r.x),y=wrap(atan2(c[0]-o[0],c[1]-o[1])-HANK.a);const m=rz(-clamp(y,-1.2,1.2)*.8),n=RIDER.who.t_hank.I.neck,R=[];for(let c=0;c<3;c++)for(let i=0;i<3;i++)R[c*3+i]=m[c*4+i];hd=mat12([...R,...[0,1,2].map(i=>n[i]-R[i]*n[0]-R[3+i]*n[1]-R[6+i]*n[2])])}
  let wave=0;if(typeof r!=='undefined'&&r&&W.ph==='race'){const g=r.s-A.hank;wave=sm(-230,-170,g)*(1-sm(10,40,g))}
  RIDER.seat('t_hank',M,NOAIR,{d:S?99:d,shade:S&&S.p,head:hd,steer:-wave*(.5+.25*(1+sin(t*7.5)))});if(!S)use(vehicle,VT)}}
 // the things people hold
 const E=W.eli;
 PIECES.case.on=0;PIECES.box.on=0;
 if(E&&!E.hide&&(E.hold||E.carry)&&E.M){const c=RIDER.who.v_eli.I.case||[0,.3,.95];PIECES.case.on=1;PIECES.case.M=mm(E.M,tr([c[0],c[1]+.02,c[2]-.17]))}
 else if(CASE.on){PIECES.case.on=1;PIECES.case.M=mm(tr(CASE.p),rz(CASE.a))}
 const sc=W.sinclair;if(sc&&!sc.hide&&sc.box&&sc.M){const b=RIDER.who.v_sinclair.I.box||[-.22,.02,1.06];PIECES.box.on=1;PIECES.box.M=mm(sc.M,tr([b[0]-.04,b[1]+.03,b[2]-.02]))}
 // Eli's glass and the bottle it came from, at his place once Grant has poured; the bottle turned round shows its back label
 PIECES.glass.on=GLASS.on;PIECES.bottle.on=BOTTLE.on;{const [s,x]=YD.seat.eli,z=YZ+YD.table.top+.004;PIECES.glass.M=tr([x-.36,s+.30,z]);PIECES.bottle.M=mm(tr([x-.42,s+.62,z]),rz(BOTTLE.turn?PI*.92:0))}
 gl.bindVertexArray(null)}
// the case on the table till somebody takes it
const CASE={on:0,p:[0,0,0],a:0};

// ----- the cars -----
// the 911 rig's part 11 is the roof, the glass, the seals and the wipers. Without the roof (Coralie's Turbo Cabriolet): the windscreen and its frame stay, the rest goes
let RAW=null,ROOFED=null,ROOFLESS=null;
function cabParts(){
 const o=data.parts?pts[11]:null;if(!RAW||!o)return;ROOFED={s:o.s,g:o.g};
 const P=JSON.parse(JSON.stringify(PARTS11));
 const cut=([v,n,t],glass)=>{const V=new DataView(RAW.buffer,RAW.byteOffset+v,18*n),I16=new Uint16Array(RAW.buffer.slice(RAW.byteOffset+v+18*n,RAW.byteOffset+v+18*n+2*t)),keep=[];
  const y=i=>V.getInt16(i*18+2,true)/9000,z=i=>V.getInt16(i*18+4,true)/9000,nx=i=>V.getInt8(i*18+6)/127;
  for(let i=0;i<t;i+=3){const a=I16[i],b=I16[i+1],c=I16[i+2],my=min(y(a),y(b),y(c)),mz=max(z(a),z(b),z(c));if(my<(glass?.02:-.06))continue;if(glass&&abs(nx(a)+nx(b)+nx(c))/3>.55)continue;if(!glass&&my<.1&&mz>1.0)continue;keep.push(a,b,c)}
  return {vao:meshVao(RAW,v,n,new Uint16Array(keep)),t:keep.length}};
 ROOFLESS={s:cut(P.s,false),g:cut(P.g,true)};RAW=null;
 const make=(roof)=>({parts:pts.slice(0,16).map((q,i)=>({p:q.p,m:i===0?I:q.rest,steer:i===4||i===8,spin:i===3||i===5||i===7||i===9,s:i===11?roof.s:q.s,g:i===11?roof.g:q.g})),wheelR:.318,seat:[0,0,0],head:CARMESH.e911.head,tail:CARMESH.e911.tail,len:0});
 CARMESH.red=make(ROOFED);CARMESH.cab=make(ROOFLESS)}
let PARTS11=null;
const TURBO=[.22,.38,.46],VANQ=paintFinish([.19,.20,.215],{flake:.55,rims:'gunmetal',chrome:true}),JAG=[.12,.21,.15],OLDBLUE=[.42,.52,.58],MAROON=[.30,.05,.07];
// cars standing about: where (s, x, a: heading against north), shown or not; one that moves has its driver in it while it does
const CARS={
 red:{mesh:'red',s:YD.bay.red[0],x:YD.bay.red[1],a:-PI/2,show:0,lot:1},
 turbo:{mesh:'cab',paint:TURBO,s:YD.bay.turbo[0],x:YD.bay.turbo[1],a:-PI/2,show:1,lot:1},
 grant:{mesh:'vanquish',paint:VANQ,s:YD.bay.grant[0],x:YD.bay.grant[1],a:-PI/2,show:1,lot:1},
 // Miss Sinclair's old Jaguar: the kit's saloon (not the tourer, which is Sebastian's), in a dark Sherwood green
 jag:{mesh:'saloon',paint:JAG,s:YD.jag[0],x:YD.jag[1],a:YD.jag[2],show:1,lot:0},
 old911:{mesh:'red',paint:OLDBLUE,s:YD.inside[1][0],x:-38.4,a:-PI/2,show:1,lot:0},
 oldgt:{mesh:'tourer',paint:MAROON,s:YD.inside[3][0],x:-38.4,a:-PI/2,show:1,lot:0},
 // Alexander's silver Ford GT (the kit's berlinetta, as GTSILVER on the Sagittarius page): he was here before Eli, somewhere behind the barn, and walks up in the middle of a story.
 // It stands where it still stands at five (GTBAY in ../sagittarius/story.js, which takes this entry over)
 gt:{mesh:'fordgt',paint:paintFinish([.86,.86,.84],{flake:.25,rims:'silver'}),s:33.0,x:-9.6,a:PI,show:1,lot:1}};
function parkedInView(){const out=[];for(const k in CARS){const c=CARS[k];if(!c.show)continue;const m=CARMESH[c.mesh]||streetMesh(c.mesh);if(!m)continue;
 const q=c.world||[...at(c.s,c.x).slice(0,2),c.lot!==undefined&&!c.road?YZ:at(c.s,c.x)[2]],M=mm(tr(q),rz(-(c.world?c.h:heading(c.s)+c.a))),e=sub(q,eye),z=dot(e,fwd),d=hypot(...e);if(d>320||z<-6||abs(dot(e,right))>z*1.9/focus+7)continue;
 const o={m,k:'car',s:c.roll??c.s,M,d:max(z,1),vis:1,paint:c.paint,brake:c.brake||0,steer:c.steer||0,lean:0};if(c.who){o.ph=1;o.who=c.who}out.push(o)}
 const v=VERA.on&&veraInView();if(v)out.push(v);
 return out}
// ----- Vera, leaving: down the drive, out at the gate as Eli turns in, and away east along the county road -----
// Her way is one line of world points (x, y, z), from the yard down the drive and round to the right side of the county road, eastward
const VERA={on:0,d:0,v:0,P:null};
function veraPath(){
 const pts=[];for(let s=-70;s>A.gate+2;s-=8)pts.push(at(s,-2.1,.02));
 for(let i=10;i<STUB.length;i+=4){const [x,y,z,h]=STUB[i];pts.push([x+cos(h)*2.2,y-sin(h)*2.2,z+.02])}
 const out=[],cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let k=0;k<8;k++){const t=k/8;out.push([0,1,2].map(j=>cr(a[j],b[j],c[j],d[j],t)))}}
 const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 // how far along her line the gate is
 let g=0;for(let i=0;i<out.length;i++)if(hypot(out[i][0]-at(A.gate+4)[0],out[i][1]-at(A.gate+4)[1])<hypot(out[g][0]-at(A.gate+4)[0],out[g][1]-at(A.gate+4)[1]))g=i;
 VERA.P={p:out,L,len:L[L.length-1],gate:L[g]}}
function veraAt(d){const P=VERA.P;let i=0,j=P.L.length-1;while(j-i>1){const m=(i+j)>>1;if(P.L[m]<d)i=m;else j=m}const q=clamp((d-P.L[i])/max(1e-6,P.L[j]-P.L[i])),A_=P.p[i],B=P.p[j];return [lerp(A_,B,q),atan2(B[0]-A_[0],B[1]-A_[1])]}
// she leaves when he is close to the gate, and is at it as he turns in
function veraStep(h){
 if(!VERA.P)veraPath();const me=r.s;
 if(!VERA.on){if(me>A.gate-330&&me<A.gate-60){VERA.on=1;VERA.d=VERA.P.gate-260;VERA.v=12}else return}
 const toGate=VERA.P.gate-VERA.d,myT=max(.5,(A.gate-me)/max(6,r.v));
 let want=VERA.d<VERA.P.gate?clamp(toGate/myT,7,22):min(27,VERA.v+h*5);if(VERA.d>VERA.P.gate-22&&VERA.d<VERA.P.gate+6)want=min(want,9);
 const was=VERA.v;VERA.v=ease(VERA.v,want,1.4,h);VERA.brake=VERA.v<was-.02?1:0;VERA.d+=VERA.v*h;
 const [p0,a0]=veraAt(VERA.d),[,a1]=veraAt(VERA.d+6);VERA.lean=clamp(wrap(a1-a0)/6*VERA.v*VERA.v/9.8*.9,-.5,.5);VERA.pos=p0;VERA.h=a0;
 if(VERA.d>VERA.P.len-4)VERA.on=0}
function veraInView(){if(!VERA.pos)return null;const q=VERA.pos,e=sub(q,eye),D=hypot(...e);if(D>260||dot(e,fwd)<-4)return null;
 const M=mm(tr(q),rz(-VERA.h));
 return {m:CARMESH['996'],k:'bike',s:VERA.d,M,d:D,vis:1,brake:VERA.brake?.9:.12,steer:0,lean:VERA.lean||0,rider:'vera',P:BIKE.rival(W.t,VERA.d,VERA.v,VERA.lean||0,VERA.brake?.9:0)}}
