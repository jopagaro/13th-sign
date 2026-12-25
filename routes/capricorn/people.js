// ---------- CAPRICORN: the people on foot and the cars standing about. Eli (wc_eli is the Sunday Eli of the Rivalry page, w_eli) and Conrad (wc_conrad, castkit/race.py) ----------
// Two places to stand: the forecourt at the foot and the parking at the top. Both are on straight road, so a person's place is (s, x) on the road's own line
// and a is the way they face against the road (0 up the road, + to its right). The model and its clips are the cast's own (RIDER.stand draws them).
const NOAIR=[0,0,0,0];
const inRect=(s,x,[s0,s1],[x0,x1],m=0)=>s>s0-m&&s<s1+m&&x<x0+m&&x>x1-m;
const BLOCK=[];                                        // [s0,s1,x0,x1] (x0 > x1): things that stand in the way
// where the ground is at a place: the forecourt, the top, else the road
const zAt=s=>s<M.fc-10?height(s):s<FC.s[1]+3?YZ:s>M.top-20&&s<M.lot+10?TZ:height(s);
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]);
 const L=LODGE;BLOCK.push([L.s[0],L.s[1],L.x[1],L.x[0]]);
 if(typeof VSSG==='object')for(const [s,x,ds,dx] of VSSG.box)b(s,x,ds,dx);   // visual-sat-sun: the lodge's planters, bench, call post (vss-cap.js)
 for(const e of [-1,1]){b(GATE.s,e*8.1,1.15,1.15);b(GATE.s-3.3,e*7.05,2.25,.3)}   // the piers of the Front Gates and their open leaves (fix-approaches: ../shared/gates.js, on the gate line as the Rivalry's, ±8.1; leaves folded back inside)
 // the garages: their front wall, except into thirteen, a step
 const g13=GAR.s0+12*GAR.w;BLOCK.push([GAR.s0,g13+.15,GAR.x+.1,GAR.x-7],[g13+GAR.w-.15,GAR.s0+13*GAR.w+.3,GAR.x+.1,GAR.x-7]);
 b(BARRIER.s,BARRIER.x,.25,.25);for(const e of [-1,1])b(BARRIER.s+.8,e*5,.5,.5);
 if(ARMUP<.5)BLOCK.push([BARRIER.s-.12,BARRIER.s+.12,BARRIER.x,BARRIER.x-BARRIER.len]);
 for(const k in CARS){const c=CARS[k];if(c.show&&!c.world)carBlock(b,c.s,c.x,c.a||0,2.35,1.0)}             // fix-clipping: was (1.0, 2.35), turned 90°
 if(typeof r!=='undefined'&&r&&r.x<100&&W.ph!=='race')carBlock(b,r.s,r.x,r.yaw,2.3,.95);
 // the top: the dome's rise, the wall round the parking
 BLOCK.push([TOP.lot[0],TOP.lot[1],TOP.x[1]+.6,TOP.x[1]-2])}
// where one can walk: the forecourt (and into thirteen), the top's parking and the road beside it
function area(s,x){return inRect(s,x,[M.start+4,GATE.s-1],[8.6,-8.6])||inRect(s,x,[GATE.s-1,GATE.s+40],[6.8,-6.8])||inRect(s,x,[FC.s[0]+1,FC.s[1]+6],[4.4,GAR.x+.2])||(s>GAR.s0+12*GAR.w&&s<GAR.s0+13*GAR.w&&x<GAR.x+.3&&x>GAR.x-GAR.deep+.6)||inRect(s,x,[M.top-12,TOP.lot[1]-.5],[3.6,TOP.x[1]+.6])}
function free(s,x,who){
 if(!area(s,x))return false;
 const inB=(s,x,[s0,s1,x0,x1])=>s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3;
 for(const b of BLOCK)if(inB(s,x,b)&&!(who&&inB(who.s,who.x,b)))return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&hypot(p.s-s,p.x-x)<.55&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;
 return true}
const PEOPLE_ON=[];
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:0,hide:false,lift:0},o);   // motion-player: speed 0 = their own pace (npcPace, ../shared/npcwalk.js; was 1.35)
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>{const o=at(p.s,p.x);o[2]=zAt(p.s)+p.lift-(p.s<M.fc-10?.08*sm(3.7,4.8,abs(p.x)):0);return o};   // off the paving at the gates, on the verge
const headPos=p=>add(posOf(p),[0,0,1.62]);
const yawOf=p=>heading(p.s)+p.a;
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run};}
function clipOf(p,I){
 if(p.once)return p.once.clip;
 if(p.v>.25)return p.go&&p.go.run?'run':'walk';
 if(p.talk&&p.want==='stand'&&I.clips.talk)return 'talk';
 if(p.hold&&I.clips.hold)return 'hold';
 return p.want}
// motion-player: on foot the legs are npcLegs (../shared/npcwalk.js: phase by distance, the walk into the run on one phase, the stop on to the
// passing pose, stepped standing turns); a one-off clip keeps its own weights as before
function clips(p,h,I){
 if(!p.once)npcLegs(p,h,I,p.talk&&p.want==='stand'&&I.clips.talk?'talk':p.hold&&I.clips.hold?'hold':p.want,7);
 else{const c=clipOf(p,I);for(const k in I.clips){const on=k===c?1:0;p.w[k]=on}}
 if(p.once){const o=p.once,sec=I.clips[o.clip][2],q=(W.t-o.t0)/sec;p.ph[o.clip]=min(.999,q);if(q>=1){p.once=null;if(o.then)o.then()}}
 for(const k of ['stand','talk','hold'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}
function stepPerson(p,h,t){   // motion-player: a real speed, eased and capped turns, a side step when blocked (../shared/npcwalk.js)
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 if(p.go&&p.go.pts.length&&!p.once)move=npcGo(p,h,I);
 else if(p.aim!=null){const tgt=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tgt,h,NPCW.turn)}
 else npcCoast(p,h);
 p.v=move;clips(p,h,I);faceStep(p,h,t)}
// the head: to whoever speaks, else to whoever they talk to, else a little about
function faceStep(p,h,t){
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look||(W.talking&&W.speaker!==p?W.speaker:null);
 if(L&&L!==p&&!L.hide){const a=L.pos?L.pos:headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-yawOf(p);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
const wrap=a=>atan2(sin(a),cos(a));
// draws everyone on foot, and for a shadow map S as shadows only; and the form in Conrad's hand
function drawPeople(t,S){
 const see=(p,far)=>{const e=sub(p,eye),d=hypot(...e);if(d>far||!S&&(dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2))return 0;return d||.01};
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),d=see(o,S?min(70,S.half+14):170);if(!d)continue;
  const M=mm(tr(o),rz(-yawOf(p))),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push(['stand',0,1]);
  ACT.stand(p,M,NOAIR,{d:S?99:d,shade:S&&S.p,moves:mv,head:p.face,jaw:p.jaw,blink:p.blink});p.M=M}   // motion-acting: gestures, nods, glances, weight shift, reach (people/acting.js)
 // the clipboard: in Conrad's hand while he has it (in front of him at the height of a hand held out), in Eli's while he initials it
 const c=W.conrad,e=W.eli;PIECES.clip.on=0;PIECES.pen.on=0;
 const holder=FORM.with==='eli'?e:FORM.with==='conrad'?c:null;
 if(holder&&!holder.hide&&holder.M){PIECES.clip.on=1;PIECES.clip.M=mm(holder.M,mm(tr([0,.38,1.04]),rx(-.55)));if(FORM.with==='eli'){PIECES.pen.on=1;PIECES.pen.M=mm(holder.M,mm(tr([.08,.36,1.09]),rz(.5)))}}
 PIECES.arm.M=armMatrix();
 gl.bindVertexArray(null)}

// ----- the cars -----
// Conrad's: a silver gullwing grand tourer. The kit has none: its V10 coupe, in a deep silver with chrome, with its doors made to open upward (GULL below).
// It stands nose to the barrier beside where Eli stops, and at the top where it rolled to
const SLRSILVER=paintFinish([.56,.575,.59],{flake:.7,rims:'silver',chrome:true});
const CARS={
 slr:{mesh:'slr',paint:SLRSILVER,s:BAYS.slr[0],x:BAYS.slr[1],a:0,show:1}};
// The doors. The V10 has none of its own: each is cut out of its body, its roof and its side glass by where it is (between the seams in front of and behind
// the door, from the sill up over the roof's edge) and hung on a part of its own from a hinge along the roof near its middle. GULL.want: 1 open, 0 shut
// cars-models (23 Dec): Conrad's car is the SLR's own body now (cars/src/slr.py: door from y -1.08 to .05 under a roof 1.29 high, belt .86-.90);
// the cut and the hinge below are measured off it
const GULL={b:null,open:0,want:0,parts:[],H:[.30,1.26],A:1.12,k:'slr'};
function gullPrep(){const o=data.models&&data.models[GULL.k];if(o&&o.bin)GULL.b=decode(o.bin)}
function gullBuild(){
 const m=CARMESH[GULL.k],o=data.models&&data.models[GULL.k],b=GULL.b;if(!m||!m.parts||!o||!b)return;const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
 // x is outward from the middle, the normal's x outward too (the glass faces either way)
 const isDoor=(kind,x,y,z,nx)=>kind==='body'?x>.5&&y>-1.04&&y<.07&&z>.24&&z<.905&&nx>-.3:kind==='glass'?x>.2&&y>-1.06&&y<.25&&z>.82&&abs(nx)>.55:x>.30&&y>-1.06&&y<.25&&z>.84&&y<.15-(z-.90)*1.0;
 for(const [pi,key,kind] of [[10,'s','body'],[11,'s','roof'],[11,'g','glass']]){const q=o.parts[pi]&&o.parts[pi][key];if(!q||!m.parts[pi])continue;const [v,n,t]=q,ib=v+18*n;
  const P=i=>{const a=v+18*i;return [dv.getInt16(a,true)/9000,dv.getInt16(a+2,true)/9000,dv.getInt16(a+4,true)/9000,dv.getInt8(a+6)/127]};
  const keep=[],side={1:[],'-1':[]};
  for(let j=0;j+2<t;j+=3){const ix=[dv.getUint16(ib+2*j,true),dv.getUint16(ib+2*j+2,true),dv.getUint16(ib+2*j+4,true)],p=ix.map(P),c=[0,1,2,3].map(k=>(p[0][k]+p[1][k]+p[2][k])/3),sg=c[0]<0?-1:1;
   (isDoor(kind,c[0]*sg,c[1],c[2],c[3]*sg)?side[sg]:keep).push(ix[0],ix[1],ix[2])}
  m.parts[pi][key]={vao:meshVao(b,v,n,new Uint16Array(keep)),t:keep.length};
  for(const sg of [1,-1]){const L=side[sg];if(!L.length)continue;const e={p:1,m:I.slice(),door:sg};e[key]={vao:meshVao(b,v,n,new Uint16Array(L)),t:L.length};m.parts.push(e);GULL.parts.push(e)}}
 GULL.b=null}
// how far open: each door turns up and out about the hinge (right: about +y one way, left the other)
function gullPose(){const a=sm(0,1,GULL.open)*GULL.A,[hx,hz]=GULL.H;for(const e of GULL.parts){const s=e.door;e.m=mm(tr([s*hx,0,hz]),mm(ry(-s*a),tr([-s*hx,0,-hz])))}}
function gullStep(h){GULL.open=clamp(GULL.open+clamp(GULL.want-GULL.open,-h/1.1,h/1.1))}
function parkedInView(){gullPose();rigDoors();const out=[];if(anyOpen(RDOOR))doorsOf(out,'red',RDOOR,surface(r.s,r.x,r.yaw),null,r.s,3);for(const k in CARS){const c=CARS[k];if(!c.show)continue;const m=CARMESH[c.mesh]||streetMesh(c.mesh);if(!m)continue;
 // motion-cars: on the ground under its four wheels (routes/shared/carpath.js ground: height, pitch and roll from the road or the forecourt
 // there, so it climbs and leans with the road as the Porsche does; it used to sit level at one height), and steered, rolled and sprung (dress)
 const zg=(s,x)=>c.road?at(s,x)[2]:zAt(s),G=c.world?null:CARPATH.ground(c.s,c.x,c.a||0,zg);
 const q=c.world||[...at(c.s,c.x).slice(0,2),G.z],M=c.world?mm(tr(q),rz(-c.h)):mm(tr(q),mm(rz(-(heading(c.s)+c.a)),mm(rx(G.pitch),ry(G.roll)))),e=sub(q,eye),z=dot(e,fwd),d=hypot(...e);if(d>320||z<-6||abs(dot(e,right))>z*1.9/focus+7)continue;
 const o={m,k:'car',s:c.roll??c.s,M,d:max(z,1),vis:1,paint:c.paint,brake:c.brake||0,steer:c.steer||0,lean:0};if(c.who){o.ph=1;o.who=c.who}out.push(o);
 CARPATH.dress(o,{steer:c.steer||0,odo:c.roll??c.s,body:c.body})}
 return out}
// the form: four pages, Conrad's; with whom it is ('conrad', 'eli' or nobody), the page open, which are initialled
const FORM={with:null,page:0,done:[0,0,0,0],open:0,t:0};
