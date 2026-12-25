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
// ----- the ground: the summit (the parking, the terrace, the hall on it), and Blackwell's Mountain falling away all round, 300 m and more -----
const inLot=(x,y,m=0)=>x>LOT[0]-m&&x<LOT[2]+m&&y>LOT[1]-m&&y<LOT[3]+m;
// the hall (Lick's way: a long stucco hall north-east of the dome, the great dome at its far end): x along it, y across, from where it starts
const HALL={a:50*D2R,r0:11.2,L:24,W:9.4,H:7.4,DR:7.6,DH:6.6};HALL.c=[cos(HALL.a),sin(HALL.a)];
const hallUV=(x,y)=>{const dx=x-HALL.c[0]*HALL.r0,dy=y-HALL.c[1]*HALL.r0;return [dx*HALL.c[0]+dy*HALL.c[1],-dx*HALL.c[1]+dy*HALL.c[0]]};
const GREAT=[HALL.c[0]*(HALL.r0+HALL.L+HALL.DR-1.2),HALL.c[1]*(HALL.r0+HALL.L+HALL.DR-1.2)];
const rectD=(x,y,x0,y0,x1,y1)=>hypot(max(x0-x,0,x-x1),max(y0-y,0,y-y1));
// how far a point is outside the level top (0 on it)
function outside(x,y){const [u,v]=hallUV(x,y);return max(0,min(rectD(x,y,LOT[0],LOT[1],LOT[2],LOT[3]),rectD(x,y,LOT[0],LOT[3],LOT[2],-2.5),hypot(x,y)-RT,rectD(u,v,-1.5,-HALL.W/2-2,HALL.L+2,HALL.W/2+2),hypot(x-GREAT[0],y-GREAT[1])-HALL.DR-2.5))}
// the fall of the mountain with the distance from the top: a gentle brow, then steep chaparral slopes, easing toward the foot
const FALL=(()=>{const T=[0];let z=0;for(let d=0;d<900;d++){const s=.07+.66*smoothstep(1,26,d)-.18*smoothstep(110,520,d);z+=s;T.push(z)}return T})();
const fall=d=>{const i=min(898,floor(d)),f=d-i;return mix(FALL[i],FALL[i+1],f)};
function smoothstep(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
// the summit's own lumps: spurs and gullies down its sides, the ridge east toward the pass (the mountain holds up higher that way)
function lumps(x,y,d){const a=atan2(y,x),ridge=exp(-((angd0(a,8*D2R)/(28*D2R))**2)),spur=.5+.5*sin(a*5+1.3)*cos(a*3-.4),gul=sin(a*11+d*.012)*.5+sin(a*17-d*.02)*.3;
 return {k:(1-.42*ridge)*(.88+.22*spur),g:gul*min(1,d/40)*(2+.035*d)}}
function hillZ(x,y){const d=outside(x,y);if(d<=0)return LOTZ-.06;const L=lumps(x,y,d);return LOTZ-.06-fall(d)*L.k-L.g*smoothstep(0,30,d)}
// ----- the road down: out of the gate, south, then switchbacks down the south-east face toward Ascension Head -----
const ROAD=(()=>{const P=[];let x=GATE[0],y=LOT[1]-.4,h=-PI/2;const push=()=>P.push([x,y]);push();
 const go=(len,turn)=>{const n=max(2,Math.ceil(len/2)),dh=turn*D2R/n,st=len/n;for(let i=0;i<n;i++){h+=dh/2;x+=cos(h)*st;y+=sin(h)*st;h+=dh/2;push()}};
 go(9,0);go(26,70);go(58,0);go(30,-180);go(78,0);go(30,180);go(86,0);go(32,-180);go(120,0);
 // its height: the mountain's, smoothed, no steeper than one in nine, and level out of the gate
 const Z=P.map(([x,y],i)=>i<4?LOTZ-.02:hillZ(x,y));for(let k=0;k<6;k++)for(let i=1;i<Z.length-1;i++)Z[i]=i<4?LOTZ-.02:(Z[i-1]+Z[i]+Z[i+1])/3;
 for(let i=1;i<Z.length;i++)Z[i]=max(Z[i],Z[i-1]-.11*hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));for(let i=1;i<Z.length;i++)Z[i]=min(Z[i],Z[i-1]);
 return P.map((p,i)=>[p[0],p[1],Z[i]])})();
// the nearest point of the road: [distance, its height]
function nearRoad(x,y){let best=1e9,bz=0;for(let i=0;i<ROAD.length-1;i++){const A=ROAD[i],B=ROAD[i+1],dx=B[0]-A[0],dy=B[1]-A[1],t=clamp(((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy),0,1),d=hypot(x-A[0]-dx*t,y-A[1]-dy*t);if(d<best){best=d;bz=mix(A[2],B[2],t)}}return [best,bz]}
function groundZ(x,y){const z=hillZ(x,y);if(outside(x,y)<=0)return z;const [d,rz]=nearRoad(x,y);return mix(rz-.06,z,smoothstep(4.2,8.5,d))}
// the mesh: rings round the top, close together near it and wider far down, out to 640 m (the shader takes the far part into the haze)
{const C0=[9,-11],N=96,NA=256,RM=640,ring=i=>RM*(i/N)**2.1+.0;const P=[];
 for(let i=0;i<=N;i++){const r=ring(i),row=[];for(let j=0;j<=NA;j++){const a=j/NA*2*PI,x=C0[0]+r*cos(a),y=C0[1]+r*sin(a);row.push([x,y,groundZ(x,y)])}P.push(row)}
 const nrm=(i,j)=>{const a=P[min(N,i+1)][j],b=P[max(0,i-1)][j],c=P[i][(j+1)%NA],d=P[i][(j+NA-1)%NA];return norm(cross(sub(a,b),sub(c,d)))};
 for(let i=0;i<N;i++)for(let j=0;j<NA;j++){const v=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>{const q=P[a][b],n=nrm(a,b%NA);const nn=n[2]<0?n.map(t=>-t):n;return [...q,...nn,q[0],q[1],GROUND]});
  for(const k of [0,1,2,0,2,3])G.push(...v[k])}}
// the road's surface: asphalt, white edge lines and a double yellow down the middle (the shader paints them from u across, v along)
{let s0=0;for(let i=3;i<ROAD.length-1;i++){const A=ROAD[i],B=ROAD[i+1],l=hypot(B[0]-A[0],B[1]-A[1]);const dA=norm([ROAD[i+1][0]-ROAD[i-1][0],ROAD[i+1][1]-ROAD[i-1][1],0]),dB=norm([ROAD[min(ROAD.length-1,i+2)][0]-A[0],ROAD[min(ROAD.length-1,i+2)][1]-A[1],0]),w=3.4;
  quad([A[0]+dA[1]*w,A[1]-dA[0]*w,A[2]+.02],[A[0]-dA[1]*w,A[1]+dA[0]*w,A[2]+.02],[B[0]-dB[1]*w,B[1]+dB[0]*w,B[2]+.02],[B[0]+dB[1]*w,B[1]-dB[0]*w,B[2]+.02],ASPH,[0,s0,6.8,s0+l]);s0+=l;
  // a white post with a reflector every twenty metres on the outside of the road
  if(i%10===5){const o=[A[0]+dA[1]*(w+.5),A[1]-dA[0]*(w+.5)];bx(o[0]-.05,o[1]-.05,A[2]-.1,o[0]+.05,o[1]+.05,A[2]+.95,WHITEW,0)}}}
// the parking: old asphalt with its bays lined (the shader); stone walls round it that hold it up where the mountain falls away
pz(LOTZ,LOT[0],LOT[1],LOT[2],LOT[3],GRAVEL,[LOT[0],LOT[1],LOT[2],LOT[3]]);
for(const [x0,y0,x1,y1] of [[LOT[0]-.3,LOT[1],LOT[0],LOT[3]],[LOT[2],LOT[1],LOT[2]+.3,LOT[3]]])box(x0,y0,LOTZ-2.6,x1,y1,LOTZ+.12,STONE,[x0,y0,x1,y1]);
for(const [x0,x1] of [[LOT[0]-.3,GATE[0]-4.6],[GATE[0]+4.6,LOT[2]+.3]])box(x0,LOT[1]-.35,LOTZ-2.6,x1,LOT[1],LOTZ+.55,STONE,[x0,LOTZ,x1,LOTZ+.6]);
box(LOT[2],LOT[1],LOTZ-.3,LOT[2]+.35,LOT[3]-4,LOTZ+.55,STONE,[LOT[1],LOTZ,LOT[3],LOTZ+.6]);
// a coping on the walls: a darker capstone, a little proud
for(const [x0,y0,x1,y1,z] of [[LOT[0]-.36,LOT[1]-.4,GATE[0]-4.55,LOT[1]+.05,LOTZ+.55],[GATE[0]+4.55,LOT[1]-.4,LOT[2]+.4,LOT[1]+.05,LOTZ+.55],[LOT[2]-.04,LOT[1],LOT[2]+.4,LOT[3]-4,LOTZ+.55]])bx(x0,y0,z,x1,y1,z+.07,STONE,0);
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
// w3-mountain (polish): the dome's plates are ribbed: twenty-four meridians in relief, stopped either side of the open slit
{const R0=RD+WT+.05,DSx=DS+WT*.9;for(let i=0;i<24;i++){const a=i/24*2*PI,c=[cos(a),sin(a)];let pts=[];
  const flush=()=>{if(pts.length>1)tube(pts,.035,WHITEW,{sides:4});pts=[]};
  for(let j=0;j<=18;j++){const r=R0*(1-j/18*.985),x=c[0]*r,y=c[1]*r,l=x*SL[0]+y*SL[1],q=x*SD[0]+y*SD[1];if(abs(l)<SLW+.18&&q>SLB-.2){flush();continue}
   pts.push([x*1.004,y*1.004,DCZ+sqrt(max(0,DSx*DSx-r*r))+.03])}flush()}
 // a catwalk ring round the drum's head with an iron rail, as the hall's great dome has
 annul(R0,R0+.75,0,2*PI,WALLH+.08,IRON,96);{const N=72,pts=[],pts2=[];for(let i=0;i<=N;i++){const a=i/N*2*PI;pts.push(pol(R0+.7,a,WALLH+1.0));pts2.push(pol(R0+.7,a,WALLH+.55));if(i%3===0&&i<N)tube([pol(R0+.7,a,WALLH+.08),pol(R0+.7,a,WALLH+1.0)],.016,IRON,{sides:4})}tube(pts,.024,IRON,{sides:5});tube(pts2,.014,IRON,{sides:4})}}
// the red window framed in stone, an arched head over it
{const a=AWIN,r=RD+WT+.06,hw=WINW/2/r,pts=[];for(let i=0;i<=10;i++){const t=i/10*PI,b=a+cos(t)*(hw+.06/r);pts.push(pol(r,b,2.0+sin(t)*.32))}tube(pts,.06,STONE,{sides:5});
 for(const s of [-1,1])tube([pol(r,a+s*(hw+.06/r),1.08),pol(r,a+s*(hw+.06/r),2.0)],.06,STONE,{sides:5});tube([pol(r+.04,a-hw-.1/r,1.1),pol(r+.04,a+hw+.1/r,1.1)],.08,STONE,{sides:4})}
// three lamp standards round the terrace's edge, low and warm, for the walk round to the rail (the kit's lamp: a light, a glow)
for(const deg of [150,300,20]){const a=deg*D2R;if(abs(angd0(a,AD))<.4)continue;const b=pol(RT-.45,a,0),t=pol(RT-.45,a,2.6);tube([b,t],.045,IRON,{sides:6});
 lathe(t[0],t[1],[[.0,2.62],[.13,2.66],[.11,2.95],[.0,3.05]],LIT,{seg:8});lathe(t[0],t[1],[[.0,3.0],[.17,3.04],[.0,3.18]],IRON,{seg:8});lamp([t[0],t[1],2.8],1.1,WARM,{p:[t[0],t[1],2.82],r:.36},0,8)}
// the door: a steel frame; the leaf is drawn with the room (it opens inward); over it a lamp in a cage
{const p=pol(RD+WT+.02,AD),t=[-sin(AD),cos(AD)];for(const s of [-1,1]){const q=[p[0]+t[0]*s*(DOORW/2+.06),p[1]+t[1]*s*(DOORW/2+.06)];bx(q[0]-.06,q[1]-.06,0,q[0]+.06,q[1]+.06,DOORH+.08,IRON,0)}
 const q=pol(RD+WT+.18,AD,DOORH+.38);bx(q[0]-.1,q[1]-.1,q[2]-.12,q[0]+.1,q[1]+.1,q[2]+.08,IRON,0);lathe(q[0],q[1],[[0,q[2]-.13],[.07,q[2]-.11],[.07,q[2]-.03],[0,q[2]]],LIT,{seg:10});
 lamp([q[0],q[1],q[2]-.2],1.5,WARM,{p:[q[0],q[1],q[2]-.08],r:.42},0,9.5)}
// the window: red light behind old glass
{const a=AWIN;for(const r of [RD+WT+.01])grid(4,1,(u,v)=>{const b=a+(u-.5)*WINW/r;return [...pol(r,b,mix(1.15,2.0,v)),cos(b),sin(b),0,u,v]},REDWIN);
 lamp(pol(RD+WT+.6,a,1.6),.55,REDL,{p:pol(RD+WT+.05,a,1.6),r:.7,c:[.6,.08,.04]},0,4.5)}
// a bulkhead lamp on the drum over the south-west of the terrace, low and warm, for whoever stands at the rail there
{const a=232*D2R,p=pol(RD+WT+.08,a,2.35);bx(p[0]-.09,p[1]-.09,p[2]-.1,p[0]+.09,p[1]+.09,p[2]+.1,IRON,0);const q=pol(RD+WT+.16,a,2.35);blob(q[0],q[1],q[2],.07,.07,.07,LIT,{nu:8,nv:6});lamp(pol(RD+WT+.5,a,2.3),.9,[1,.72,.48],{p:q,r:.3},0,7)}
// ----- the hall: Lick's way, a long stucco hall running north-east from the dome, pilasters and tall arched windows, its name on the frieze,
// and the great dome at its far end (shut tonight; the work is done in the small one) -----
const HZ0=LOTZ-.1;
place(HALL.c[0]*HALL.r0,HALL.c[1]*HALL.r0,HALL.a,()=>{const {L,W,H}=HALL,w=W/2;
 box(-.12,-w-.14,HZ0-1.2,L+.12,w+.14,HZ0+.95,STONE,[0,0,1,1]);                                   // the stone base
 box(0,-w,HZ0+.95,L,w,H-.5,STUCCO,[0,0,1,1]);                                                    // the walls
 box(-.3,-w-.32,H-.62,L+.3,w+.32,H-.36,STONE,[0,0,1,1]);bx(-.22,-w-.24,H-.75,L+.22,w+.24,H-.62,STONE,0);   // the cornice
 box(-.26,-w-.26,H-.36,L+.26,w+.26,H+.42,STUCCO,[0,0,1,1]);pz(H+.2,-.1,-w-.1,L+.1,w+.1,ROOFM);    // the parapet, the roof behind it
 // the frieze on the side toward the parking: its name in raised letters
 py(-w-.33,-1,1.2,L-1.2,H-1.45,H-.78,DECOR,decUV(DEC.name));
 // pilasters, and between them the windows: two tiers, the upper ones arched, a stone sill and surround
 const win=(x,y,s,z0,z1,arch)=>{const g=y+s*.02,hw=.62,o=s>0?[y,y+.16]:[y-.16,y];
  quad([x-hw,g,z0],[x+hw,g,z0],[x+hw,g,z1],[x-hw,g,z1],GLASSW,[x,z0,x+1,z1]);
  bx(x-hw-.12,o[0],z0-.16,x+hw+.12,o[1],z0,STONE,0);                                               // the sill
  for(const q of [-1,1])bx(x+q*(hw+.06)-.06,s>0?y:y-.07,z0,x+q*(hw+.06)+.06,s>0?y+.07:y,z1,STONE,0);
  if(arch){const pts=[];for(let i=0;i<=12;i++){const t=i/12*PI;pts.push([x+cos(t)*(hw+.06),y+s*.05,z1+sin(t)*(hw+.06)])}tube(pts,.07,STONE,{sides:5});
   grid(12,1,(u,v)=>{const t=u*PI,r=v*hw;return [x+cos(t)*r,g,z1+sin(t)*r,0,s,0,x,z1]},GLASSW)}
  else bx(x-hw-.12,o[0]*.0+(s>0?y:y-.12),z1,x+hw+.12,s>0?y+.12:y,z1+.14,STONE,0)};
 for(let i=0;i<=8;i++){const x=i*L/8;for(const s of [-1,1])bx(x-.28,s*w,HZ0+.95,x+.28,s*(w+.16),H-.75,STUCCO,0)}
 for(let i=0;i<8;i++){const x=(i+.5)*L/8;for(const s of [-1,1]){win(x,s*w,s,HZ0+1.55,HZ0+3.2,0);win(x,s*w,s,HZ0+4.0,HZ0+5.55,1)}}
 // the end toward the terrace: a doorway under a pediment, two columns, steps, a lamp over the door
 bx(-.06,-1.0,HZ0+.95,0,1.0,HZ0+3.6,DOORM,0);quad([-.07,1.0,HZ0+.95],[-.07,-1.0,HZ0+.95],[-.07,-1.0,HZ0+3.6],[-.07,1.0,HZ0+3.6],DOORM,[0,0,1,1]);
 for(const q of [-1,1]){lathe(-1.3,q*1.55,[[.26,HZ0+.95],[.22,HZ0+1.1],[.19,HZ0+4.2],[.26,HZ0+4.35],[.26,HZ0+4.45],[0,HZ0+4.45]],STONE,{seg:12});}
 box(-1.7,-2.0,HZ0+4.45,0,2.0,HZ0+4.75,STONE,[0,0,1,1]);
 {const z=HZ0+4.75;quad([-1.72,2.1,z],[-1.72,-2.1,z],[-1.72,0,z+1],[-1.72,0,z+1],STONE);for(const q of [-1,1])quad([0,q*2.2,z],[-1.8,q*2.2,z],[-1.8,0,z+1.05],[0,0,z+1.05],STONE)}
 for(let i=0;i<3;i++)box(-1.9-i*.35,-2.2,HZ0-.4,0,2.2,HZ0+.95-i*.32,STONE,[0,0,1,1]);
 bx(-.24,-.12,HZ0+3.75,-.06,.12,HZ0+4.05,IRON,0);bx(-.3,-.1,HZ0+3.78,-.22,.1,HZ0+4.0,LIT,0)});
{const q=[HALL.c[0]*(HALL.r0-.4),HALL.c[1]*(HALL.r0-.4),HZ0+3.85];lamp(q,1.0,[1,.74,.46],{p:q,r:.35},0,7)}
// the great dome on its drum at the hall's far end
{const [cx,cy]=GREAT,{DR,DH}=HALL,z1=HZ0+DH;
 lathe(cx,cy,[[DR+.25,HZ0-1.2],[DR+.25,HZ0+.95],[DR,HZ0+.95]],STONE,{seg:72});
 cyl2(cx,cy,DR,HZ0+.95,z1,STUCCO);
 lathe(cx,cy,[[DR,z1],[DR+.35,z1+.05],[DR+.35,z1+.3],[DR+.1,z1+.35]],STONE,{seg:72});
 const pr=[];for(let i=0;i<=16;i++){const t=i/16*PI/2;pr.push([(DR+.05)*cos(t)+(i===16?0:0),z1+.35+(DR+.05)*sin(t)*.98])}lathe(cx,cy,pr,WHITEW,{seg:96,smooth:1});
 // w3-mountain (polish): its plates ribbed, twenty-four meridians
 for(let i=0;i<24;i++){const a=i/24*2*PI,pts=[];for(let j=0;j<=14;j++){const t=j/14*PI/2*.97,R=DR+.09;pts.push([cx+cos(a)*R*cos(t),cy+sin(a)*R*cos(t),z1+.35+R*sin(t)*.98])}tube(pts,.035,WHITEW,{sides:4})}
 // its shutter, shut: two raised rails over the top
 {const d=HALL.c,n=[-d[1],d[0]];for(const q of [-.7,.7]){const pts=[];for(let i=0;i<=24;i++){const t=.04*PI+i/24*.92*PI,R=DR+.2;pts.push([cx+d[0]*R*cos(t)+n[0]*q,cy+d[1]*R*cos(t)+n[1]*q,z1+.35+R*sin(t)*.98])}tube(pts,.1,WHITEW,{sides:5})}}
 // a few windows round the drum, dark; the door to the hall side
 for(let i=0;i<10;i++){const a=HALL.a+PI+.55+i*(2*PI-1.1)/9,p=[cx+cos(a)*(DR+.02),cy+sin(a)*(DR+.02)],t=[-sin(a),cos(a)];
  quad([p[0]-t[0]*.45,p[1]-t[1]*.45,HZ0+2.2],[p[0]+t[0]*.45,p[1]+t[1]*.45,HZ0+2.2],[p[0]+t[0]*.45,p[1]+t[1]*.45,HZ0+3.9],[p[0]-t[0]*.45,p[1]-t[1]*.45,HZ0+3.9],GLASSW,[i,0,i+1,1]);
  bx(p[0]-.5,p[1]-.5,HZ0+2.04,p[0]+.5,p[1]+.5,HZ0+2.2,STONE,0)}}
function cyl2(cx,cy,r,z0,z1,m){grid(96,1,(u,v)=>{const a=u*2*PI;return [cx+r*cos(a),cy+r*sin(a),mix(z0,z1,v),cos(a),sin(a),0,a*r,mix(z0,z1,v)]},m)}
const inHall=(x,y,z,m=.3)=>{const [u,v]=hallUV(x,y);return z<HALL.H+1&&u>-2.2-m&&u<HALL.L&&abs(v)<HALL.W/2+.4+m||hypot(x-GREAT[0],y-GREAT[1])<HALL.DR+.5+m&&z<HALL.DH+HALL.DR+1};
// ----- the mountain's cover: coast live oaks and grey pines on the summit's shoulders, chaparral (chamise, manzanita) between, Douglas firs
// down the north-east side toward the redwoods, outcrops of grey rock. FOLI u: how light, v: which plant (0 oak, 1 pine, 2 chaparral, 3 fir) -----
{let sd2=4401;const r2=()=>(sd2=sd2*16807%2147483647)/2147483647,rr2=(a,b)=>a+(b-a)*r2();
 let tall=1;const free=(x,y,dmin)=>{const d=outside(x,y);if(d<dmin)return false;if(nearRoad(x,y)[0]<5.5)return false;if(inHall(x,y,0,1.5))return false;
  const a=atan2(y,x)/D2R;if(d<(tall?34:3)&&(a>-180&&a<-105||a>-90&&a<-30))return false;return true};          // keep the near views out over the rail (south-west) and from the parking (south-east) open
 const at=(n,dmin,dmax,f)=>{let k=0;for(let t=0;t<n*30&&k<n;t++){const a=r2()*2*PI,d=dmin+(dmax-dmin)*r2()**1.6,r=d+18,x=9+r*cos(a),y=-11+r*sin(a);if(!free(x,y,dmin))continue;f(x,y,groundZ(x,y),r2());k++}};
 const oak=(x,y,z,t)=>{const s=.8+.6*t,nt=1+(t*2.99|0),hz=rr2(1.6,2.4)*s;
  for(let k=0;k<nt;k++){const a=k*2.1+t*5,lx=cos(a)*rr2(.6,1.6)*s,ly=sin(a)*rr2(.6,1.6)*s;tube([[x,y,z-.4],[x+lx*.4,y+ly*.4,z+hz*.6],[x+lx,y+ly,z+hz*1.2]],q=>(.24-.1*q)*s,BARK,{sides:6})}
  const R=rr2(3,4.2)*s,n=7+(t*5|0);blob(x,y,z+hz+1.1*s,R*.8,R*.8,1.5*s,FOLI,{e1:.9,e2:.9,nu:10,nv:6,jit:.22,js:r2()*9,u:r2()*.5,v:0});
  for(let i=0;i<n;i++){const a=i/n*2*PI+t*3,rr=R*rr2(.45,.8);blob(x+cos(a)*rr,y+sin(a)*rr,z+hz+rr2(.2,1.4)*s,rr2(1.1,1.8)*s,rr2(1.1,1.8)*s,rr2(.8,1.2)*s,FOLI,{e1:1,e2:1,nu:9,nv:6,jit:.22,js:r2()*9,u:r2(),v:0})}};
 // a grey pine: a thin trunk forking into two leaders, short branches up them, sparse drooping tufts of long grey needles at their ends
 const pine=(x,y,z,t)=>{const s=.9+.4*t,lx=rr2(-1,1),ly=rr2(-1,1),H=rr2(10,14)*s,fk=[x+lx*.35,y+ly*.35,z+H*.42];
  tube([[x,y,z-.4],fk],q=>(.32-.12*q)*s,BARK,{sides:6});
  for(const L of [[lx*.9+rr2(.6,1.4),ly*.9+rr2(-.6,.6)],[lx*.9-rr2(.6,1.4),ly*.9+rr2(-.6,.6)]]){const top=[x+L[0],y+L[1],z+H*rr2(.85,1)];tube([fk,top],q=>(.18-.1*q)*s,BARK,{sides:5});
   for(let i=0;i<7;i++){const u=.25+.75*i/6,b=[mix(fk[0],top[0],u),mix(fk[1],top[1],u),mix(fk[2],top[2],u)],a=i*2.3+t*7,l=rr2(1,2.4)*s*(1.1-u*.5),e=[b[0]+cos(a)*l,b[1]+sin(a)*l,b[2]+rr2(-.3,.5)];
    tube([b,e],.05*s,BARK,{sides:3});for(let k=0;k<2;k++)blob(e[0]+rr2(-.3,.3),e[1]+rr2(-.3,.3),e[2]-.25-k*.3,rr2(.35,.55)*s,rr2(.35,.55)*s,rr2(.55,.85)*s,FOLI,{e1:1,e2:1,nu:7,nv:5,jit:.22,js:r2()*9,u:r2(),v:1/3})}
   blob(top[0],top[1],top[2],.5*s,.5*s,.8*s,FOLI,{e1:1,e2:1,nu:7,nv:5,jit:.22,js:r2()*9,u:r2(),v:1/3})}};
 const shrub=(x,y,z,t)=>{const s=.6+.8*t;for(let i=0;i<2+(t*3|0);i++)blob(x+rr2(-.9,.9)*s,y+rr2(-.9,.9)*s,z+rr2(.1,.4)*s,rr2(.45,.85)*s,rr2(.45,.85)*s,rr2(.35,.7)*s,FOLI,{e1:1,e2:1,nu:12,nv:7,jit:.26,js:r2()*9,u:r2()*.6,v:2/3});
  // visual-places: rounder (nu 8 nv 5 read as boulders), and a few small sprigs round the edge so the outline is ragged; their own hash, so the summit's random draws are unchanged
  const hs=i=>{const t=Math.sin(x*12.9898+y*78.233+i*37.719)*43758.5453;return t-Math.floor(t)};for(let i=0;i<3;i++){const a=hs(i)*6.283,rr=(.7+.5*hs(i+9))*s;blob(x+Math.cos(a)*rr,y+Math.sin(a)*rr,z+.15*s,(.22+.18*hs(i+3))*s,(.22+.18*hs(i+4))*s,(.25+.2*hs(i+5))*s,FOLI,{e1:1,e2:1,nu:8,nv:5,jit:.3,js:hs(i+6)*9,u:hs(i+7)*.6,v:2/3})}};
 const fir=(x,y,z,t)=>{const s=.9+.5*t,H=rr2(16,24)*s,pr=[[0,z-.5]];for(let i=0;i<=7;i++){const u=i/7,R=(1-u)*H*.21+.3;pr.push([R,z+2+u*(H-2)-.6],[R*.55,z+2+u*(H-2)+.5])}pr.push([0,z+H+1]);
  lathe(x,y,pr,FOLI,{seg:9,u:r2()*.6,v:1})};
 // (fix-clipping) a boulder whose own reach comes onto the terrace or the parking is left out (the same random numbers are drawn, so nothing else moves)
 const rock=(x,y,z,t)=>{const n=2+(t*4|0),s=.8+1.6*t;for(let i=0;i<n;i++){const X=x+rr2(-1.6,1.6)*s,Y=y+rr2(-1.6,1.6)*s,Z=z+rr2(-.3,.3)*s,a=rr2(.7,1.5)*s,b=rr2(.6,1.3)*s,c=rr2(.4,1.0)*s,o={e1:.45,e2:.55,nu:8,nv:6,rz:r2()*3,rx:rr2(-.3,.3),ry:rr2(-.3,.3),u:r2(),v:0};if(outside(X,Y)>max(a,b)+.4)blob(X,Y,Z,a,b,c,ROCK,o)}};
 {const rk=(x,y,z,t)=>rock(x,y,z,t*.55);at(16,4,26,rk)}at(22,14,160,rock);
 tall=0;at(300,1.2,150,shrub);at(140,60,330,shrub);tall=1;
 // low brush just over the brow round the terrace and the parking, so the edge is ragged, not a line
 {const sh=(x,y,z,t)=>shrub(x,y,z-.15,t*.45);tall=0;at(70,2,16,sh);tall=1}
 at(60,3,180,oak);at(26,10,240,pine);
 // w3-mountain: the near cover filled in. Bunch grass and young chamise in the first thirty metres off the brow (the views stay open: tall=0 keeps
 // only the low things there), more chaparral down the shoulders, outcrops of the mountain's grey rock breaking the slope, a few more oaks framing it
 {const tuft=(x,y,z,t)=>{const s=.3+.35*t;for(let i=0;i<3;i++)blob(x+rr2(-.35,.35),y+rr2(-.35,.35),z-.05,rr2(.18,.30)*s*2,rr2(.18,.30)*s*2,rr2(.35,.6)*s,FOLI,{e1:.6,e2:1,nu:6,nv:4,jit:.3,js:r2()*9,u:.55+r2()*.45,v:2/3})};
  tall=0;at(520,.8,32,tuft);at(160,1.5,40,(x,y,z,t)=>shrub(x,y,z-.1,t*.7));at(220,40,260,shrub);tall=1;
  at(18,8,90,(x,y,z,t)=>rock(x,y,z-.4,.6+.4*t));at(24,30,200,oak)}
 // the firs: the north-east side, below, where the mountain runs toward the redwoods
 for(let k=0,t=0;k<60&&t<3000;t++){const a=rr2(-30,100)*D2R,r=rr2(90,420),x=9+r*cos(a),y=-11+r*sin(a);if(!free(x,y,40))continue;fir(x,y,groundZ(x,y),r2());k++}}
// the lighthouse on the far shore of the strait (south-west, 3.8 km), its light going round: a flash every few seconds (story's clock)
{const a=233*D2R,el=-6.6*D2R,R=1500,p=[R*cos(el)*cos(a),R*cos(el)*sin(a),1.6+R*sin(el)];glows.push({p,get r(){const t=(typeof clock==='number'?clock:0)%7.5;return 9+70*exp(-(((t-.6)/.18)**2))},c:[.9,.92,1]})}
// the sky: one great sphere round everything, painted by direction in the shader (the stars, the land below the horizon, the fog)
grid(48,24,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI,R=1800;return [R*cos(b)*cos(a),R*cos(b)*sin(a),R*sin(b),-cos(b)*cos(a),-cos(b)*sin(a),-sin(b),0,0]},SKY);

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
BOXES.push(ECHAIR.box=[ECHAIR.it.x-.4,ECHAIR.it.y-.4,ECHAIR.it.x+.4,ECHAIR.it.y+.4]);   // (fix-clipping) solid until he sits in it (story.js startLapse takes it out)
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
function onSteps(x,y,m=0){const [u,v]=stepFrame(x,y);return u>-.6-m&&u<STEPN*STEPL+.5+m&&abs(v)<STEPW-.45+m}   // (fix-clipping) .45: his outer leg stays off the cheek walls
function inA(x,y){const r=hypot(x,y),a=angOf(x,y);
 if(r<RD-.32)return r>1.05;                                                       // the room, round the telescope's pier
 if(r<RD+WT+.3)return inDoor(a,-.18/RD);                                          // through the wall only by the door
 {const [u,v]=stepFrame(x,y);if(abs(v)>STEPW-.27&&abs(v)<STEPW+.57&&u>-.37&&u<STEPN*STEPL+.32)return false}   // (fix-clipping) the steps' cheek walls, grown by his radius
 if(r<RT-.35)return true;                                                         // the terrace
 if(onSteps(x,y))return true;
 return inLot(x,y,-.35)&&!(r<RT+.5)}
function floorZ(x,y){const r=hypot(x,y);if(r<RT)return 0;
 if(onSteps(x,y,.55)){const u=stepFrame(x,y)[0];if(u<0)return 0;return -min(STEPN,floor(u/STEPL)+1)*(-LOTZ/STEPN)}return inLot(x,y,.5)?LOTZ:groundZ(x,y)}
// where the camera may be
// the door leaf, where it stands as it swings: the camera keeps out of it
function nearLeaf(x,y,m){const t=[-sin(AD),cos(AD)],a=DOOR.open*1.45,c=cos(a),s=sin(a),d=[t[0]*c-t[1]*s,t[0]*s+t[1]*c],px=x-DOORP[0],py=y-DOORP[1],u=clamp(px*d[0]+py*d[1],0,DOORW),qx=px-d[0]*u,qy=py-d[1]*u;return hypot(qx,qy)<m}
function inC(x,y,z){if(z<DOORH+.1&&nearLeaf(x,y,.22))return false;if(z<2.3&&(props.blocks(x,y,z,.12)||z<1.05&&BOXES.some(b=>x>b[0]+.2&&x<b[2]-.2&&y>b[1]+.2&&y<b[3]-.2)))return false;
 const r=hypot(x,y),a=angOf(x,y);
 if(r<RD-.35)return z>.15&&z<domeZ(r)-.25&&!(r<.6&&z<1.9);
 if(r<RD+WT+.15)return inDoor(a,-.1/RD)&&z>.1&&z<DOORH-.1;
 return z>floorZ(x,y)+.25&&z<14&&r<45&&!(r<RD+WT+.6&&z>WALLH-.3)&&!inHall(x,y,z)}
const zoneOf=(x,y,z=0)=>hypot(x,y)<RD+.08?ROOM:OUT;
// the shaders' own copy of the floor's height (for the soft shadows under things)
const FLZ_GLSL=`float flz(vec3 w){float r=length(w.xy);return r<${(RT-.1).toFixed(2)}?0.:${LOTZ.toFixed(2)};}`;
