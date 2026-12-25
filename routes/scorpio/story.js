// ---------- SCORPIO, before the race: Orpheus on foot (Leo in his booth, Scarlett at the piano), the kerb (Bianca takes the Porsche, Eli gets on
// the black bike), and the race from there. One page, one picture: no cut and no black between Orpheus's door and the lights ----------
// The words are in ../../writing/saturday (sat-leo, sat-scarlett, sat-your-car, road: scorpio). Steps of Saturday: scorpio-orpheus (on foot),
// scorpio-kerb (at the kerb), scorpio (the race). WIRING.md has them for ../../systems/saturday.js; until they are there they are added below.
// Opened alone (no #m=) or with ?test there is no story: the page is the race, as before.
// Street metres as the rest of this road has them: s along Orpheus's street (the race goes +s), x across it (Orpheus's side +x; its front at
// x = ORPHE(), about 9.9). Room metres (room.js): u = s - ORPH.s, w = x - ORPHE().
// ----- the story: road-story.js (loaded before this file) has started Sign13 and shows the chapter card -----
const STORY=(()=>{
 if(testing||!window.Sign13||!/[#&]m=/.test(location.hash))return null;const S=window.Sign13;if(!S.mission||!S.mission.here)return null;
 const st=S.mission.step();if(!st||!/^scorpio/.test(st.id))return null;
 const style=document.createElement('style');style.textContent='.s13.walking .s13-obj{display:block}';document.head.append(style);
 return {S,step:st.id}})();
const TINTS={LEONARDO:'#e2b23c',SCARLETT:'#c8394c',BIANCA:'#d8c7a6',ELI:'#ffb3a3'};
// ph: none (loading), walk (on foot), kerb (at the kerb, the story moves everybody), out (the two bikes roll to the line), race
const W={ph:STORY?'none':'race',t:0,beat:'',talking:false,busy:false,camA:PI/2,camFrom:null,blend:1,lastCam:null,prompt:'',act:null,shot:null,shotT:0,bars:0};
// skip-race (24 Dec): the scenes ESC skips (../../racekit/main.js cutKind): every scripted beat inside Orpheus (W.busy: the room, the booth, Scarlett),
// the kerb (the keys to Bianca, the Porsche going, the helmet, onto the bikes) and the ride out to the line. Walking about is the player's.
// undefined: the kit decides (the fly-by, the race and its finish)
window.RACE_CUT=()=>{if(!STORY)return;const p=W.ph;
 if(p==='race')return undefined;
 if(p==='walk')return !!W.busy;
 return p==='kerb'||p==='out'};
const byName=n=>({ELI:W.eli,LEONARDO:W.leo,BIANCA:W.bianca,SCARLETT:W.scarlett})[n];
const wait=ms=>new Promise(res=>STORY?STORY.S.after(ms,res):setTimeout(res,ms));
const until=(f,ms=6e4)=>new Promise(res=>{const t0=performance.now();W.waiting=(W.waiting||0)+1;const k=setInterval(()=>{if(f()||performance.now()-t0>ms){clearInterval(k);W.waiting--;res()}},30)});
function objective(t){if(STORY)STORY.S.mission.objective(t||null)}
const wrapA=a=>atan2(sin(a),cos(a)),wrap=wrapA;   // motion-player: wrap for ../shared/npcwalk.js and walker.js
const near=(p,s,x,d)=>hypot(p.s-s,p.x-x)<d;
const U=(u,w)=>[ORPH.s+u,ORPHE()+w];                 // room metres to street metres
// a conversation: whoever speaks is looked at; cues go to opts.cue. id: a dialogue's name, or an array of lines (then flag: its dlg. flag)
function talk(id,opts={}){
 if(!STORY)return Promise.resolve();const S=STORY.S;W.talking=true;let last=null;const people=(opts.with||[]).map(byName).filter(Boolean);
 return S.dialogue.play(id,{onLine(who,l,i,info){W.li=i;W.lid=typeof id==='string'?id:'lines';if(info&&info.skipped){if(l.cue&&opts.cue)opts.cue(l.cue,true);return}
   for(const p of PEOPLE_ON)p.talk=0;if(l.cue){W.speaker=null;if(opts.cue)opts.cue(l.cue);return}
   const p=byName(who);if(p){p.talk=1;for(const q of people)if(q!==p&&!q.fixLook)q.look=p;if(!p.fixLook)p.look=last&&last!==p?last:people.find(q=>q!==p)||null;W.speaker=p}last=p||last;if(opts.line)opts.line(who,l,i)}})
  .then(()=>{for(const p of PEOPLE_ON)p.talk=0;W.talking=false;W.speaker=null;if(opts.flag)S.flag('dlg.'+opts.flag,1)})}

// ----- the people on foot (as ../virgo/people.js and ../leo/people.js have them, on this street and in Orpheus) -----
const PEOPLE_ON=[];
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hh(s,x)*3,look:null,talk:0,go:null,speed:0,hide:false,lift:0},o);   // motion-player: speed 0 = their own pace (npcPace, ../shared/npcwalk.js; was 1.35)
 const I=RIDER.who[model];for(const k in I?I.I.clips:{stand:1})p.ph[k]=hh(s+k.length,x);PEOPLE_ON.push(p);return p}
// how high the ground is: the road, the pavement (15 cm), Orpheus's floor
function zAt(s,x){const E=ORPHE(),k=kerbAt(s);if(x>E-.35)return RF.o[2]+ORPH.floor;const b=height(s);return x<k-.02?b:x<k+.02?b+.15*sm(k-.02,k+.02,x):b+.15}
const inside=p=>p.x>ORPHE()+ORPH.v0-.1;
// qa-weekend: a seat's M is null until carStep runs; a skip (Esc at the kerb) drew Bianca in that gap and the throw stopped the page
function posOf(p){if(p.seat){const C=p.seat,M=mm(C.M||CAR.M||carMatrix(),tr(C.at));return [M[12],M[13],M[14]+p.lift]}const q=at(p.s,p.x);q[2]=zAt(p.s,p.x)+p.lift;return q}
const headPos=p=>add(posOf(p),[0,0,p.w.sit>.5?1.2:1.6]);
// motion-player: the legs are npcLegs (../shared/npcwalk.js: phase by distance, the walk into the run on one phase, the stop on to the passing
// pose, stepped standing turns)
function clips(p,h,I){
 npcLegs(p,h,I,p.talk&&I.clips.talk&&p.want==='stand'?'talk':p.want,7);
 for(const k of ['stand','talk','sit'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2]}
function walkTo(p,pts,face,o={}){p.go={pts:pts.map(q=>q.slice()),face,run:!!o.run};p.aim=null;if(o.ghost)p.ghost=1}
function stepPerson(p,h,t){   // motion-player: a real speed, eased and capped turns, a side step when blocked (../shared/npcwalk.js)
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;let move=0;
 if(p.go&&p.go.pts.length){move=npcGo(p,h,I);if(!p.go){p.wait=0;if(p.auto!==2)p.ghost=0}}
 else if(p.aim!=null){const tg=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;npcTurn(p,tg,h,NPCW.turn)}
 else npcCoast(p,h);
 p.v=move;clips(p,h,I);faceStep(p,h,t)}
// the head: to whoever speaks, else to whoever they look at, else a little about
function faceStep(p,h,t){
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look;
 if(L&&L!==p&&!L.hide){const a=L.pos?L.pos:headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(heading(p.s)+p.a);y=wrapA(y);f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hh(floor(t*3),p.s)*4;p.blink=max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
let AIRV=null;var folkInView;
function drawPeople(t){
 if(!PEOPLE_ON.length||!AIRV)return;
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),e=sub(o,eye),d=hypot(...e);if(d>90||dot(e,fwd)<-2)continue;
  const ins=!p.seat&&inside(p),k=floor(p.s*2)+','+floor(p.x*2)+(p.seat?'c':'');if(p.lk!==k||W.t-(p.lt||0)>.25){p.lk=k;p.lt=W.t;p.L=sixAt(add(o,[0,0,1.1]),ins)}
  const yaw=p.seat?p.seat.h:heading(p.s)+p.a,M=mm(tr(o),rz(-yaw)),mv=[];for(const c in p.w)if(p.w[c]>.01)mv.push([c,p.ph[c]||0,p.w[c]]);if(!mv.length)mv.push(['stand',0,1]);
  ACT.stand(p,M,AIRV,{d:max(d,2),near:7,six:p.L,beam:[0,0,0,0],moves:mv,head:p.face,jaw:p.jaw,blink:p.blink})}   // motion-acting: gestures, nods, glances, weight shift, reach (people/acting.js)
 gl.bindVertexArray(null)}

// ----- the Porsche's driver's door (../leo/doors.js, the 911's cut only) -----
const DOORCUT={e911:{rear:z=>-.475,front:.605,lo:.27,card:.64,panel:t=>t.y>-.475&&t.y<.605&&t.My-t.my<.6&&t.z>.27&&t.z<1.0,pane:t=>abs(t.nx)>.5&&t.y>-.42&&t.y<.62,seal:[-.38,.56,.86],hx:.87}};
const INOUT={e911:{stand:[-1.2,-.25],seat:[-.338,.167,-.125]},bike:{stand:[-.72,-.12],seat:[0,-.22,.36]}};
let RAWRIG=null,RAWP=null;
function doorsRaw(){if(Array.isArray(pts[10].s)&&Array.isArray(pts[12].s)&&pts[11].s){RAWRIG=decode(data.bin);RAWP={p10:pts[10].s.slice(),p12:pts[12].s.slice(),p11:{s:pts[11].s.slice(),g:pts[11].g.slice()}}}}
function split(b,[v,n,t],which,keep){const V=new DataView(b.buffer,b.byteOffset+v,18*n),ix=new Uint16Array(b.buffer.slice(b.byteOffset+v+18*n,b.byteOffset+v+18*n+2*t)),L=[[],[],[],[]];
 const g=(i,o)=>V.getInt16(i*18+o,true)/9000,T={};
 for(let i=0;i<t;i+=3){const A=ix[i],B=ix[i+1],C=ix[i+2];T.x=(g(A,0)+g(B,0)+g(C,0))/3;T.y=(g(A,2)+g(B,2)+g(C,2))/3;T.z=(g(A,4)+g(B,4)+g(C,4))/3;T.my=min(g(A,2),g(B,2),g(C,2));T.My=max(g(A,2),g(B,2),g(C,2));T.mz=max(g(A,4),g(B,4),g(C,4));T.lz=min(g(A,4),g(B,4),g(C,4));
  T.nx=(V.getInt8(A*18+6)+V.getInt8(B*18+6)+V.getInt8(C*18+6))/381;if(keep&&!keep(T))continue;const k=which(T);L[0].push(A,B,C);if(k!==2)L[k<0?2:k>0?3:1].push(A,B,C)}
 const buf=l=>l.length?{vao:meshVao(b,v,n,new Uint16Array(l)),t:l.length}:null;return {all:buf(L[0]),body:buf(L[1]),L:buf(L[2]),R:buf(L[3])}}
function doorCut(k,b,p10,p12,p11){const D=DOORCUT[k],sd=(t,ok)=>ok?(t.x<0?-1:1):0;
 return {b10:split(b,p10,t=>sd(t,abs(t.x)>.5&&D.panel(t))),b12:split(b,p12,t=>abs(t.x)>D.card&&t.z>D.lo&&t.y>D.rear(t.z)&&t.y<D.front?t.my>D.rear(t.z)-.03&&t.My<D.front+.03?sd(t,1):2:0),
  s11:split(b,p11.s,t=>sd(t,abs(t.x)>.55&&t.y>D.seal[0]&&t.y<D.seal[1]&&t.z<D.seal[2])),g11:split(b,p11.g,t=>sd(t,D.pane(t)))}}
const doorMesh=(C,sd)=>({parts:[{p:-1,m:I,s:C.b10[sd]},{p:0,m:I,s:C.b12[sd]},{p:0,m:I,s:C.s11[sd],g:C.g11[sd]}].filter(q=>q.s||q.g).map(q=>({...q,s:q.s||null}))});
const DOOR3D={};
// the 911 as a car of its own, made from the rig's parts ('red'), with and without its doors ('red_open')
function cutDoors(){
 if(!RAWRIG||!RAWP||CARMESH.red)return;const C=doorCut('e911',RAWRIG,RAWP.p10,RAWP.p12,RAWP.p11),roof={s:pts[11].s,g:pts[11].g};
 const make=(rf,C)=>({parts:pts.slice(0,16).map((q,i)=>({p:q.p,m:i===0?I:q.rest,steer:i===4||i===8,spin:i===3||i===5||i===7||i===9,s:i===11?rf.s:C&&i===10?C.b10.body:C&&i===12?C.b12.body:q.s,g:i===11?rf.g:q.g})),
  wheelR:.318,seat:[0,0,0],head:CARMESH.e911.head,tail:CARMESH.e911.tail,len:0});
 CARMESH.red=make(roof);CARMESH.red_open=make({s:C.s11.body,g:C.g11.body},C);DOOR3D.red={C,L:doorMesh(C,'L'),R:doorMesh(C,'R')};RAWRIG=null;RAWP=null}
const anyOpen=D=>D&&(D.L>.002||D.R>.002);
function hinge(sd,q,max){const D=DOORCUT.e911,x=(sd==='L'?-1:1)*D.hx;return mm(tr([x,D.front,0]),mm(rz((sd==='L'?-1:1)*max*sm(0,1,q)),tr([-x,-D.front,0])))}
function doorsOf(out,D,B,d){const M3=DOOR3D.red;if(!M3)return;for(const sd of ['L','R'])out.push({m:M3[sd],k:'car',s:0,M:mm(B,hinge(sd,D[sd],D.max)),d,vis:1,paint:null,brake:0,steer:0,lean:0})}
// a point of a car or bike in its own metres (x to its right, y ahead) as street metres
const carPt=(c,lx,ly)=>[c.s+ly*cos(c.a)-lx*sin(c.a),c.x+ly*sin(c.a)+lx*cos(c.a)];

// ----- at the kerb: the Porsche (Eli's, Bianca drives it to the plaza), Bianca's Maserati, Scarlett's two MV Agustas -----
// KERB: where they stand, street metres (the race's grid is s 0, x 1.5 for him, s 6, x -1.6 for her)
const KERB={porsche:[-11,5.3],maserati:[-17.5,5.3],black:[-4.6,5.75],red:[-2.0,5.75],eli:[-7.6,7.55,.35]};
const CAR={s:KERB.porsche[0],x:KERB.porsche[1],a:0,show:1,D:{L:0,R:0,toL:0,toR:0,max:.95},run:null,M:null};
const BIKES={black:{s:KERB.black[0],x:KERB.black[1],a:0,lean:.13,who:null,paint:[.0010,.0010,.0013],path:null},red:{s:KERB.red[0],x:KERB.red[1],a:0,lean:.13,who:null,paint:[.348,.0011,.0037],path:null}};
// Bianca's 2006 Maserati GranSport: the kit's front-engined tourer in Blu Mediterraneo, the same car and paint as ../libra/people.js (MASPAINT)
const MAS={mesh:'gransport',s:KERB.maserati[0],x:KERB.maserati[1],paint:typeof paintFinish==='function'?paintFinish([.022,.042,.135],{flake:.55,size:1.6,pearl:[.07,.13,.34,.3],rims:'silver',chrome:true}):[.022,.042,.135]};
// the way the Porsche goes: out from the kerb, down the street to the crossing, right into Union Street towards the plaza (world points)
let CARWAY=null;   // motion-cars: was CARPATH, the name of routes/shared/carpath.js now loaded on this page
function carPath(){if(CARWAY)return CARWAY;let sc=150,best=1e9;for(let s=100;s<200;s+=.5){const d=hypot(at(s)[0]-KUX.p[0],at(s)[1]-KUX.p[1]);if(d<best){best=d;sc=s}}
 const P=[at(CAR.s,CAR.x),at(CAR.s+6,3.9),at(CAR.s+14,2.8),at(60,2.7),at(sc-14,2.7)];   // motion-cars (wave 3): out to 3.9 (was 4.4) by 6 m: the old line's kerb side ran 21 cm into the two parked bikes ahead
 const d=[sin(KUX.h),cos(KUX.h)],rt=[cos(KUX.h),-sin(KUX.h)],c=KUX.p,o=k=>[c[0]+d[0]*k+rt[0]*2.7,c[1]+d[1]*k+rt[1]*2.7,c[2]];
 P.push(o(-3),o(14),o(60),o(400));
 const cr=(a,b,c,d_,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d_)*t*t+(-a+3*b-3*c+d_)*t*t*t),out=[];
 for(let i=0;i<P.length-1;i++)for(let k=0;k<12;k++){const t=k/12,A=P[max(0,i-1)],B=P[i],C=P[i+1],D=P[min(P.length-1,i+2)];out.push([0,1,2].map(j=>cr(A[j],B[j],C[j],D[j],t)))}
 out.push(P[P.length-1]);const L=[0];for(let i=1;i<out.length;i++)L.push(L[i-1]+hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
 return CARWAY={pts:out,P,L,len:L[L.length-1],at(d){let i=1;while(i<L.length-1&&L[i]<d)i++;const q=clamp((d-L[i-1])/max(1e-6,L[i]-L[i-1])),a=out[i-1],b=out[i];return {p:lerp(a,b,q),h:atan2(b[0]-a[0],b[1]-a[1])}}}}
// motion-cars: the pull-out driven as a car (routes/shared/carpath.js) on the same way (carPath's points, in a frame of world y along and
// world x across, so its heading is the world heading): off the kerb from its own heading, unhurried at first, no faster round the corner into
// Union Street than the grip there, then on up to 13 m/s; the heading only from where it rolls, the front wheels steered for the bend, the
// wheels rolled by the distance, brake lamps when it brakes, the body on its springs (squat, lean, dive) and pitched with the street's slope
function carGo(){const R=CAR.run,W_=carPath(),pts=W_.P.map(p=>[p[1],p[0]]);   // its own points: their uneven spacing threw the old spline's line sideways by a metre at 7 m
 R.M=CARPATH.manoeuvre([{pts,top:d=>d<10?mix(3.5,13,d/10):13,acc:2.2,lat:2.6}],{s:CAR.M?CAR.M[13]:at(CAR.s,CAR.x)[1],x:CAR.M?CAR.M[12]:at(CAR.s,CAR.x)[0],a:CAR.h??heading(CAR.s)+CAR.a,v:0,odo:CAR.s},{wb:2.35});R.B={py:-.2,pz:.3}}
function carMatrix(){if(CAR.run&&CAR.run.M){const R=CAR.run,Q=R.M,W_=carPath(),z=W_.at(R.d).p[2],dz=W_.at(R.d+1.3).p[2]-W_.at(max(0,R.d-1.3)).p[2];CAR.h=Q.a;
  return mm(mm(mm(tr([Q.x,Q.s,z]),rz(-Q.a)),rx(atan(dz/2.6))),R.body||I)}
 if(CAR.run){const R=CAR.run,{p,h}=carPath().at(R.d);CAR.h=h;return mm(tr(p),rz(-h))}CAR.h=heading(CAR.s)+CAR.a;return mm(tr(at(CAR.s,CAR.x)),rz(-CAR.h))}
function carStep(h){const D=CAR.D;for(const k of ['L','R'])D[k]=clamp(D[k]+clamp(D['to'+k]-D[k],-h/.55,h/.55));
 const R=CAR.run;if(R){R.t+=h;if(!R.M)carGo();const Q=CARPATH.step(R.M,h);R.v=Q.v;R.d=Q.c.d;R.body=CARPATH.body(R.B,h,{acc:Q.acc,lat:Q.lat});   // motion-cars: was R.v eased in time
  if(Q.done||R.d>=carPath().len-2||R.d>260){CAR.show=0;CAR.run=null;if(W.bianca)W.bianca.hide=1}}
 CAR.M=carMatrix();const b=W.bianca;if(b&&b.seat){b.seat.M=CAR.M;b.seat.h=CAR.h}}
// the bikes: standing on their stands, or ridden slowly to the line (path: from where they stand to their places on the grid)
function bikeMatrix(b){const p=at(b.s,b.x,0);return mm(tr(p),mm(rz(-heading(b.s)-b.a),ry(b.lean)))}
// motion-cars: ridden as motorcycles (routes/shared/carpath.js, wheelbase 1.43): off the stand from where each stands on the same points to
// its place on the grid, rolling away gently and stopping there facing up the street; the heading only from where it rolls (it used to snap to
// the line's direction on the first frame), the bars turned for the bend, the lean from the bend at that speed and off the stand eased, the
// wheels rolled by the distance. The red one still goes 0.6 s after the black one
function bikeStep(b,h){const P=b.path;if(!P)return;P.t+=h;if(P.t<0)return;
 if(!P.M)P.M=CARPATH.manoeuvre([{pts:P.pts,top:P.top||2.6,acc:1.3,brake:1.1,lat:1.8,end:0}],{s:b.s,x:b.x,a:b.a||0,v:0,odo:b.odo||0},{wb:1.43,maxSteer:2.6,rate:5,holdBrake:.4});
 const Q=CARPATH.step(P.M,h);b.s=Q.s;b.x=Q.x;b.a=Q.a;b.v=Q.v;b.odo=Q.odo;b.steer=Q.done?0:Q.steer;b.lean=ease(b.lean,Q.done?0:clamp(-atan(Q.lat/9.81),-.3,.3),5,h);
 if(Q.done){b.path=null;b.done=1;b.lean=0;b.v=0;b.steer=0}}
// what parkedInView draws besides: the two cars at the kerb (the Porsche without its door while it is open), the two bikes
let park0,fleet0,AIRF=null;
function kerbInView(out){
 const vis=(p,r=4)=>{const e=sub(p,eye);return hypot(...e)<260&&dot(e,fwd)>-r};
 if(CARMESH[MAS.mesh]){const p=at(MAS.s,MAS.x);if(vis(p))out.push({m:CARMESH[MAS.mesh],k:'car',s:MAS.s,M:mm(tr(p),rz(-heading(MAS.s))),d:hypot(...sub(p,eye)),vis:1,paint:MAS.paint,brake:0,steer:0,lean:0})}
 if(CAR.show&&!CAR.run&&CARMESH.red){const open=anyOpen(CAR.D),M=CAR.M||carMatrix(),p=[M[12],M[13],M[14]];if(vis(p)){const m=open?CARMESH.red_open:CARMESH.red;out.push({m,k:'car',s:CAR.s,M,d:hypot(...sub(p,eye)),vis:1,paint:null,brake:0,steer:0,lean:0});
  if(open)doorsOf(out,CAR.D,mm(mm(mm(M,m.parts[0].m),m.parts[1].m),m.parts[10].m),3)}}
 for(const k of ['black','red']){const b=BIKES[k];if(b.hide)continue;const M=bikeMatrix(b),p=[M[12],M[13],M[14]];if(!vis(p))continue;
  out.push({m:CARMESH['996'],k:'bike',s:b.odo||b.s,M,d:max(1,hypot(...sub(p,eye))),vis:1,paint:b.paint,brake:0,steer:b.steer||0,lean:b.lean,rider:b.who||'none',P:b.who?BIKE.rival(W.t,b.odo||b.s,b.v||0,b.lean,(b.v||0)>.3?0:1):null,cool:1})}}

// ----- what is in the way on foot, street metres; inside, room.js's own list -----
function free(s,x,who){
 const E=ORPHE(),w=x-E,u=s-ORPH.s,r=who&&who.player?.24:.27;
 if(w>ORPH.v0-.05){if(!roomFree(u,w,r)&&!(abs(u)<ORPH.door-.3&&w<ORPH.v0+.35))return false}
 else if(w>-.9){if(abs(u)>ORPH.door-.3)return false}
 else{if(s<-30||s>32||x<-4.6)return false;
  // the rope either side of the red carpet (from the canopy's poles to the door), the canopy's poles, the valet's stand, the street lamp
  for(const e of [-1,1]){if(abs(u-e*1.5)<.06+r&&w>-2.1&&w<-.75)return false;for(const pw of [-.8,-2.05,-3.3])if(hypot(u-e*1.5,w-pw)<.05+r)return false;if(hypot(u-e*2.55,w+3.2)<.06+r)return false}
  if(u>4.2-r&&u<4.8+r&&w>-3.1-r&&w<-2.6+r)return false;if(hypot(s-30,x-(kerbAt(30)+.5))<.2+r)return false;
  const box=(cs,cx,a,L,Wd)=>{const ds=s-cs,dx=x-cx,l=ds*cos(a)+dx*sin(a),t=-ds*sin(a)+dx*cos(a);return abs(l)<L+r&&abs(t)<Wd+r};
  if(box(MAS.s,MAS.x,0,2.4,.92))return false;if(CAR.show&&!CAR.run&&box(CAR.s,CAR.x,CAR.a,2.2,.92))return false;
  for(const k of ['black','red']){const b=BIKES[k];if(!b.hide&&box(b.s,b.x,b.a,1.02,.36))return false}}
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.seat&&!p.ghost&&!(who&&who.ghost)){const d=hypot(p.s-s,p.x-x);if(d<(who&&who.player?.5:.6)&&(!who||d<hypot(p.s-who.s,p.x-who.x)))return false}
 return true}

// ----- the cast: who is where when the page opens at each step -----
function cast(){
 PEOPLE_ON.length=0;const E=ORPHE(),bt=ORPH.booth;
 W.eli=person('x_eli',KERB.eli[0],KERB.eli[1],KERB.eli[2],{player:1});
 W.leo=person('l_leonardo',...U(bt[0],bt[1]+1.12),-PI/2);W.leo.look=null;
 // Bianca on the banquette at Leo's left, her back to it (the sit clip's root is .42 in front of the back-rest)
 {const th=-1.25,rr=1.53,u=bt[0]+rr*sin(th),w=bt[1]+rr*cos(th);W.bianca=person('l_bianca',...U(u,w),atan2(bt[1]-w,bt[0]-u),{want:'sit',speed:1.05});W.bianca.w={sit:1};W.bianca.seated=1}
 // Scarlett at the end of the piano, by the window
 W.scarlett=person('l_scarlett',...U(-6.75,1.75),.46,{speed:1.05});   // motion-player: Bianca and Scarlett brisk, 1.05 (were 1.45: the walk clip at 1.5x); Leo his own pace (was 1.3)
 // the barman behind the bar
 W.barman=person('valet',...U(10.75,5.6),PI);
 // the diners: two at a table on the floor, two in the booth at the back on the right
 const seatAt=(u,w,a,model)=>{const p=person(model,...U(u,w),a,{want:'sit'});p.w={sit:1};p.seated=1;p.diner=1;return p};
 {const [tu,tw,ta]=[-3.2,7.0,.3];for(const [e,m] of [[1,'f_m3'],[-1,'f_w3']]){const ca=ta+(e>0?0:PI),cu=tu-sin(ca)*.78,cw=tw-cos(ca)*.78,a=PI/2-ca;seatAt(cu+.37*cos(a),cw+.37*sin(a),a,m)}}
 for(const [th,m] of [[-1.1,'f_m7'],[1.1,'f_w5']]){const u=7.6+1.03*sin(th),w=11.3+1.03*cos(th);seatAt(u,w,atan2(11.3-w,7.6-u),m)}}
// the player's bike stands at the start, unseen, until the race; Scarlett's opponent waits off the road
function parkMe(){Object.assign(r,{s:0,x:RT.startX,yaw:0,v:0,vel:0,end:0});if(r.p)Object.assign(r.p,{v:0})}
function hideHer(){const o=r.o&&r.o[0];if(o){o.s=-1e4;o.v=0;o.x=0;o.y=0;o.lean=0;o.br=0}}

// ----- the beats -----
function begin(id){
 const S=STORY&&STORY.S;W.t=0;cast();parkMe();hideHer();cutDoors();
 if(id==='scorpio-orpheus'){const z=ORPH.floor+1.02;ROOM.helmet={on:1,p:RF(-6.0,2.25,z+.158),a:2.4};ROOM.gloves={on:1,p:RF(-5.55,1.95,z+.02),a:.4};W.holder={helmet:null,gloves:null};W.ph='walk';W.beat='find';W.shot='arrive';W.shotT=0;W.camA=W.eli.a;W.busy=false;W.arrive=1;objective('Find Bianca \u00b7 Orpheus')}
 else if(id==='scorpio-kerb'){W.ph='kerb';kerbNow();kerb()}
 else{W.ph='kerb';kerbNow();mountNow();W.camFrom=GRIDCAM();startRace()}}
// the kerb as sat-your-car finds it: the three of them on the pavement by the bikes, the helmet and the gloves in Scarlett's hands
function kerbNow(){const e=W.eli,b=W.bianca,sc=W.scarlett;
 Object.assign(e,{s:-5.0,x:7.15,a:-PI/2+.3,want:'stand',go:null,aim:null});Object.assign(b,{s:-7.1,x:7.1,a:.2,want:'stand',seated:0,go:null});b.w={stand:1};Object.assign(sc,{s:-3.3,x:7.25,a:PI+.25,go:null});
 W.leo.hide=1;for(const p of PEOPLE_ON)if(p.diner||p===W.barman)p.hide=1;ROOM.helmet={on:1,p:[0,0,0],a:0};ROOM.gloves={on:1,p:[0,0,0],a:0};W.holder={helmet:sc,gloves:sc}}
function mountNow(){for(const [p,k,who] of [[W.eli,'black','elibt'],[W.scarlett,'red','scarlett']]){p.hide=1;BIKES[k].who=who;BIKES[k].lean=0}ROOM.helmet.on=0;ROOM.gloves.on=0;CAR.show=0;W.bianca.hide=1}
// on foot: what E does where Eli stands
function offer(){
 const e=W.eli,b=W.beat;W.prompt='';W.act=null;if(W.ph!=='walk'||W.talking||W.busy||e.go)return;
 const say=(t,fn)=>{W.prompt=t;W.act=fn};
 if((b==='leo'||b==='scarlett'||b==='out')&&near(e,W.leo.s,W.leo.x,3.7)&&inside(e))say(b==='leo'?'The man in the booth':'Leo',()=>beat(b==='leo'?'leo-talk':'leo-again'));
 else if(b==='scarlett'&&(near(e,...U(-3.95,3.15),1.9)||near(e,W.scarlett.s,W.scarlett.x,3.0)))say('The woman at the piano',()=>beat('scarlett-talk'))}
async function beat(k){
 const S=STORY&&STORY.S;if(!S)return;const e=W.eli,bt=ORPH.booth;W.beat=k;
 if(k==='inside'){
  // in through the door: the room, once, from behind him as he comes in, Leo standing in the booth at the far end
  W.busy=true;W.shot='room';W.shotT=0;W.shotCam=null;walkTo(e,[U(0,2.1)],PI/2,{ghost:1});objective('Talk to the man in the booth');
  await wait(3600);W.busy=false;W.shot=null;W.camA=PI/2;W.camFrom={...W.lastCam};W.blend=0;W.beat='leo';return}
 if(k==='leo-talk'||k==='leo-again'){
  W.busy=true;e.auto=1;walkTo(e,[U(0,9.15)],PI/2,{ghost:1});await until(()=>!e.go,6000);e.auto=0;W.shot='booth';W.shotT=0;W.shotCam=null;W.leo.look=e;W.bianca.look=W.leo;
  if(k==='leo-talk')await talk('sat-leo',{with:['ELI','LEONARDO'],cue:c=>{if(c==='leo-waits'){W.leo.talk=0;W.leo.look=e;W.leoGrin=1}}});
  else await talk((Sign13Data.repeat&&Sign13Data.repeat['sat-leo'])||[],{with:['ELI','LEONARDO']});
  W.shot=null;W.busy=false;W.camA=-PI/2+.6;W.camFrom={...W.lastCam};W.blend=0;W.bianca.look=null;W.leo.look=null;
  if(k==='leo-talk'){W.beat='scarlett';objective('The woman at the piano')}else W.beat=W.after||'scarlett';return}
 if(k==='scarlett-talk'){
  W.busy=true;e.auto=1;walkTo(e,[U(-3.95,3.15)],0,{ghost:1});W.scarlett.look=e;await until(()=>!e.go,6000);e.auto=0;e.aim={s:W.scarlett.s,x:W.scarlett.x};W.scarlett.aim={s:e.s,x:e.x};
  W.shot='piano';W.shotT=0;W.shotCam=null;
  await talk('sat-scarlett',{with:['ELI','SCARLETT'],cue:c=>{
   if(c==='key'){W.shot='lid';W.shotT=0;W.keyT=0;ROOM.key={on:1,p:RF(-6.15,1.9,ORPH.floor+1.065),a:.6,slide:0};W.keyTag=1}
   if(c==='the-black-one'){W.shot='curtain';W.shotT=0;W.keyTag=0;ROOM.key.on=0}},
   line:(who,l)=>{if(W.shot==='lid'&&/What's it to/.test(l.text||''))W.shot='piano';if(W.shot==='curtain'&&/twice/.test(l.text||''))W.shot='piano'}});
  W.keyTag=0;if(ROOM.key)ROOM.key.on=0;W.shot=null;
  // they go out to the kerb: Scarlett first, then Bianca from the booth (she is bringing his car); he is free to follow
  W.beat='out';W.after='out';objective('Out to the kerb \u00b7 the black bike');W.busy=false;W.camA=-PI/2;W.camFrom={...W.lastCam};W.blend=0;
  goOut();return}}
// Scarlett and Bianca walk out through the door to the kerb by the bikes
function goOut(){const sc=W.scarlett,b=W.bianca,bt=ORPH.booth;
 sc.look=null;sc.aim=null;W.holder.helmet=sc;W.holder.gloves=sc;walkTo(sc,[U(-6.55,1.0),U(-3.2,1.0),U(-.4,.9),U(-.3,-.6),U(-.4,-2.6),[-3.3,7.25]],PI+.25,{ghost:1});
 standUp(b,()=>walkTo(b,[U(bt[0]-1.2,9.6),U(-.5,6.0),U(-.3,1.3),U(.2,-.6),U(.2,-2.6),[-7.1,7.1]],.2,{ghost:1}))}
function standUp(p,done){const k0=p.w.sit||1;let k=0;p.seated=0;p.once=h=>{k=min(1,k+h/1.0);p.w={sit:k0*(1-sm(0,1,k)),stand:sm(0,1,k)};if(k>=1){p.once=null;p.want='stand';done&&done()}}}
// the kerb: sat-your-car. The keys to Bianca, who drives the Porsche off to the plaza; the helmet and the gloves from Scarlett; the black bike
async function kerb(){
 const S=STORY&&STORY.S;if(!S)return;const e=W.eli,b=W.bianca,sc=W.scarlett;W.ph='kerb';W.busy=true;W.prompt='';objective('');
 // they come out of the door if they are not out yet; he waits for them by the black bike
 e.auto=1;walkTo(e,[[-5.0,7.15]],-PI/2+.35,{ghost:1});W.shot='kerb3';W.shotT=0;W.shotCam=null;
 await until(()=>!e.go&&!b.go&&!sc.go&&!b.once,25000);e.auto=0;e.aim={s:b.s,x:b.x};b.aim={s:e.s,x:e.x};sc.aim={s:e.s,x:e.x};sc.look=e;
 const L=Sign13Data.dialogue['sat-your-car']||[];
 // "I'll bring yours." Bianca holds out her hand: his keys go into it
 await talk(L.slice(0,3),{with:['ELI','BIANCA','SCARLETT'],line:(who,l,i)=>{if(i===0){ROOM.key={on:1,p:handOf(e,.18),a:0,from:e,to:b,t:0}}}});
 // she goes round the front of the Porsche to the driver's door and gets in; the camera stays on her until the car has gone down the street
 W.shot='porsche';W.shotT=0;b.aim=null;b.look=null;walkTo(b,[[-7.45,6.7],[-7.5,3.9],carPt(CAR,...INOUT.e911.stand)],null,{ghost:1});b.auto=2;
 await until(()=>!b.go,12000);CAR.D.toL=1;await wait(700);
 b.ride={t:0,dur:1.6};await until(()=>!b.ride,4000);b.seat={M:null,at:[INOUT.e911.seat[0],INOUT.e911.seat[1],0],h:0};b.lift=INOUT.e911.seat[2];b.w={sit:1};
 await wait(300);CAR.D.toL=0;
 // meanwhile, out of the picture: the tie off, Scarlett's gloves on (l_eli), the helmet in his hands
 e.model='l_eli';ROOM.gloves.on=0;W.holder.helmet=e;
 await wait(900);CAR.run={t:0,d:0,v:0};await until(()=>CAR.run&&CAR.run.d>70||!CAR.run,14000);
 // back to the two of them: he puts the helmet on
 W.shot='helmet';W.shotT=0;W.shotCam=null;e.aim={s:sc.s,x:sc.x};await wait(900);W.helmetOn=0;W.holder.helmet='head';await wait(1300);
 await talk(L.slice(3,5),{with:['ELI','SCARLETT']});S.flag('dlg.sat-your-car',1);
 // "White shirt, bow tie undone, black bike." Each gets on their own
 W.shot='mount';W.shotT=0;W.shotCam=null;sc.look=null;e.look=null;
 walkTo(e,[carPt(BIKES.black,...INOUT.bike.stand)],0,{ghost:1});walkTo(sc,[[-3.3,6.6],[-2.6,5.1],carPt(BIKES.red,...INOUT.bike.stand)],0,{ghost:1});
 await until(()=>!e.go&&!sc.go,9000);
 e.mount={t:0,dur:1.5,b:BIKES.black};sc.mount={t:0,dur:1.5,b:BIKES.red};
 await until(()=>!e.mount&&!sc.mount,5000);
 // they stay sat on the bikes as they are (he in the helmet, she bareheaded) until the camera is off each of them; only then does the kit's
 // rider take that one's place, helmet on, sat up with a boot down (../leo/doors.js unseen). In close on him first, her bike behind the camera
 W.shot='eli-bike';W.shotT=0;
 await until(()=>W.shotT>.9&&offCam(BIKES.red),3500);onBike(sc,'red','scarlett');
 await wait(1300);W.shot='sc-bike';W.shotT=0;
 await until(()=>W.shotT>1.6&&offCam(BIKES.black),4000);onBike(e,'black','elibt');
 await wait(900);
 // off the kerb and to the line, slowly
 W.outFrom={...W.lastCam};W.ph='out';W.shot='out';W.shotT=0;W.out=0;
 BIKES.black.path={t:0,dur:4.2,pts:[[BIKES.black.s,BIKES.black.x],[BIKES.black.s+.8,BIKES.black.x-1.0],[-2.2,2.4],[-.6,1.6],[0,RT.startX]]};   // motion-cars (wave 3): his first turn off the stand tighter (0.8 m on, 1.0 m out; was 1.2, 0.5): his front wheel ran 16 cm into her back wheel
 BIKES.red.path={t:-.6,dur:5.0,pts:[[BIKES.red.s,BIKES.red.x],[BIKES.red.s+1.6,BIKES.red.x-.7],[2.2,1.2],[4.6,-1.4],[6,RT.opponents[0].g[1]]]};
 await until(()=>BIKES.black.done&&BIKES.red.done,9000);await wait(300);startRace()}
// whether the camera shows nothing of somebody sat on a motorcycle (r: how much of them, metres); the kit's camera, as ../leo/doors.js unseen
function offCam(b,r=.9){const e=sub(at(b.s,b.x,.9),eye),z=dot(e,fwd),d=hypot(...e);if(z<-r||d>27*focus)return true;
 return abs(dot(e,right))-r>(z+r)*16/9/focus||abs(dot(e,topV))-r>(z+r)/focus}
function onBike(p,k,who){const b=BIKES[k];p.hide=1;b.who=who;if(p===W.eli){W.holder.helmet=null;ROOM.helmet.on=0}}
// a point at somebody's hands (held out before them, a little to the right), and where the helmet sits on a head
function handOf(p,out=.3,side=.12,z=1.02){const a=heading(p.s)+p.a,o=posOf(p);return [o[0]+sin(a)*out+cos(a)*side,o[1]+cos(a)*out-sin(a)*side,o[2]+z]}
// the race: the riders are the kit's from here, where the walk left them, and the camera holds where it was until the lights go
let step0,cam0,paint0,movie0,ui0,begin0,sound0,env0;
const GRIDCAM=()=>({pos:at(-7.2,.4,2.05),look:at(10,0,1.0),f:46});
function startRace(){
 const S=STORY&&STORY.S;if(W.ph==='race')return;
 W.camFrom={...(W.lastCam||GRIDCAM())};W.ph='race';W.shot=null;BIKES.black.hide=1;BIKES.red.hide=1;FEAT.recover=true;FEAT.splits=true;
 if(S&&S.mission.step()&&S.mission.step().id!=='scorpio')S.goal();
 begin0(false);r.clock=0;FEAT.recover=true}

// ----- each step of the kit while the story has the picture -----
function peopleStep(h){
 for(const p of PEOPLE_ON){if(p.hide)continue;const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)continue;
  if(p.once){p.once(h);faceStep(p,h,W.t);continue}
  if(p.ride){rideIn(p,h);faceStep(p,h,W.t);continue}
  if(p.mount){mountOn(p,h);faceStep(p,h,W.t);continue}
  if(p.seat){p.w={sit:1};p.ph.sit=(p.ph.sit||0)+h/I.clips.sit[2];faceStep(p,h,W.t);continue}
  if(p.seated){p.w={sit:1};p.ph.sit=(p.ph.sit||0)+h/I.clips.sit[2];
   if(p.diner){p.dn=(p.dn||hh(p.s,p.x)*6)-h;if(p.dn<0){p.dn=2+hh(W.t,p.x)*5;p.talk=p.talk?0:1}}faceStep(p,h,W.t);continue}
  if(p===W.eli&&W.ph==='walk'&&!W.busy&&!p.go){npcCoast(p,h);clips(p,h,I);faceStep(p,h,W.t);continue}   // motion-player: the walker's turn, else it dies away
  stepPerson(p,h,W.t)}
 // somebody near the door opens it; it swings back when they have gone through
 const dS=ORPH.s,dX=ORPHE()+.1;ROOM.door.to=PEOPLE_ON.some(p=>!p.hide&&!p.seat&&hypot(p.s-dS,p.x-dX)<2.4)?1:0;ROOM.door.q=clamp(ROOM.door.q+clamp(ROOM.door.to-ROOM.door.q,-h/.7,h/.7))}
// into the Porsche: back to the seat, sit down into it, swing round to face ahead (../leo/doors.js rideStep)
function rideIn(p,h){const R=p.ride;R.t+=h;const k=sm(0,1,R.t/R.dur),c=CAR,S_=INOUT.e911,[s0,x0]=carPt(c,...S_.stand),[s1,x1]=carPt(c,S_.seat[0],S_.seat[1]);
 const m=sm(.08,.8,k),sit=sm(.05,.5,k);p.s=mix(s0,s1,m);p.x=mix(x0,x1,m);p.a=c.a-PI*.5*sin(PI*clamp(k/.9));p.lift=S_.seat[2]*sm(.25,.85,k);
 p.w={stand:1-sit,sit};p.v=0;p.go=null;p.jaw=0;if(R.t>=R.dur){p.ride=null;p.a=c.a}}
// onto a motorcycle: from its left, a leg over, sitting on the seat; the kit's rider then takes over
function mountOn(p,h){const R=p.mount;R.t+=h;const k=sm(0,1,R.t/R.dur),c=R.b,S_=INOUT.bike,[s0,x0]=carPt(c,...S_.stand),[s1,x1]=carPt(c,S_.seat[0],S_.seat[1]);
 const m=sm(.15,.75,k),sit=sm(.3,.85,k);p.s=mix(s0,s1,m);p.x=mix(x0,x1,m);p.a=c.a+.55*sin(PI*sm(0,.9,k));p.lift=S_.seat[2]*sm(.25,.8,k);
 p.w={stand:1-sit,sit};p.v=0;p.go=null;c.lean=ease(c.lean,0,3,h);if(R.t>=R.dur){p.mount=null;p.seated=1;p.want='sit';p.lift=S_.seat[2]}}
// the props in hands: keys from his to hers, the helmet from Scarlett to him and up onto his head, the gloves
function handsStep(h){
 const K=ROOM.key;if(K&&K.on&&K.from){K.t+=h;const q=sm(.6,1.6,K.t);K.p=lerp(handOf(K.from,.3,.1,1.0),handOf(K.to,.3,-.1,1.0),q);K.p[2]+=.08*sin(PI*q);K.a=heading(K.from.s)+K.from.a;if(K.t>2.6)K.on=0}
 else if(K&&K.on&&W.shot==='lid'){W.keyT=(W.keyT||0)+h;const q=sm(.3,1.5,W.keyT);K.p=RF(mix(-6.15,-5.4,q),mix(1.9,2.4,q),ORPH.floor+1.065);K.a=.6+.5*q}
 const H=ROOM.helmet;if(H&&H.on&&W.holder){const who=W.holder.helmet;
  if(who==='head'){const e=W.eli;W.helmetOn=min(1,(W.helmetOn||0)+h/1.1);const q=sm(0,1,W.helmetOn),hb=-.025-.23*(e.w.sit||0),hp=add(add(posOf(e),[sin(heading(e.s)+e.a)*hb,cos(heading(e.s)+e.a)*hb,0]),[0,0,1.685-.4*(e.w.sit||0)]),hd=handOf(e,.28,0,1.05);H.p=lerp(hd,hp,q);H.p[2]+=.25*sin(PI*q);H.s=1+.17*q;H.a=heading(e.s)+e.a+PI*(1-q)}
  else if(who){const tgt=handOf(who,.3,.16,1.02);H.p=H.p&&H.p[0]?lerp(H.p,tgt,min(1,h*4)):tgt;H.a=heading(who.s)+who.a+(who===W.eli?PI:0)}}
 const G=ROOM.gloves;if(G&&G.on&&W.holder){const who=W.holder.gloves;if(who){G.p=lerp(G.p,handOf(who,.28,-.14,1.0),min(1,h*4));G.a=heading(who.s)+who.a}}}
// on foot, keys move Eli about the camera's view; Shift runs. Where he stands where he may not (by a door, say) any step is allowed until he is out
// motion-player: ../shared/walker.js (a real speed, the run clip when he runs, the stride finished on a stop, eased and stepped turns)
function walk(h){
 const p=W.eli,a=action;if(!W.talking&&!p.go)p.want='stand';W.run=!!a.boost;
 return eliWalk(p,h,{f:(+a.gas||0)-(+a.brake||0),sd:(+a.right||0)-(+a.left||0),camA:W.camA,run:!a.boost,hold:W.talking||W.busy})}
// a safety net: held (busy, or walked by the story) for four seconds while nothing goes on, he is given back to the player
function unstick(h){const e=W.eli,idle=!W.waiting&&!W.talking&&!W.shot&&!(STORY&&STORY.S.dialogue.active)&&!e.go&&!e.ride&&!e.mount&&!e.once&&!e.hide;
 if((W.busy||e.auto)&&idle){W.stuckT=(W.stuckT||0)+h;if(W.stuckT>4){W.stuckT=0;W.busy=false;e.auto=0;e.ghost=0;e.aim=null;console.warn('scorpio: gave Eli back after a stall',W.ph,W.beat)}}else W.stuckT=0}
// the beats that follow where he walks
function placeStep(){
 const e=W.eli,S=STORY&&STORY.S;
 if(W.beat==='find'&&inside(e)&&e.x>ORPHE()+1.0)beat('inside');
 if(W.beat==='out'&&!inside(e)&&e.x<ORPHE()-2.2&&e.s<ORPH.s+6){W.beat='kerb';if(S)S.goal();kerb()}}

// ----- the cameras -----
function shotCam(){
 const e=W.eli,sc=W.scarlett,b=W.bianca,sh=W.shot;W.shotT+=1/60;let c=null;const R=RF;
 if(sh==='arrive')c={pos:at(-25.5,3.4,1.9),look:at(-2,8.4,1.55),f:44};
 else if(sh==='room'){const q=sm(0,3.4,W.shotT);c={pos:R(-.75+.3*q,.3+1.0*q,2.05-.1*q),look:R(-.1,10.8,1.45-.1*q),f:48-4*q}}
 else if(sh==='booth'){const sp=W.speaker,w=sp===W.leo?1:sp===e?-1:0;W.hw=ease(W.hw||0,w,.35,1/60);const o=W.hw;
  c={pos:R(1.5-.95*max(0,o)+.6*max(0,-o),8.2+.2*o,1.72),look:R(-.25+.15*o,11.2+.4*max(0,o),1.42),f:40-4*abs(o)}}
 else if(sh==='piano'){const sp=W.speaker,w=sp===sc?1:sp===e?-1:0;W.hw=ease(W.hw||0,w,.35,1/60);const o=W.hw;c={pos:R(-2.4-.25*o,1.0+.15*o,1.62),look:R(-5.35-.45*o,2.45-.25*o,1.42),f:40-3*abs(o)}}
 else if(sh==='lid')c={pos:R(-4.1,.95,1.75),look:R(-5.75,2.15,1.2),f:24};
 else if(sh==='curtain'){const m=at(BIKES.black.s*.8+BIKES.red.s*.2,BIKES.red.x,.75);c={pos:R(-3.2,2.2,1.62),look:m,f:30}}
 else if(sh==='kerb3')c={pos:at(-6.0,4.2,1.55),look:at(-6.05,7.15,1.3),f:42};
 else if(sh==='porsche'){const M=CAR.M||carMatrix(),cp=[M[12],M[13],M[14]+.7],bp=b&&!b.hide&&!b.seat?add(posOf(b),[0,0,1.2]):cp;
  c={pos:at(-2.4,-.6,1.7),look:CAR.run?cp:bp,f:CAR.run?mix(40,30,sm(10,60,CAR.run.d)):40}}
 else if(sh==='helmet')c={pos:at(-3.55,4.45,1.62),look:at(-4.4,7.2,1.62),f:34};
 else if(sh==='mount')c={pos:at(-9.4,2.5,1.62),look:at(-3.4,5.5,.95),f:42};
 else if(sh==='eli-bike')c={pos:at(-3.4,3.6,1.45),look:at(BIKES.black.s,BIKES.black.x,1.25),f:34};
 else if(sh==='sc-bike')c={pos:at(-4.2,3.6,1.45),look:at(BIKES.red.s,BIKES.red.x,1.2),f:34};
 else if(sh==='out'){const q=sm(0,4.5,W.shotT);c=arcMix(W.outFrom||{pos:at(-9.4,2.5,1.62),look:at(-3.4,5.5,.95),f:42},GRIDCAM(),q);W.shotCam=null}
 if(!c)return null;
 const L=W.shotCam||(W.shotCam={...c});const k=W.shotT<.05?.06:.035;L.pos=lerp(L.pos,c.pos,k);L.look=lerp(L.look,c.look,k);L.f=mix(L.f,c.f,k);return {pos:L.pos.slice(),look:L.look.slice(),f:L.f}}
// can the camera stand here, seeing Eli: on the same side of Orpheus's front as he is, or looking at him through the door
function camOk(cs,cx,e){const E=ORPHE(),cw=cx-E,ew=e.x-E,cu=cs-ORPH.s,eu=e.s-ORPH.s,cin=cw>ORPH.v0+.15,ein=ew>ORPH.v0-.3;
 if(cin){if(cu<ORPH.u0+.3||cu>ORPH.u1-.3||cw>ORPH.v1-.3)return false}else if(cw>-.95||cs<-40||cs>40||cx<-6)return false;
 if(cin===ein)return true;const t=(ORPH.v0-cw)/(ew-cw),u=cu+(eu-cu)*t;return abs(u)<ORPH.door-.4}
function walkCam(){
 const e=W.eli,run=W.run&&e.v>2,ins=inside(e);if(e.v>.3)W.camA+=wrapA(e.a-W.camA)*camK(.97*(1+e.v*.6));   // motion-player: per second, not per frame (camK)
 const A=W.camA,d=[cos(A),sin(A)];let D=ins?3.3:(run?4.6:3.9);for(;D>.9;D-=.2){const cs=e.s-d[0]*D,cx=e.x-d[1]*D;if(camOk(cs,cx,e))break}D=camEase(e,d,D,(s,x)=>camOk(s,x,e),{min:.9,v:e.v});   // motion-eli: eased in and out (it was set afresh each frame; walker.js camEase)
 const cs=e.s-d[0]*D,cx=e.x-d[1]*D,z=ins?1.95:1.85;return {pos:at(cs,cx,(ins?RF.o[2]-height(cs):0)+z+(ins?ORPH.floor:0)),look:at(e.s+d[0]*2.2,e.x+d[1]*2.2,(ins?RF.o[2]-height(e.s)+ORPH.floor:0)+1.2),f:ins?48:44}}
const arcMix=(a,b,q)=>{const A=sub(a.look,a.pos),B=sub(b.look,b.pos),ang=v=>atan2(v[1],v[0]),l=v=>hypot(v[0],v[1]),p=mix(atan2(A[2],l(A)),atan2(B[2],l(B)),q);let d=ang(B)-ang(A);d=atan2(sin(d),cos(d));
 const y=ang(A)+d*q,pos=lerp(a.pos,b.pos,q);return {pos,look:add(pos,[20*cos(y)*cos(p),20*sin(y)*cos(p),20*sin(p)]),f:mix(a.f,b.f,q)}};

// ----- the kit, taken over while the story has the picture -----
function storyHooks(){
 step0=raceStep;cam0=camera;paint0=paint;movie0=movie;ui0=raceUI;begin0=start;sound0=soundTick;park0=typeof parkedInView==='function'?parkedInView:null;fleet0=fleet;env0=drawEnvironment;
 // the walkers in the kit's own fleet pass (folkInView), with the light of the air they stand in
 const fd=fleetDraw;fleetDraw=(u,t,brake,dist,air)=>{AIRV=air;return fd(u,t,brake,dist,air)};
 folkInView=t=>drawPeople(t);
 const d0=RIDER.draw;RIDER.draw=(root,M,air,o)=>o&&o.who==='none'?null:d0(root,M,air,o);
 parkedInView=()=>{const out=park0?park0():[];kerbInView(out);return out};
 // on foot the player's bike is not there (it is the black one at the kerb); the Porsche driving away has its lamps on
 fleet=(t,S_,F,racing,yaw)=>{fleet0(t,S_,F,racing,yaw);
  if(W.ph!=='race'){for(let i=fleetList.length-1;i>=0;i--)if(fleetList[i].me)fleetList.splice(i,1);F.glow.length=0}
  if(CAR.show&&CAR.run&&CARMESH.red){const M=CAR.M||carMatrix(),p=[M[12],M[13],M[14]],e={m:CARMESH.red,k:'car',s:CAR.run.d,x:0,yaw:0,dir:1,M,d:hypot(...sub(p,eye)),vis:1,paint:null,brake:CAR.run.M?CAR.run.M.brake:CAR.run.v<3?.6:0,steer:0,lean:0,lit:1};if(CAR.run.M)CARPATH.dress(e,{steer:CAR.run.M.steer,odo:CAR.run.M.odo});fleetList.push(e);   // motion-cars: steered, wheels rolled, brake lamps
   const nose=[M[4],M[5],M[6]];for(const [list,head] of [[CARMESH.e911.head,1],[CARMESH.e911.tail,0]])for(const q of list)for(const sx of [-1,1]){const w=mv(M,[q[0]*sx,q[1],q[2]]).slice(0,3),to=sub(eye,w),dd=hypot(...to),f=dot(nose,to)/dd*(head?1:-1);if(f<.03)continue;const a=sm(.03,.3,f);
    if(head)F.glow.push({p:w,c:[1,.86,.6],r:1.75,a:.42*a,min:9,far:400},{p:w,c:[1,.97,.88],r:.62,a,min:4,far:400});else F.glow.push({p:w,c:[1,.096,.027],r:.7,a:(.32+.42*e.brake)*a,min:2.2,far:300})}}};
 // the road's light under the player's bike only while he rides it
 drawEnvironment=function(s,x,yaw,b,bx,by,t,brake,bike){return env0(s,W.ph==='race'?x:1e4,yaw,b,bx,by,t,brake,bike)};
 raceStep=(r,h,a)=>{
  W.t+=h;ROOM.t=W.t;lampsTick(W.t);carStep(h);for(const k in BIKES)bikeStep(BIKES[k],h);handsStep(h);
  if(W.ph==='race'||W.ph==='none'){
   if(STORY&&W.ph==='none')return;
   step0(r,h,a);
   if(r.end&&STORY&&!W.ended){W.ended=1;const S=STORY.S;S.flag('scorpio.won',r.won?1:0);S.flag('scorpio.time',+(r.finishTime||r.time||0).toFixed(2));S.flag('scorpio.place',r.place||0)}
   if(clock<23)peopleStep(h);return}
  r.end=0;r.s=0;r.x=RT.startX;r.v=0;if(r.p)r.p.v=0;if(W.blend<1)W.blend=min(1,W.blend+h/2.2);
  if(W.ph==='walk'){unstick(h);walk(h);placeStep();if(W.shot==='arrive'&&(W.shotT>2.6||W.eli.v>.3)){W.camFrom={...W.lastCam};W.blend=0;W.shot=null;W.camA=W.eli.a}}
  peopleStep(h);offer()};
 camera=(...args)=>{
  const ph=W.ph;let v=null;
  if(W.shot&&ph!=='race')v=shotCam();
  else if(ph==='walk')v=walkCam();
  // the kit's crane shot before the start is not shown (it would cut): the camera stays where the kerb left it until the lights, then comes round behind him
  else if(ph==='race'&&clock<22.4&&W.camFrom)v=clock<21?{...W.camFrom}:arcMix({...W.camFrom},{pos:args[0],look:args[1],f:args[2]},sm(21,22.4,clock));
  // transitions (SA10): over the line, as the bikes roll to their stop by the column, the camera leaves them and turns to the square (SQUARECAM):
  // the column with the star, City Hall and its clock. Leo's page opens on that same picture an hour later (../leo/story.js) and comes round to Eli
  else if(ph==='race'&&STORY&&r.end>0&&typeof SQUARECAM==='function'&&typeof KCITY==='object'){if(!W.j0&&(r.v<5||r.end>=2.8))W.j0=performance.now();
   // from the moment they are nearly stopped, 2.4 s round; and on the square for certain by the last 0.7 s before the hand-off (a skip lands there)
   const q=max(W.j0?sm(0,2.4,(performance.now()-W.j0)/1000):0,sm(3.4,4.6,r.end));
   if(q>0){const c=SQUARECAM(),K=p=>KCITY.toS(KCITY.kAt(p[0],p[1],p[2]));v=arcMix({pos:args[0],look:args[1],f:args[2]},{pos:K(c.eye),look:K(c.look),f:c.f},q)}}
  if(v){if(W.blend<1&&W.camFrom&&ph!=='race')v=arcMix(W.camFrom,v,sm(0,1,W.blend));W.lastCam=v;cam0(v.pos,v.look,v.f,0,.05);return}
  W.lastCam={pos:args[0],look:args[1],f:args[2]};cam0(...args)};
 // no title and no black over the start: the letterbox only, as the kit draws it
 movie=t=>{const f=sm(19.55,20.86,t),b=round(32*(1-f));if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}};
 paint=(t,S=r,view=cam,mode='play',video=false)=>{
  if(!STORY||mode!=='play'||W.ph==='race'){if(STORY){const box=document.querySelector('.s13');if(box){box.classList.toggle('racing',t>=21.5&&t<28&&!S.end);box.classList.remove('walking')}}return paint0(t,S,view,mode,video||!!STORY&&W.ph==='race'&&t<RT.t0)}
  const F=take(t,S,view);ctx.clearRect(0,0,1280,720);lightFX(t,F);hud2(t);if(paused)paint0(t,S,view,mode,video)};
 // no engine on foot; the two engines ticking over as they roll to the line
 soundTick=()=>{sound0();if(!audio||!liveGain)return;if(W.ph!=='race')liveGain.gain.setTargetAtTime(W.ph==='out'?.05:0,audio.currentTime,.4)};
 start=d=>{if(!STORY){begin0(d);return}if(W.ph!=='none'&&W.ph!=='race')return;if(W.ph==='race'&&(r.end||clock>=21))return;begin0(d);
  if(W.ph==='none'){silence();clock=21.5;refTime=undefined;FEAT.recover=false;FEAT.splits=false;begin(STORY.step)}};
 if(STORY)STORY.S.input.on('advance',()=>{if(W.act&&!W.talking){const f=W.act;W.act=null;f()}})}
// over the picture off the road: the bars while somebody speaks or the story moves, what E does, the keys' hint, the key's tag
function hud2(t){
 const box=document.querySelector('.s13');if(box){box.classList.toggle('walking',W.ph==='walk'&&!W.talking&&!W.busy);box.classList.toggle('racing',false)}
 const bars=W.talking||W.ph==='kerb'||W.ph==='out'||W.busy?1:0;W.bars=ease(W.bars||0,bars,4,1/60);const b=round(34*W.bars);if(b>0){fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204')}
 if(W.prompt&&!W.talking){ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('E',592,646,'bold 18px Arial',gold,'center');txt(W.prompt.toUpperCase(),612,646,'700 17px Arial',pearl,'left',2);ctx.restore()}
 if(W.ph==='walk'&&!W.talking&&!W.busy&&!W.hinted){W.hintT=(W.hintT||0)+1/60;ctx.save();ctx.globalAlpha=sm(0,1,W.hintT)*(1-sm(5.5,7,W.hintT));ctx.shadowColor='#000c';ctx.shadowBlur=8;txt('WASD / ARROWS   MOVE        SHIFT   WALK        E   TALK',640,690,'bold 13px Arial',pearl,'center',2);ctx.restore();if(W.hintT>7)W.hinted=1}
 // the silver tag on the key: an M with a tail
 W.keyF=ease(W.keyF||0,W.keyTag?1:0,3,1/60);
 if(W.keyF>.01){ctx.save();ctx.globalAlpha=W.keyF;const x=1120,y=150;ctx.fillStyle='#0a0d14c0';ctx.beginPath();ctx.arc(x,y,58,0,TAU);ctx.fill();ctx.strokeStyle='#d9dde6';ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(x-30,y+22);ctx.lineTo(x-30,y-18);ctx.lineTo(x-12,y+8);ctx.lineTo(x+6,y-18);ctx.lineTo(x+6,y+14);ctx.bezierCurveTo(x+6,y+30,x+30,y+30,x+26,y+12);ctx.bezierCurveTo(x+22,y-2,x+8,y+6,x+14,y+18);ctx.stroke();ctx.restore()}}

// ----- set up: the pictures and the Porsche's door before the kit makes its buffers, the hooks after this road's own -----
{const s0=setupRoute;setupRoute=async function(){await artReady;doorsRaw();s0();KUX.s0=KUX.s;if(STORY)storyHooks();else{const d0=RIDER.draw;RIDER.draw=(root,M,air,o)=>o&&o.who==='none'?null:d0(root,M,air,o);
 // with no story the kerb still has the two cars and the bikes, which are the race's own two: only the cars stand there
 const p0=parkedInView;parkedInView=()=>{const out=typeof p0==='function'?p0():[];if(CARMESH[MAS.mesh]){const p=at(MAS.s,MAS.x);out.push({m:CARMESH[MAS.mesh],k:'car',s:MAS.s,M:mm(tr(p),rz(-heading(MAS.s))),d:hypot(...sub(p,eye)),vis:1,paint:MAS.paint,brake:0,steer:0,lean:0})}
  if(CARMESH.e911){const p=at(CAR.s,CAR.x);out.push({m:CARMESH.e911,k:'car',s:CAR.s,M:mm(tr(p),rz(-heading(CAR.s))),d:hypot(...sub(p,eye)),vis:1,paint:null,brake:0,steer:0,lean:0})}return out}}}}
