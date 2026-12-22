// ---------- CANCER: the people on foot, the cars standing about, and the cream car without its roof ----------
// Everybody is from the game's cast (racekit/media/cast, made by castkit/race.py): Eli, Charlie, Coralie and Tess as walkers (w_*: stand, talk,
// walk, run, sit, and some a pose of their own: carry, lie, hug), the guests on the deck from the day folk (d_*), and the drivers (eliday,
// charlieday, coralie) in the cars. RIDER.stand() in racekit/rider.js draws them.
const NOAIR=[0,0,0,0];
const H0=heading(0);                                   // the road's heading at the Solarium; it is straight there
// the walkable deck and parking, in the road's metres. zAt: how high the floor is over the road
const zAt=(s,x)=>x<=SOL.deck[0]?SOL.z:x<SOL.lot[1]?SOL.z*clamp((SOL.lot[1]+.1-x)/1.98):0;
const inRect=(s,x,[s0,s1],[x0,x1],m=0)=>s>s0-m&&s<s1+m&&x<x0+m&&x>x1-m;
const BLOCK=[];                                        // [s0,s1,x0,x1] (x0 > x1): things that stand in the way
function blocks(){
 BLOCK.length=0;const b=(s,x,ds,dx)=>BLOCK.push([s-ds,s+ds,x+dx,x-dx]);
 const [ps,px]=[SOL.pool.s,SOL.pool.x];BLOCK.push([ps[0]-.2,ps[1]+.2,px[0]+.2,px[1]-.2]);
 b(...SOL.grill,1.25,.75);b(...SOL.bucket,.3,.3);b(...SOL.cooler,1.0,.55);b(SOL.cooler[0]-1.8,SOL.cooler[1]+.6,.45,.35);
 for(const [s,x] of SOL.tables)b(s,x,1.25,1.25);
 for(const [s,x] of SOL.loungers)b(s,x,.42,.98);
 for(const [s,x] of SOL.brellas)b(s,x,.15,.15);
 // the planters along the wall to the parking, the pool house and its counter
 BLOCK.push([SOL.s0,SOL.steps[0]-.3,SOL.deck[0],SOL.deck[0]-1.05],[SOL.steps[1]+.3,SOL.s1,SOL.deck[0],SOL.deck[0]-1.05]);
 BLOCK.push([SOL.house.s[0],SOL.house.s[1]+1,SOL.house.x[0]+1,SOL.house.x[1]]);
 for(const k in CARS){const c=CARS[k];if(c.show&&c.lot)b(c.s,c.x,.95,2.3)}
 if(typeof r!=='undefined'&&r&&r.v<.5&&inRect(r.s,r.x,[-55,24],[-6.9,-25.5]))b(r.s,r.x,.95,2.3);     // the player's car, standing
}
// can somebody stand here? who: the walker asking (the others are in the way of each other)
function free(s,x,who){
 const lot=inRect(s,x,[-55,24],[-6.9,-25.5]),steps=inRect(s,x,[SOL.steps[0]+.35,SOL.steps[1]-.35],[-25.4,-27.9]),deck=inRect(s,x,[SOL.s0+.4,SOL.s1-.4],[-27.7,-59]);
 if(!lot&&!steps&&!deck)return false;
 if(lot&&!steps&&!deck&&x<-25.3&&!(s>SOL.steps[0]&&s<SOL.steps[1]))return false;
 for(const [s0,s1,x0,x1] of BLOCK)if(s>s0-.3&&s<s1+.3&&x<x0+.3&&x>x1-.3)return false;
 for(const p of PEOPLE_ON)if(p!==who&&!p.hide&&!p.ghost&&hypot(p.s-s,p.x-x)<(who&&who.player?.42:.62)&&hypot(p.s-s,p.x-x)<hypot(p.s-who.s,p.x-who.x))return false;   // only stepping closer to somebody is stopped
 return true}
// one person on foot. a: the way they face, against the road (0 along it, -π/2 to the sea). w: the share of each move, eased
const PEOPLE_ON=[];
function person(model,s,x,a,o={}){const p=Object.assign({model,s,x,a,z:0,v:0,ph:{},w:{stand:1},want:'stand',face:[0,0],faceTo:[0,0],jaw:0,blink:0,next:2+hsh(s,x)*3,look:null,talk:0,go:null,speed:1.35,hide:false,lift:0},o);
 for(const k in RIDER.who[model]?RIDER.who[model].I.clips:{stand:1})p.ph[k]=hsh(s+k.length,x);PEOPLE_ON.push(p);return p}
const posOf=p=>at(p.s,p.x,(p.z0??zAt(p.s,p.x))+p.lift);
const headPos=p=>add(posOf(p),[0,0,p.w.lie>.5?.6:1.55]);
// to a place, along a list of points; then turn to face `face` (a direction) or a person
function walkTo(p,pts,face,run=false){p.go={pts:pts.map(q=>q.slice()),face,run};}
function stepPerson(p,h,t){
 const I=RIDER.who[p.model]?RIDER.who[p.model].I:null;if(!I)return;
 let move=0;
 if(p.go&&p.go.pts.length){const [ts,tx]=p.go.pts[0],ds=ts-p.s,dx=tx-p.x,d=hypot(ds,dx),sp=p.go.run?3.4:p.speed;
  if(d<.12){p.go.pts.shift();if(!p.go.pts.length){const f=p.go.face;p.go=null;if(f!=null)p.aim=typeof f==='number'?f:f}}
  else{const want=atan2(dx,ds);p.a+=wrap(want-p.a)*min(1,h*7);const k=clamp(cos(wrap(want-p.a))*1.2,0,1),st=min(d,sp*h*k);if(p.ghost||free(p.s+ds/d*st,p.x+dx/d*st,p)){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}else{p.wait=(p.wait||0)+h;if(p.wait>1.2){p.s+=ds/d*st;p.x+=dx/d*st;move=st/h}}}}
 else if(p.aim!=null){const tgt=typeof p.aim==='object'?atan2(p.aim.x-p.x,p.aim.s-p.s):p.aim;p.a+=wrap(tgt-p.a)*min(1,h*4)}
 p.v=ease(p.v,move,10,h);
 const run=p.go&&p.go.run,clip=p.v>.25?(run?'run':p.carry&&I.clips.carry?'carry':'walk'):p.want;
 for(const k in I.clips){const on=k===clip?1:0;p.w[k]=ease(p.w[k]||0,on,clip==='lie'||k==='lie'?3:7,h)}
 for(const k of ['walk','run','carry'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h*(p.v>.25?p.v/(k==='run'?I.runstride||1.8:I.stride||1.05):0);
 for(const k of ['stand','talk','hug','sit','lie'])if(I.clips[k])p.ph[k]=(p.ph[k]||0)+h/I.clips[k][2];
 // the head: to whoever speaks, else to whoever they talk to, else a little about
 let f=[.06*sin(t*.4+p.s),.04+.03*sin(t*.31+p.x)];const L=p.look;
 if(L&&L!==p&&!L.hide){const a=headPos(L),b=headPos(p),d=sub(a,b);let y=atan2(d[0],d[1])-(H0+p.a);y=atan2(sin(y),cos(y));f=[clamp(y,-1.1,1.1),clamp(-atan2(d[2],hypot(d[0],d[1])),-.4,.5)]}
 if(p.faceTo)f=[f[0]+(p.faceTo[0]||0),f[1]+(p.faceTo[1]||0)];
 p.face=p.face.map((v,i)=>ease(v,f[i],3.4,h));
 p.next-=h;if(p.next<0)p.next=2+hsh(floor(t*3),p.s)*4;p.blink=p.sleep?1:max(pulse((p.next-.1)/.07),0);
 p.jaw=ease(p.jaw,p.talk?.05+.13*abs(sin(t*9.7)*.6+sin(t*14.3+1)*.4):0,16,h)}
const wrap=a=>atan2(sin(a),cos(a));
// the guests on the deck: who, where, which way, what they do (stand or talk)
const GUESTS=[['d_w2',7.2,-41.6,-2.2,'talk'],['d_m2',5.0,-42.4,.9,'talk'],['d_w4',13.9,-47.3,-.6,'stand'],['d_m3',15.0,-44.8,2.5,'talk'],['d_w5',-27.1,-55.5,-1.6,'stand'],['d_m1',-6,-56.2,-1.57,'stand'],['d_m4',-13.3,-36.8,1.4,'talk'],['d_w1',-12.2,-38.6,-1.8,'talk'],['d_m5',2.4,-52.6,.3,'stand'],['d_w3',4.0,-51.5,-2.6,'talk']];
function guests(){for(const [m,s,x,a,c] of GUESTS)person(m,s,x,a,{want:c,guest:1})}
// draws everyone: on foot, and, for a shadow map S, as shadows only
function drawPeople(t,S){
 const see=(p,far)=>{const e=sub(p,eye),d=hypot(...e);if(d>far||!S&&(dot(e,fwd)<-2||abs(dot(e,right))>dot(e,fwd)*16/9/focus+2))return 0;return d||.01};
 for(const p of PEOPLE_ON){if(p.hide||!RIDER.who[p.model])continue;const o=posOf(p),d=see(o,S?min(70,S.half+14):170);if(!d)continue;
  const M=mm(tr(o),mm(rz(-(H0+p.a)),p.tilt?ry(p.tilt):I)),mv=[];for(const k in p.w)if(p.w[k]>.01)mv.push([k,p.ph[k]||0,p.w[k]]);if(!mv.length)mv.push(['stand',0,1]);
  RIDER.stand(p.model,M,NOAIR,{d:S?99:max(d,p.guest?13:0),shade:S&&S.p,moves:mv,head:p.face,jaw:p.jaw,blink:p.blink})}
 gl.bindVertexArray(null)}

// ----- the cars -----
// the 911 rig's part 11 is the roof, the glass, the seals and the wipers. Without the roof: the windscreen and its frame stay, the rest goes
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
// the player's own car is the red one, or, from the race on, the cream one: the rig's roof comes off with it
let MINE='red';
function mine(which){MINE=which;if(!ROOFLESS)return;const o=pts[11],r=which==='cream'?ROOFLESS:ROOFED;o.s=r.s;o.g=r.g}
const CREAM=[.84,.79,.62],TURBO=[.22,.38,.46];
// cars standing about: where (s, x, a against the road), shown or not; Charlie's coupe moves and has him in it while it does
const CARS={
 red:{mesh:'red',s:SOL.bay.red[0],x:SOL.bay.red[1],a:-PI/2,show:0,lot:1},
 charlie:{mesh:'coupe',s:SOL.bay.charlie[0],x:SOL.bay.charlie[1],a:-PI/2,show:1,lot:1},
 turbo:{mesh:'cab',paint:TURBO,s:SOL.bay.turbo[0],x:SOL.bay.turbo[1],a:-PI/2,show:1,lot:1},
 cream:{mesh:'cab',paint:CREAM,s:SOL.bay.cream[0],x:SOL.bay.cream[1],a:-PI/2,show:1,lot:1},
 g1:{mesh:'saloon',paint:[.78,.78,.75],s:-27.0,x:-22.9,a:-PI/2,show:1,lot:1},g2:{mesh:'offroad',paint:[.03,.2,.11],s:13.8,x:-22.9,a:-PI/2,show:1,lot:1},
 g3:{mesh:'saloon',paint:[.43,.42,.4],s:17.0,x:-22.9,a:-PI/2,show:1,lot:1},g4:{mesh:'offroad',paint:[.03,.03,.04],s:7.4,x:-22.9,a:-PI/2,show:1,lot:1}};
function parkedInView(){const out=[];for(const k in CARS){const c=CARS[k];if(!c.show)continue;const m=CARMESH[c.mesh]||streetMesh(c.mesh);if(!m)continue;
 const q=at(c.s,c.x,c.z||0),M=mm(tr(q),rz(-heading(c.s)-c.a)),e=sub(q,eye),z=dot(e,fwd),d=hypot(...e);if(d>300||z<-6||abs(dot(e,right))>z*1.9/focus+7)continue;
 const o={m,k:'car',s:c.roll??c.s,M,d:max(z,1),vis:1,paint:c.paint,brake:c.brake||0,steer:c.steer||0,lean:0};if(c.who){o.ph=1;o.who=c.who}out.push(o)}return out}
