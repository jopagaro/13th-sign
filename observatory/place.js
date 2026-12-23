// ---------- the observatory: what is built (the numbers are plan.js) ----------
// a wall-facing frame: x along the wall (clockwise seen from above), y out toward the wall, z up; a the angle of the wall point, d how far in from the wall
const atWall=(a,d,f)=>{const p=pol(RD-d,a);place(p[0],p[1],a-PI/2,f)};
const wallH=a=>PI/2-a;
// a point in a wall-facing frame (as atWall builds in), in the room
const wallPt=(a,d,x,y,z=0)=>{const o=pol(RD-d,a);return [o[0]+sin(a)*x+cos(a)*y,o[1]-cos(a)*x+sin(a)*y,z]};          // the heading (0 faces +y) of someone or something facing the wall at angle a
// what a piece of furniture does to the floor: blocks the player (with a margin for his width)
function solid(x0,y0,x1,y1){const c=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>tp([p[0],p[1],0])),X=c.map(p=>p[0]),Y=c.map(p=>p[1]);BOXES.push([min(...X)-.2,min(...Y)-.2,max(...X)+.2,max(...Y)+.2])}
function annul(r0,r1,a0,a1,z,m,seg){const n=seg||max(4,Math.ceil(abs(a1-a0)/(3*D2R)));grid(n,1,(u,v)=>{const a=mix(a0,a1,u),r=mix(r0,r1,v);return [...pol(r,a,z),0,0,1,r*cos(a)*.5,r*sin(a)*.5]},m)}
function cyl(r,a0,a1,z0,z1,m,inward=1,seg){const n=seg||max(4,Math.ceil(abs(a1-a0)/(2.5*D2R)));grid(n,1,(u,v)=>{const a=mix(a0,a1,u);return [...pol(r,a,mix(z0,z1,v)),-cos(a)*inward,-sin(a)*inward,0,a*r,mix(z0,z1,v)]},m)}


// ================= OUTSIDE (zone 0) =================
zone(OUT);
// ----- the ground: the summit, the parking on it, and everywhere else falling away into the dark -----
const inLot=(x,y,m=0)=>x>LOT[0]-m&&x<LOT[2]+m&&y>LOT[1]-m&&y<LOT[3]+m;
const outside=(x,y)=>{const dx=max(LOT[0]-x,0,x-LOT[2]),dy=max(LOT[1]-y,0,y-LOT[3]);return min(hypot(dx,dy),max(0,hypot(x,y)-RT))};
const groundZ=(x,y)=>{const d=outside(x,y);return LOTZ-.06-.35*d-.035*d*d};
grid(90,90,(u,v)=>{const x=mix(-70,70,u),y=mix(-70,70,v),z=groundZ(x,y),e=.5,gx=(groundZ(x+e,y)-groundZ(x-e,y))/(2*e),gy=(groundZ(x,y+e)-groundZ(x,y-e))/(2*e);return [x,y,z,...norm([-gx,-gy,1]),x,y]},GROUND);
// the parking: gravel, a kerb of stone round it, a low wall on the far sides looking out
pz(LOTZ,LOT[0],LOT[1],LOT[2],LOT[3],GRAVEL,[LOT[0],LOT[1],LOT[2],LOT[3]]);
for(const [x0,y0,x1,y1] of [[LOT[0]-.3,LOT[1],LOT[0],LOT[3]],[LOT[2],LOT[1],LOT[2]+.3,LOT[3]]])box(x0,y0,LOTZ-.3,x1,y1,LOTZ+.12,STONE,[x0,y0,x1,y1]);
for(const [x0,x1] of [[LOT[0]-.3,GATE[0]-4.6],[GATE[0]+4.6,LOT[2]+.3]])box(x0,LOT[1]-.35,LOTZ-.3,x1,LOT[1],LOTZ+.55,STONE,[x0,LOTZ,x1,LOTZ+.6]);
box(LOT[2],LOT[1],LOTZ-.3,LOT[2]+.35,LOT[3]-4,LOTZ+.55,STONE,[LOT[1],LOTZ,LOT[3],LOTZ+.6]);
// the road from the gate, down to the city: asphalt, a white edge line, gone into the dark round the first bend
{const P=[];for(let i=0;i<=24;i++){const t=i*2.6;P.push([GATE[0]+.45*t+.012*t*t,GATE[1]-.4-t,LOTZ-.02-.08*t-.003*t*t])}
 for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1],d=norm(sub(B,A)),s=[-d[1],d[0],0],w=3.4;quad([A[0]-s[0]*w,A[1]-s[1]*w,A[2]],[A[0]+s[0]*w,A[1]+s[1]*w,A[2]],[B[0]+s[0]*w,B[1]+s[1]*w,B[2]],[B[0]-s[0]*w,B[1]-s[1]*w,B[2]],ASPH,[0,i*2.6,6.8,(i+1)*2.6])}}
pz(LOTZ+.004,GATE[0]-3.4,LOT[1]-.4,GATE[0]+3.4,LOT[1]+2.5,ASPH,[0,0,6.8,2.9]);
// two lamps on posts in the parking, low and warm, for the cars and the walk to the steps
for(const [x,y] of [[3.4,-14.2],[18.5,-21.5]]){tube([[x,y,LOTZ],[x,y,LOTZ+3.1]],.05,IRON,{sides:6});tube([[x,y,LOTZ+3.1],[x+.35,y,LOTZ+3.25]],.03,IRON,{sides:5});lathe(x+.42,y,[[0,LOTZ+3.3],[.16,LOTZ+3.12],[.17,LOTZ+3.1],[0,LOTZ+3.1]],IRON,{seg:10});
 lamp([x+.42,y,LOTZ+2.95],2.2,[1,.74,.46],{p:[x+.42,y,LOTZ+3.07],r:.42},0,15);solid(x-.12,y-.12,x+.12,y+.12)}
// ----- the upper gate: stone piers, the iron gate standing open against the wall, a lamp on each pier -----
for(const e of [-1,1]){const x=GATE[0]+e*4.6,y=LOT[1]-.18;bx(x-.4,y-.4,LOTZ-.3,x+.4,y+.4,LOTZ+2.4,STONE,0);bx(x-.5,y-.5,LOTZ+2.4,x+.5,y+.5,LOTZ+2.55,STONE,0);
 bx(x-.12,y-.12,LOTZ+2.55,x+.12,y+.12,LOTZ+2.95,IRON,0);bx(x-.09,y-.09,LOTZ+2.62,x+.09,y+.09,LOTZ+2.92,LIT,0);
 lamp([x,y,LOTZ+2.78],1.7,WARM,{p:[x,y,LOTZ+2.78],r:.55},0,13);solid(x-.4,y-.4,x+.4,y+.4);
 // the leaf: swung back through a right angle, along the inside of the wall
 const gx=GATE[0]+e*4.15,gy=LOT[1]-.1;for(let u=0;u<3.6;u+=.14)tube([[gx,gy+u,LOTZ],[gx,gy+u,LOTZ+2.0]],.012,IRON,{sides:4});for(const z of [.2,1.0,1.95])tube([[gx,gy,LOTZ+z],[gx,gy+3.6,LOTZ+z]],.025,IRON,{sides:4})}
// ----- the terrace round the dome: stone flags, a retaining wall down to the summit, an iron rail with a gap for the steps -----
annul(RD+WT,RT,0,2*PI,0,STONE,96);
cyl(RT,0,2*PI,-2.4,0,STONE,-1,96);annul(RT,RT+.06,0,2*PI,0,STONE,96);
{const gap=(STEPW+.05)/RT,a0=AD+gap,a1=AD-gap+2*PI,N=64;
 for(let i=0;i<=N;i++){const a=mix(a0,a1,i/N),p=pol(RT-.12,a);tube([[p[0],p[1],0],[p[0],p[1],1.02]],i%4?.014:.026,IRON,{sides:5})}
 for(const z of [.5,1.02]){const pts=[];for(let i=0;i<=N;i++)pts.push(pol(RT-.12,mix(a0,a1,i/N),z));tube(pts,z>1?.028:.016,IRON,{sides:6})}}
// the steps: four treads down to the parking, a stone cheek each side
place(...pol(STEPR,AD).slice(0,2),AD-PI/2,()=>{for(let i=0;i<STEPN;i++){const z=-(i+1)*(-LOTZ/STEPN),y0=i*STEPL,y1=(i+1)*STEPL+.02;box(-STEPW,y0,z-.15,STEPW,y1,z,STONE,[-STEPW,y0,STEPW,y1])}
 for(const s of [-1,1])box(s*STEPW,-.1,LOTZ-.2,s*(STEPW+.3),STEPN*STEPL+.05,.18,STONE,[0,0,2,1])});
// ----- the dome from outside: a white drum, the dome, the slit open; the door, the window lit red, a lamp over the door -----
const inDoor=(a,m=0)=>abs(angd0(a,AD))<DHA+m,inWin=a=>abs(angd0(a,AWIN))<WINW/2/RD;
function drum(r,inward,m){const N=144;for(let i=0;i<N;i++){const a0=i/N*2*PI,a1=(i+1)/N*2*PI,am=(a0+a1)/2,seg=(z0,z1)=>grid(1,1,(u,v)=>{const a=mix(a0,a1,u),z=mix(z0,z1,v);return [...pol(r,a,z),-cos(a)*inward,-sin(a)*inward,0,a*r,z]},m);
  if(inDoor(am))seg(DOORH,WALLH);else if(inWin(am)){seg(0,1.15);seg(2.0,WALLH)}else seg(0,WALLH)}}
drum(RD+WT,-1,WHITEW);annul(RD,RD+WT+.05,0,2*PI,WALLH,WHITEW,96);cyl(RD+WT+.05,0,2*PI,WALLH-.1,WALLH+.08,WHITEW,-1,96);
// the dome, in the slit's own frame: l across the slit, m along it (toward the slit's side); two halves either side of the slit, and the closed piece behind
const SD=[cos(ASL),sin(ASL)],SL=[-sin(ASL),cos(ASL)];
function domeSheet(rad,out,m){const R0=RD+(out?WT+.05:0),zc=DCZ,DSx=DS+(out?WT*.9:0),zAt=(l,q)=>zc+sqrt(max(0,DSx*DSx-l*l-q*q));
 const piece=(l0,l1,mq0,mq1,nl,nm)=>grid(nl,nm,(u,v)=>{const l=mix(l0,l1,u),qm=sqrt(max(0,R0*R0-l*l)),q0=mq0===null?-qm:mq0,q1=mq1===null?qm:mq1,q=mix(q0,q1,v),x=SL[0]*l+SD[0]*q,y=SL[1]*l+SD[1]*q,z=zAt(l,q),n=norm([x,y,z-zc]);
  return [x,y,z,...(out?n:n.map(t=>-t)),l*1.0,q*1.0]},m);
 piece(-R0,-SLW,null,null,22,40);piece(SLW,R0,null,null,22,40);piece(-SLW,SLW,null,SLB,4,20)}
domeSheet(0,1,WHITEW);
// the slit's two sides, and the shutter's edge standing proud of the dome outside
for(const s of [-1,1]){const pts=[];for(let i=0;i<=30;i++){const q=mix(SLB,sqrt(RD*RD-SLW*SLW),i/30),x=SL[0]*s*SLW+SD[0]*q,y=SL[1]*s*SLW+SD[1]*q;pts.push([x,y,DCZ+sqrt(max(0,DS*DS-SLW*SLW-q*q))+.34])}tube(pts,.11,WHITEW,{sides:6})}
// the door: a steel frame; the leaf is drawn with the room (it opens inward); over it a lamp in a cage
{const p=pol(RD+WT+.02,AD),t=[-sin(AD),cos(AD)];for(const s of [-1,1]){const q=[p[0]+t[0]*s*(DOORW/2+.06),p[1]+t[1]*s*(DOORW/2+.06)];bx(q[0]-.06,q[1]-.06,0,q[0]+.06,q[1]+.06,DOORH+.08,IRON,0)}
 const q=pol(RD+WT+.18,AD,DOORH+.38);bx(q[0]-.1,q[1]-.1,q[2]-.12,q[0]+.1,q[1]+.1,q[2]+.08,IRON,0);lathe(q[0],q[1],[[0,q[2]-.13],[.07,q[2]-.11],[.07,q[2]-.03],[0,q[2]]],LIT,{seg:10});
 lamp([q[0],q[1],q[2]-.2],1.5,WARM,{p:[q[0],q[1],q[2]-.08],r:.42},0,9.5)}
// the window: red light behind old glass
{const a=AWIN;for(const r of [RD+WT+.01])grid(4,1,(u,v)=>{const b=a+(u-.5)*WINW/r;return [...pol(r,b,mix(1.15,2.0,v)),cos(b),sin(b),0,u,v]},REDWIN);
 lamp(pol(RD+WT+.6,a,1.6),.55,REDL,{p:pol(RD+WT+.05,a,1.6),r:.7,c:[.6,.08,.04]},0,4.5)}
// a bulkhead lamp on the drum over the south-west of the terrace, low and warm, for whoever stands at the rail there
{const a=232*D2R,p=pol(RD+WT+.08,a,2.35);bx(p[0]-.09,p[1]-.09,p[2]-.1,p[0]+.09,p[1]+.09,p[2]+.1,IRON,0);const q=pol(RD+WT+.16,a,2.35);blob(q[0],q[1],q[2],.07,.07,.07,LIT,{nu:8,nv:6});lamp(pol(RD+WT+.5,a,2.3),.9,[1,.72,.48],{p:q,r:.3},0,7)}
// the sky: one great sphere round everything, painted by direction in the shader (the stars, the land below the horizon, the fog)
grid(48,24,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI,R=300;return [R*cos(b)*cos(a),R*cos(b)*sin(a),R*sin(b),-cos(b)*cos(a),-cos(b)*sin(a),-sin(b),0,0]},SKY);

// ================= THE ROOM (zone 1) =================
zone(ROOM);
annul(0,RD,0,2*PI,0,BOARDS,96);
drum(RD,1,PLASTER);
// the wall's top: a steel ring the dome turns on, its rail and wheels
annul(RD-.22,RD,0,2*PI,WALLH,IRON,96);cyl(RD-.22,0,2*PI,WALLH-.14,WALLH,IRON,-1,96);
for(let i=0;i<24;i++){const a=i/24*2*PI,p=pol(RD-.12,a,WALLH-.07);blob(p[0],p[1],p[2],.07,.07,.07,IRON,{nu:8,nv:5})}
// a skirting of painted wood, and a dado rail
cyl(RD-.012,0,2*PI,0,.16,CER,1,96);for(const a of [0])void a;
// the dome inside: dark painted steel, its ribs
domeSheet(0,0,DOMEIN);
for(let i=0;i<16;i++){const a=i/16*2*PI,lat=abs(angd0(a,ASL))<.22||abs(angd0(a,ASL+PI))<.0;if(lat)continue;const pts=[];for(let j=0;j<=18;j++){const r=RD*(1-j/18*.97),p=pol(r,a);if(abs(p[0]*SL[0]+p[1]*SL[1])<SLW+.05&&p[0]*SD[0]+p[1]*SD[1]>SLB)break;pts.push([p[0],p[1],domeZ(r)-.06])}if(pts.length>1)tube(pts,.045,IRON,{sides:5})}
// the slit's sides inside: the shutter rails
for(const s of [-1,1]){const pts=[];for(let i=0;i<=30;i++){const q=mix(SLB,sqrt(RD*RD-SLW*SLW),i/30),x=SL[0]*s*(SLW+.04)+SD[0]*q,y=SL[1]*s*(SLW+.04)+SD[1]*q;pts.push([x,y,DCZ+sqrt(max(0,DS*DS-SLW*SLW-q*q))-.05])}tube(pts,.07,IRON,{sides:6})}
// ----- the telescope: a pier, a fork, the tube pointing up through the slit -----
const TEL={p:[0,0,1.72],el:42*D2R};
lathe(0,0,[[0,0],[.48,0],[.48,.08],[.36,.12],[.3,1.15],[.36,1.2],[.36,1.32],[0,1.32]],CER,{seg:24,u:3,v:.2});
{const d=[SD[0]*cos(TEL.el),SD[1]*cos(TEL.el),sin(TEL.el)],P=TEL.p,at=t=>add3(P,d,t),add3=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
 for(const s of [-1,1]){const q=[SL[0]*s*.3,SL[1]*s*.3];tube([[q[0],q[1],1.32],[q[0],q[1],1.8]],.06,CER,{sides:8,u:3,v:.2})}
 tube([[0,0,1.32],[0,0,1.5]],.18,CER,{sides:12,u:3,v:.2});
 tube([at(-.95),at(1.95)],t=>t<.04?.2:t>.96?.255:.23,CER,{sides:20,u:10,v:.35});
 blob(...at(-.97),.2,.2,.2,CER,{u:10,v:.3});
 const f=add3([SL[0]*.26,SL[1]*.26,.18],[0,0,0],0);tube([add3(at(-.1),f,1),add3(at(1.0),f,1)],.05,CER,{sides:8,u:1,v:.5});
 tube([add3(at(.2),[0,0,0],1),add3(at(.2),[-d[0]*0+SL[0]*-.9,SL[1]*-.9,-.2],1)],.03,SILV,{sides:6});blob(...add3(at(.2),[SL[0]*-.9,SL[1]*-.9,-.2],1),.13,.13,.13,IRON,{})}
BOXES.push([-.75,-.75,.75,.75]);
// ----- the desk by the west wall: the old terminal (a sweater over it), the printer with its box of star charts, a red lamp, the chair -----
const ADESK=205*D2R,DESK={a:ADESK,top:.74};
atWall(ADESK,.42,()=>{bx(-.8,-.36,.71,.8,.36,.75,CER,2,.35);for(const x of [-.74,.74])for(const y of [-.3,.3])bx(x-.03,y-.03,0,x+.03,y+.03,.71,CER,2,.3);
 bx(.3,-.33,.1,.76,.33,.7,CER,2,.3);for(const z of [.25,.45,.62])bx(.32,-.335,z-.004,.74,-.33,z+.004,CER,1,0);
 // the terminal: a beige box, the screen toward the room
 bx(-.45,-.05,.75,.0,.33,1.16,CER,8,.15);bx(-.42,-.12,.78,-.03,-.05,1.13,CER,8,.15);
 quad([-.40,-.122,.8],[-.05,-.122,.8],[-.05,-.122,1.11],[-.40,-.122,1.11],SCREEN,[0,0,1,1]);
 bx(-.5,-.34,.75,-.05,-.2,.775,CER,8,.12);for(let i=0;i<4;i++)for(let j=0;j<14;j++)bx(-.49+j*.031,-.335+i*.031,.775,-.465+j*.031,-.31+i*.031,.79,CER,10,.1);
 // the printer and the box of charts in it
 bx(.06,-.2,.75,.5,.18,.95,CER,8,.12);bx(.1,-.08,.95,.46,.16,1.05,CER,0,.1);quad([.12,-.06,1.06],[.44,-.06,1.06],[.44,.14,1.16],[.12,.14,1.16],DECOR,decUV(DEC.paper));
 quad([.12,-.21,.82],[.44,-.21,.82],[.44,-.3,.8],[.12,-.3,.8],DECOR,decUV(DEC.paper,0,0,1,.4));
 // a red lamp on a stalk
 lathe(-.68,.15,[[0,.75],[.08,.75],[.08,.77],[.012,.78],[.012,1.12],[0,1.12]],IRON,{seg:10});lathe(-.68,.06,[[.0,1.18],[.09,1.06],[.095,1.05],[0,1.05]],REDGLOW,{seg:12});
 solid(-.85,-.4,.85,.4)});
lamp(pol(RD-.5,ADESK+.11,1.05),1.1,REDL,{p:pol(RD-.5,ADESK+.11,1.08),r:.3,c:[.9,.1,.05]},0,5.5);
const SCREENL=lamps.length;lamp(pol(RD-.75,ADESK-.035,.98),.0,[.55,1,.62],null,0,3.0,{screen:1});
// the sweater: grey wool over the top of the terminal and down over the keys; at ten past twelve she takes it off and puts it over her chair
let SWEATER=0;
const SW_ON=xr(ROOM,()=>SWEATER===0,()=>atWall(ADESK,.42,()=>{blob(-.22,.1,1.18,.26,.24,.05,KNIT,{e1:.6,e2:.6,u:.5,rz:.2});blob(-.3,-.16,1.0,.16,.06,.22,KNIT,{e1:.6,e2:.6,rx:.3});blob(-.08,-.3,.8,.22,.12,.04,KNIT,{e1:.6,e2:.7,rz:-.3})}));
// ----- the kettle and the mugs on a little table, south of the desk -----
const AKET=243*D2R;
atWall(AKET,.32,()=>{bx(-.35,-.25,.64,.35,.25,.68,CER,9,.3);for(const x of [-.31,.31])for(const y of [-.21,.21])bx(x-.025,y-.025,0,x+.025,y+.025,.64,CER,9,.3);bx(-.33,-.23,.22,.33,.23,.25,CER,9,.3);
 lathe(-.12,.02,[[0,.68],[.085,.68],[.095,.72],[.09,.86],[.06,.9],[0,.9]],SILV,{seg:16});tube([[-.2,.02,.74],[-.24,.02,.82]],.012,SILV,{sides:5});tube([[-.035,.02,.88],[.0,.02,.82],[.0,.02,.74]],.012,CER,{sides:5,u:1});
 for(const [x,y,c] of [[.12,-.06,6],[.22,.08,3]])lathe(x,y,[[0,.68],[.04,.68],[.042,.78],[.036,.78],[.034,.692],[0,.692]],CER,{seg:12,u:c,v:.3});
 bx(.05,.1,.68,.15,.2,.8,CER,7,.4);solid(-.38,-.28,.38,.28)});
// her chair, by the kettle, turned into the room
const MCHAIR=(()=>{const a=AKET+.22,p=pol(RD-1.15,a),h=atan2(-p[0],-p[1])+.5,it=props.put('hall_chair',p[0],p[1],0,h,{s:1});return props.seat(it,0,1)})();
const ECHAIR=(()=>{const p=wallPt(ADESK,.42,-.25,-.8),h=wallH(ADESK),it=props.put('dining_chair',p[0],p[1],0,h,{s:1,solid:false});return {...props.seat(it,0,1),it}})();
const SW_CHAIR=xr(ROOM,()=>SWEATER===1,()=>{const q=MCHAIR;place(q.x,q.y,-q.h,()=>{blob(0,-.24,.93,.24,.05,.07,KNIT,{e1:.6,e2:.6});blob(0,-.27,.78,.2,.04,.16,KNIT,{e1:.6,e2:.6,rx:-.15})})});
// ----- the coat hooks by the door: a board, seven hooks with a little enamel plate over each, a day of the week; hers says Sunday -----
const AHOOK=280*D2R,HOOKS=[];
atWall(AHOOK,.03,()=>{bx(-.72,-.02,1.62,.72,.03,1.74,CER,2,.35);for(let i=0;i<7;i++){const x=-.6+i*.2;tube([[x,-.02,1.67],[x,-.1,1.66],[x,-.13,1.7]],.008,BRS,{sides:5});
  const u=i/7;quad([x-.07,-.03,1.82],[x+.07,-.03,1.82],[x+.07,-.03,1.88],[x-.07,-.03,1.88],DECOR,decUV(DEC.plate,u,0,u+1/7,.5));HOOKS.push(x)}
 // someone's old anorak on Wednesday's hook; her scarf on Sunday's
 blob(-.2,-.1,1.42,.2,.08,.28,CER,{e1:.7,e2:.7,u:4,v:.1});blob(.6,-.08,1.45,.05,.04,.2,CER,{e1:.8,e2:.8,u:6,v:.1})});
const HOOK=(()=>{const p=pol(RD-.5,AHOOK),t=[sin(AHOOK),-cos(AHOOK)];return {x:p[0]+t[0]*.6,y:p[1]+t[1]*.6,z:1.66,h:wallH(AHOOK)}})();
let COATHUNG=false;
const COATX=xr(ROOM,()=>COATHUNG,()=>atWall(AHOOK,.03,()=>{blob(.6,-.13,1.25,.2,.09,.42,CER,{e1:.75,e2:.7,u:1,v:.12});blob(.6,-.12,1.6,.12,.07,.08,CER,{e1:.7,e2:.7,u:1,v:.12})}));
// ----- the old chart on the north wall: an engraving in a dark frame; the man with the snake, and under him his old name -----
const ACHART=140*D2R,CHART={a:ACHART,w:.86,h:.93,z:1.62};
atWall(ACHART,.0,()=>{const w=CHART.w/2,h=CHART.h/2,z=CHART.z;bx(-w-.06,-.04,z-h-.06,w+.06,0,z+h+.06,CER,2,.5);quad([-w,-.045,z-h],[w,-.045,z-h],[w,-.045,z+h],[-w,-.045,z+h],DECOR,decUV(DEC.chart))});
const CHARTAT=(()=>{const p=pol(RD-.05,ACHART,CHART.z);return p})();
// ----- a low bookcase between the desk and the chart: atlases, catalogues, a box of plates -----
const ABOOK=172*D2R;
atWall(ABOOK,.2,()=>{bx(-.7,-.18,0,.7,.18,.06,CER,2,.3);bx(-.7,-.18,.86,.7,.18,.9,CER,2,.3);bx(-.7,-.18,.44,.7,.18,.47,CER,2,.3);for(const x of [-.7,.7])bx(x-.02,-.18,0,x+.02,.18,.9,CER,2,.3);bx(-.7,.16,0,.7,.18,.9,CER,2,.3);solid(-.72,-.2,.72,.2)});
// the books: atlases and catalogues standing on the two shelves, a few lying flat; the palette's dark colours
atWall(ABOOK,.2,()=>{for(const [z0,top] of [[.06,.43],[.47,.85]]){let x=-.66;while(x<.62){const w=.03+.05*rnd(),hh=(top-z0)*(.55+.4*rnd()),c=[2,4,6,7,9,1][rnd()*6|0];if(rnd()<.12){bx(x,-.14,z0,x+.24,.12,z0+.05,CER,c,.25);x+=.27;continue}bx(x,-.15+.04*rnd(),z0,x+w,.13,z0+hh,CER,c,.3);x+=w+.004}}});
// ----- the red lamps round the wall: shades of red glass on brackets -----
const SCONCES=[20,68,112,160,235,345].map(d=>d*D2R);let SCONCE160=0;
for(const a of SCONCES){atWall(a,.0,()=>{bx(-.04,-.02,1.95,.04,0,2.12,IRON,0);tube([[0,-.02,2.05],[0,-.2,2.08]],.012,IRON,{sides:5});lathe(0,-.22,[[0,2.18],[.075,2.04],[.08,2.03],[0,2.03]],REDGLOW,{seg:12})});
 const p=pol(RD-.24,a,2.06);if(abs(a-160*D2R)<.01)SCONCE160=lamps.length;lamp(p,1.25,REDL,{p,r:.28,c:[.9,.1,.05]},0,7.5)}
// the inside of the window and the door's frame
{grid(4,1,(u,v)=>{const b=AWIN+(u-.5)*WINW/RD;return [...pol(RD-.01,b,mix(1.15,2.0,v)),-cos(b),-sin(b),0,u,v]},REDWIN);
 for(const s of [-1,1]){const a=AD+s*(DHA+.012),p=pol(RD-.03,a);bx(p[0]-.05,p[1]-.05,0,p[0]+.05,p[1]+.05,DOORH,IRON,0)}
 const p=pol(RD-.02,AD);quad([...pol(RD-.02,AD-DHA,DOORH)],[...pol(RD-.02,AD+DHA,DOORH)],[...pol(RD+WT+.02,AD+DHA,DOORH)],[...pol(RD+WT+.02,AD-DHA,DOORH)],IRON);
 grid(6,1,(u,v)=>{const a=AD+(u-.5)*2*DHA;return [...pol(mix(RD,RD+WT,v),a,.002),0,0,1,u,v]},STONE);
 for(const s of [-1,1]){const a=AD+s*DHA;grid(1,1,(u,v)=>[...pol(mix(RD,RD+WT,u),a,mix(0,DOORH,v)),s*sin(a),-s*cos(a),0,u,v],PLASTER)}}
// the door leaf: steel, painted; hinged on its south jamb, it opens into the room
const DOORP=pol(RD+.04,AD-DHA),DOOR={open:0},doorHg=()=>({x:DOORP[0],y:DOORP[1],a:DOOR.open*1.45});
function leaf(side){const t=[-sin(AD),cos(AD)],n=[cos(AD),sin(AD)],P=(s,d,z)=>[DOORP[0]+t[0]*s+n[0]*d,DOORP[1]+t[1]*s+n[1]*d,z],W=DOORW-.04,d0=-.02,d1=.04,H=DOORH-.02;
 if(side>0){quad(P(W,d1,0),P(0,d1,0),P(0,d1,H),P(W,d1,H),DOORM,[0,0,1,1]);quad(P(0,d1,H),P(W,d1,H),P(W,d0,H),P(0,d0,H),DOORM);quad(P(W,d0,0),P(W,d1,0),P(W,d1,H),P(W,d0,H),DOORM);tube([P(W-.12,.09,1.0),P(W-.12,.09,1.12)],.014,BRS,{sides:5})}
 else{quad(P(0,d0,0),P(W,d0,0),P(W,d0,H),P(0,d0,H),DOORM,[0,0,1,1]);tube([P(W-.12,-.07,1.0),P(W-.12,-.07,1.12)],.014,BRS,{sides:5})}}
xr(OUT,()=>true,()=>leaf(1),doorHg);xr(ROOM,()=>true,()=>leaf(-1),doorHg);

// while he types: the tea she brings him, by his elbow; the pages out of the printer (typed on the backs of star charts)
let TEA=0,LAMPOFF=0,ESSAY_P=0;
const TEAX=xr(ROOM,()=>TEA===1,()=>atWall(ADESK,.42,()=>lathe(-.6,-.24,[[0,.75],[.04,.75],[.042,.85],[.036,.85],[.034,.762],[0,.762]],CER,{seg:12,u:6,v:.3})));
const ESSAYX=xr(ROOM,()=>ESSAY_P===1,()=>atWall(ADESK,.42,()=>{box(.12,-.36,.8,.44,-.18,.83,DECOR,decUV(DEC.back))}));

// ---------- where people may go ----------
const stepFrame=(x,y)=>{const p=pol(STEPR,AD),dx=x-p[0],dy=y-p[1],o=[cos(AD),sin(AD)],t=[-sin(AD),cos(AD)];return [dx*o[0]+dy*o[1],dx*t[0]+dy*t[1]]};
function onSteps(x,y,m=0){const [u,v]=stepFrame(x,y);return u>-.6-m&&u<STEPN*STEPL+.5+m&&abs(v)<STEPW-.3+m}
function inA(x,y){const r=hypot(x,y),a=angOf(x,y);
 if(r<RD-.32)return r>.82;                                                        // the room, round the telescope's pier
 if(r<RD+WT+.3)return inDoor(a,-.18/RD);                                          // through the wall only by the door
 if(r<RT-.35)return true;                                                         // the terrace
 if(onSteps(x,y))return true;
 return inLot(x,y,-.35)&&!(r<RT+.5)}
function floorZ(x,y){const r=hypot(x,y);if(r<RT)return 0;
 if(onSteps(x,y,.4)){const u=stepFrame(x,y)[0];if(u<0)return 0;return -min(STEPN,floor(u/STEPL)+1)*(-LOTZ/STEPN)}return inLot(x,y,.5)?LOTZ:groundZ(x,y)}
// where the camera may be
// the door leaf, where it stands as it swings: the camera keeps out of it
function nearLeaf(x,y,m){const t=[-sin(AD),cos(AD)],a=DOOR.open*1.45,c=cos(a),s=sin(a),d=[t[0]*c-t[1]*s,t[0]*s+t[1]*c],px=x-DOORP[0],py=y-DOORP[1],u=clamp(px*d[0]+py*d[1],0,DOORW),qx=px-d[0]*u,qy=py-d[1]*u;return hypot(qx,qy)<m}
function inC(x,y,z){if(z<DOORH+.1&&nearLeaf(x,y,.22))return false;if(z<2.3&&(props.blocks(x,y,z,.12)||z<1.05&&BOXES.some(b=>x>b[0]+.2&&x<b[2]-.2&&y>b[1]+.2&&y<b[3]-.2)))return false;
 const r=hypot(x,y),a=angOf(x,y);
 if(r<RD-.12)return z>.15&&z<domeZ(r)-.25&&!(r<.6&&z<1.9);
 if(r<RD+WT+.15)return inDoor(a,-.1/RD)&&z>.1&&z<DOORH-.1;
 return z>floorZ(x,y)+.25&&z<14&&r<45&&!(r<RD+WT+.6&&z>WALLH-.3)}
const zoneOf=(x,y,z=0)=>hypot(x,y)<RD+.08?ROOM:OUT;
// the shaders' own copy of the floor's height (for the soft shadows under things)
const FLZ_GLSL=`float flz(vec3 w){float r=length(w.xy);return r<${(RT-.1).toFixed(2)}?0.:${LOTZ.toFixed(2)};}`;
