// ---------- the start: Redwood Academy as the player has just walked it ----------
// Keep Up starts on the lane just outside the Lodge Gate, at the bottom of the student car park where Eli left the Porsche (../../courtyard).
// Looking back from the grid you see what he walked: the car park walls and gate piers with their lanterns, the Lodge, the gatehouse arch
// with the quad glowing through it, the two-storey south range, Main's Georgian south end over the east wall, North Hall's roof, and the
// clock tower's top over the roofs. Sizes, positions and colours come from ../../docs/CAMPUS.md and ../../courtyard/layout.js + scene.js.
// Campus coordinates: x east, y north, z up, metres, origin the armillary sphere. On this road the gate axis lies on road x = -1 and the
// Lodge Gate on road y = -8, campus north pointing back down the road: road (x, y) = (-1 - X, -65 - Y). Vera rolls out through the gate.

// facade sheets of the Georgian blocks along the drive (hall.png, bottom row)
function tile(id,x=0,y=0,a=1,b=1){
 const t=(n,s)=>(n+.006+.988*s);
 return [t(id%3,x)/3,t(floor(id/3),y)/2,t(id%3,a)/3,t(floor(id/3),b)/2]
}
const SCHOOL={gx:-1,gy:-8,GY:-57,tx:23.55};
// o (all optional; Keep Up and Going Home call it with none and get the night school exactly as before):
//   front: true  also builds the other way out: Main's whole east front, the clock tower's road face, the forecourt and faculty parking (see schoolFront below)
//   only: 'front' builds just that, for a road that sees the school only from the front (Sagittarius ends there)
//   avenue: metres of the maple avenue east of the forecourt to plant; gates: metres from the steps to the Front Gates (none if not given)
//   split: with front, a player s before which the clock stage stands where the quad and the car park see it, and from which where the road sees it
//   lane: metres of the redwood lane to draw south of the Lodge Gate, for a road that turns off it (The Regents)
function schoolGrounds(o={}){
 const {q,post,lamp,glow}=K,{ceil,acos}=Math,P=(X,Y,Z=0)=>[SCHOOL.gx-X,SCHOOL.gy+SCHOOL.GY-Y,Z];
 // materials (world.js): 30 brick, 31 slate, 32 window, 33 clock dial, 34 gilding, 18 dressed stone, 26 clipped hedge, 7 lamp glass, 1 wet asphalt
 const MOON=[.5,.56,.78],STONE=[.27,.262,.24],HIGH=[.36,.365,.38],IRON=[.03,.032,.037],GLASS=[1.35,1.02,.6],LAMP=[1,.72,.46],HEDGE=[.05,.088,.05];
 const BR=30,SL=31,WN=32,ST=18;
 // a flat face, cut into cells of about st metres so that lamplight can pool on it. a=[X,Y] and b=[X,Y] are the ends of its foot; uv in metres
 function face(a,b,z0,z1,k,c,st=2.2,u0=0){const L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,ceil(L/st)),m=max(1,ceil((z1-z0)/st));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const f=i/n,g=(i+1)/n,za=z0+(z1-z0)*j/m,zb=z0+(z1-z0)*(j+1)/m,p=[mix(a[0],b[0],f),mix(a[1],b[1],f)],r=[mix(a[0],b[0],g),mix(a[1],b[1],g)];
   q(P(p[0],p[1],zb),P(r[0],r[1],zb),P(r[0],r[1],za),P(p[0],p[1],za),c,k,[u0+f*L,zb,u0+g*L,za])}}
 function flat(x0,y0,x1,y1,z,k,c,st=2.2){const n=max(1,ceil((x1-x0)/st)),m=max(1,ceil((y1-y0)/st));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=mix(x0,x1,i/n),b=mix(x0,x1,(i+1)/n),e=mix(y0,y1,j/m),f=mix(y0,y1,(j+1)/m);q(P(a,e,z),P(b,e,z),P(b,f,z),P(a,f,z),c,k,[a,e,b,f])}}
 // a box: four sides and a lid
 function cube(x0,y0,z0,x1,y1,z1,k,c,st=2.2,lid=k,lc=c){[x0,x1]=[min(x0,x1),max(x0,x1)];[y0,y1]=[min(y0,y1),max(y0,y1)];
  face([x0,y0],[x1,y0],z0,z1,k,c,st);face([x1,y1],[x0,y1],z0,z1,k,c,st);face([x0,y1],[x0,y0],z0,z1,k,c,st);face([x1,y0],[x1,y1],z0,z1,k,c,st);
  if(lid!==null)flat(x0,y0,x1,y1,z1,lid,lc,9)}
 // an n-sided post or cone in campus coordinates
 const prism=(x,y,r0,r1,z0,z1,n,k,c,rot=0)=>{for(let i=0;i<n;i++){const a=rot+i/n*TAU,b=rot+(i+1)/n*TAU,p=(r,t,z)=>P(x+r*cos(t),y+r*sin(t),z),L=r0*TAU/n;
  q(p(r1,a,z1),p(r1,b,z1),p(r0,b,z0),p(r0,a,z0),c,k,k===7?[0,0,1,1]:[i*L,z1,(i+1)*L,z0]);if(r1>.001)q(p(r1,a,z1),p(r1,b,z1),P(x,y,z1),P(x,y,z1),c,k,[0,0,1,1])}};
 // things on a wall: the wall is the plane (ax = pos), dir points out of it, t runs along it, d out from it
 const onWall=(ax,pos,dir)=>(d0,d1,t0,t1,z0,z1,k=ST,c=STONE)=>{const a=pos+dir*d0,b=pos+dir*d1;ax==='x'?cube(a,t0,z0,b,t1,z1,k,c):cube(t0,a,z0,t1,b,z1,k,c)};
 const at3=(ax,pos,dir)=>(t,d,z)=>ax==='x'?[pos+dir*d,t,z]:[t,pos+dir*d,z];
 // a window: the glass is one panel whose material draws the lights, the room or the sky; stone jambs, sill and hood are real
 function win(ax,pos,dir,c,z0,w,h,lit,tr=0,sash=0){const A=at3(ax,pos,dir),B=onWall(ax,pos,dir),d=sash?.012:.016;
  q(P(...A(c-w/2,d,z0+h)),P(...A(c+w/2,d,z0+h)),P(...A(c+w/2,d,z0)),P(...A(c-w/2,d,z0)),[w,h,(lit?1:0)+(tr?2:0)+(sash?4:0)],WN,[0,h,w,0]);
  if(sash){B(0,.1,c-w/2-.14,c-w/2,z0,z0+h);B(0,.1,c+w/2,c+w/2+.14,z0,z0+h);B(0,.17,c-w/2-.2,c+w/2+.2,z0-.14,z0);B(0,.14,c-.13,c+.13,z0+h,z0+h+.36);
   for(const s of [-1,1])B(0,.07,c+s*(w/2+.16),c+s*(w/2+.64),z0-.02,z0+h+.02,0,[.026,.034,.032]);return}
  B(0,.1,c-w/2-.13,c-w/2,z0,z0+h);B(0,.1,c+w/2,c+w/2+.13,z0,z0+h);B(0,.1,c-w/2-.13,c+w/2+.13,z0+h,z0+h+.14);B(0,.17,c-w/2-.2,c+w/2+.2,z0-.13,z0);
  B(0,.16,c-w/2-.26,c+w/2+.26,z0+h+.2,z0+h+.27);B(0,.16,c-w/2-.26,c-w/2-.19,z0+h-.12,z0+h+.2);B(0,.16,c+w/2+.19,c+w/2+.26,z0+h-.12,z0+h+.2);
  // a lit room throws a little light out on to the wall and the ground before it
  if(lit){const p=P(...A(c,.9,z0+h*.6));lamp(p,LAMP,.34,z0<2?7:5.5);
   // and a soft bloom in the damp air, as the old front had
   const g=h*.95+w*.3,z=z0+h*.5;q(P(...A(c-g,.45,z+g)),P(...A(c+g,.45,z+g)),P(...A(c+g,.45,z-g)),P(...A(c-g,.45,z-g)),[.30,.155,.062],100,[0,1,1,0])}}
 // a battlemented parapet, a stepped buttress
 function battle(ax,pos,dir,a0,a1,z,mw=.8,gw=.55,hh=.6){const B=onWall(ax,pos,dir);B(-.4,.1,a0,a1,z,z+.45,ST,HIGH);B(-.44,.16,a0,a1,z+.45,z+.53,ST,HIGH);const n=max(1,round((a1-a0+gw)/(mw+gw))),st=(a1-a0+gw)/n;
  for(let i=0;i<n;i++){const t=a0+i*st;B(-.4,.1,t,t+st-gw,z+.53,z+.53+hh,ST,HIGH);B(-.44,.15,t-.03,t+st-gw+.03,z+.53+hh,z+.6+hh,ST,HIGH)}}
 function buttress(ax,pos,dir,c,w,stages){const A=at3(ax,pos,dir),B=onWall(ax,pos,dir);let z=0;stages.forEach(([d,zt],i)=>{B(0,d,c-w/2,c+w/2,z,zt,BR,MOON);const dn=i+1<stages.length?stages[i+1][0]:0,zz=zt+(d-dn)*1.3;
  q(P(...A(c-w/2,d,zt)),P(...A(c+w/2,d,zt)),P(...A(c+w/2,dn,zz)),P(...A(c-w/2,dn,zz)),STONE,ST,[0,0,w,.5]);z=zt})}
 // a pitched slate roof whose ridge runs along ax: eaves at e0 and e1 (across), ridge between them at z+up
 function roof(ax,a0,a1,e0,e1,z,up,gables=0){const R=(t,e,zz)=>P(...(ax==='x'?[t,e,zz]:[e,t,zz])),m=(e0+e1)/2,L=hypot(m-e0,up),n=max(1,ceil((a1-a0)/3));
  for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n);for(const e of [e0,e1])q(R(a,e,z),R(b,e,z),R(b,m,z+up),R(a,m,z+up),MOON,SL,[a,0,b,L])}
  post(R(a0,m,z+up+.04),R(a1,m,z+up+.04),.09,[.07,.075,.085],4);
  if(gables)for(const a of [a0,a1]){q(R(a,e0,z),R(a,e1,z),R(a,m,z+up),R(a,m,z+up),MOON,BR,[0,z+up,abs(e1-e0),z])}}
 // the campus lamp: black iron post 3.9 m with a four-sided lantern
 function lampPost(x,y,I=1){cube(x-.17,y-.17,0,x+.17,y+.17,.12,0,IRON,9);prism(x,y,.13,.09,.12,.9,8,0,IRON);prism(x,y,.055,.045,.9,2.78,8,0,IRON);prism(x,y,.09,.09,2.78,2.85,8,0,IRON);
  post(P(x-.3,y,2.62),P(x+.3,y,2.62),.02,IRON,4);prism(x,y,.05,.2,2.85,3.0,4,0,IRON,PI/4);prism(x,y,.13,.2,3.0,3.42,4,7,GLASS,PI/4);prism(x,y,.31,.31,3.42,3.45,4,0,IRON,PI/4);prism(x,y,.31,.06,3.45,3.66,4,0,IRON,PI/4);prism(x,y,.035,0,3.66,3.86,4,0,IRON,PI/4);
  glow(P(x,y,3.22),LAMP,1.15,0);lamp(P(x,y,3.2),LAMP,.62*I,13)}
 // a lantern on a wall bracket
 function wallLantern(ax,pos,dir,c,z){const A=at3(ax,pos,dir),p=A(c,.36,z);post(P(...A(c,0,z+.45)),P(...A(c,.36,z+.45)),.016,IRON,4);post(P(...A(c,.36,z+.45)),P(...A(c,.36,z+.18)),.012,IRON,4);
  prism(p[0],p[1],.1,.1,z-.17,z+.16,4,7,GLASS,PI/4);prism(p[0],p[1],.17,.03,z+.16,z+.32,4,0,IRON,PI/4);cube(p[0]-.12,p[1]-.12,z-.21,p[0]+.12,p[1]+.12,z-.17,0,IRON,9);
  glow(P(...A(c,.36,z)),LAMP,.95,0);lamp(P(...A(c,.9,z)),LAMP,.5,9)}
 // pointed arches: half the curve from the springing to the apex as [offset from the centre line, height over the springing]
 const CR=.25,archPts=(W,grow=0,n=8)=>{const cc=CR*W,R=W/2+cc+grow,a=acos(cc/R),o=[];for(let i=0;i<=n;i++){const t=a*i/n;o.push([R*cos(t)-cc,R*sin(t)])}return o};

 // asphalt as the road draws it, uv = road coordinates (the car park, faculty parking, the lane, the avenue)
 const pave=(x0,y0,x1,y1)=>{const n=max(1,ceil((x1-x0)/2)),m=max(1,ceil((y1-y0)/2));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=mix(x0,x1,i/n),b=mix(x0,x1,(i+1)/n),e=mix(y0,y1,j/m),f=mix(y0,y1,(j+1)/m),
  A=P(a,e,.005),B=P(b,e,.005),C=P(b,f,.005),D=P(a,f,.005);K.q4(A,B,C,D,A.slice(0,2),B.slice(0,2),C.slice(0,2),D.slice(0,2),[-1,0,1],1)}};
 // ---------- the other way out: Main's east front, the forecourt, faculty parking, the avenue and the Front Gates ----------
 // Built only with o.front. Positions from ../../docs/CAMPUS.md: the front 13 bays of 5.4 m on x 34.5 (the 4th bay each side 1.65 m forward), three floors of
 // white sashes with dark shutters, a dormer in every bay and a chimney in every second; the tower's foot with its columned door on x 35.2; the forecourt
 // x 35.2 to 62 between low balustrades; faculty parking x 44 to 70, y -44 to -18, which the drive from the Lodge Gate runs through; the avenue east on y -5.8.
 // the same stone-mullioned windows as the south range and the gatehouse (not sashes), the same crenellated parapet and stepped buttresses
 const gwin=(ax,pos,dir,c,z0,w,h,lit)=>{win(ax,pos,dir,c,z0,w,h,lit,0,0);const B=onWall(ax,pos,dir);B(0,.07,c-.04,c+.04,z0,z0+h);B(0,.07,c-w/2,c+w/2,z0+h*.62,z0+h*.62+.07)};
 function towerFoot(cx,ct){const x=cx+ct,E=onWall('x',x,1);
  cube(cx-ct,-ct,0,x,ct,12.2,BR,MOON,2.2,null);
  for(let i=0,z=.1;z<11.9;i++,z+=.46){const w=i%2?.42:.68;for(const s of [-1,1]){E(0,.05,s*(ct+.05),s*(ct-w),z,z+.43);onWall('y',s*ct,s)(0,.05,x-w,x+.05,z,z+.43)}}
  E(0,.16,-ct-.1,ct+.1,0,.65);E(0,.1,-ct-.08,ct+.08,6.5,6.7);E(0,.14,-ct-.12,ct+.12,12.0,12.25);
  // the door: oak under a fanlight, two columns and an entablature; two windows over it; a lantern either side
  const A=at3('x',x,1),W=2.2,zs=3.0,R=archPts(W),Rg=archPts(W,.3);
  q(P(x+.02,-W/2,zs),P(x+.02,W/2,zs),P(x+.02,W/2,.72),P(x+.02,-W/2,.72),[.09,.05,.03],0);
  for(const sd of [-1,1]){for(let i=0;i<R.length-1;i++)q(P(...A(sd*R[i][0],.02,zs+R[i][1])),P(...A(sd*R[i+1][0],.02,zs+R[i+1][1])),P(...A(0,.02,zs)),P(...A(0,.02,zs)),[.09,.05,.03],0);
   E(0,.24,sd*W/2,sd*(W/2+.3),.65,zs);
   for(let i=0;i<R.length-1;i++){const f=(r,dd)=>P(...A(sd*r[0],dd,zs+r[1]));q(f(R[i],.24),f(Rg[i],.24),f(Rg[i+1],.24),f(R[i+1],.24),STONE,ST,[0,0,.3,.3]);q(f(R[i],0),f(R[i],.24),f(R[i+1],.24),f(R[i+1],0),STONE,ST,[0,0,.3,.3])}}
  E(0,.1,-W/2-.5,W/2+.5,6.1,6.3);
  for(const s of [-1,1])buttress('x',x,1,s*(ct-.35),.7,[[.75,4],[.5,8.2],[.3,11.8]]);
  for(const s of [-1,1]){gwin('x',x,1,s*1.55,7.25,1.2,2.1,0);wallLantern('x',x,1,s*2.75,3.0)}
  // the steps down to the forecourt
  for(let j=0;j<5;j++)cube(x,-3.7+j*.16,j*.15,x+4.3-j*.72,3.7-j*.16,(j+1)*.15,ST,STONE,2)}
 const RU=5.6;   // the steep slate roof of Main, as the quad sees it
 const FXS=38.5;   // the foot of the steps, where the avenue's metres are counted from
 function schoolFront(){
  const H=12.1,FX=34.5,F=onWall('x',FX,1),tree=(X,Y,h)=>{const p=P(X,Y);if(typeof TREES!=='undefined')return TREES.schoolTree(p,h);trunk(p[0],p[1],-.2,h*.86,.42+h*.012);crown(p[0],p[1],-.2,h*.92,mul([.42,.54,.56],.7+.4*hsh(X,Y)),.22)};
  // the body north of the south end Keep Up already has, its roof, and the north end's windows
  if(o.only==='front')cube(22,-35.1,0,FX,-4.2,H,BR,MOON,2.4,null);cube(22,-4.2,0,FX,35.1,H,BR,MOON,2.4,null);
  roof('y',-4.2,35.1,22.45,FX-.45,H+.3,RU,1);if(o.only==='front')roof('y',-35.1,-4.2,22.45,FX-.45,H+.3,RU,1);
  for(const [j,z] of [1.25,5.1,8.9].entries())for(const [i,x] of [24.1,26.9,29.7,32.5].entries())gwin('y',35.1,1,x,z,1.3,2.0,(i+j)%3===2);
  // the east face: plinth, bands, cornice the whole length; then bay by bay
  F(0,.14,-35.1,35.1,0,.6);for(const z of [4.0,7.8])F(0,.08,-35.1,35.1,z,z+.2);F(0,.2,-35.3,35.3,H-.3,H);F(0,.34,-35.4,35.4,H,H+.14);
  for(const s of [-1,1])for(let i=0,z=.1;z<H-.5;i++,z+=.46){const w=i%2?.42:.68;F(0,.05,s*(35.15-w),s*35.15,z,z+.43);onWall('y',s*35.1,s)(0,.05,FX-w,FX+.05,z,z+.43)}
  for(let i=-6;i<=6;i++){if(!i)continue;const yc=i*5.4,fwd=abs(i)===4,x=FX+(fwd?1.65:0),B=onWall('x',x,1);
   if(fwd){cube(FX,yc-2.7,0,x,yc+2.7,H,BR,MOON,2.4,null);B(0,.14,yc-2.7,yc+2.7,0,.6);for(const z of [4.0,7.8])B(0,.08,yc-2.7,yc+2.7,z,z+.2);B(0,.2,yc-2.8,yc+2.8,H-.3,H);
    // a pointed gable over the forward bay: steep slate, stone coping up both rakes, a lancet in the end
    roof('x',FX-3,x,yc-2.7,yc+2.7,H,4.3,1);for(const sd of [-1,1])post(P(x+.04,yc+sd*2.85,H-.12),P(x+.04,yc,H+4.45),.11,HIGH,4);post(P(x+.04,yc,H+4.5),P(x+.04,yc,H+5.0),.07,HIGH,4);gwin('x',x,1,yc,H+.7,.8,1.9,hsh(i,6)>.5);
    for(const s of [-1,1])for(let k=0,z=.1;z<H-.5;k++,z+=.46){const w=k%2?.42:.68;B(0,.05,yc+s*(2.75-w),yc+s*2.75,z,z+.43)}}
   for(const [f,z] of [1.05,4.85,8.6].entries()){for(const d of [-1.32,0,1.32])gwin('x',x,1,yc+d,z,d?.92:1.1,2.4,hsh(i*7+f,d*3)>.7);B(0,.14,yc-2.1,yc+2.1,z+2.72,z+2.84);B(0,.12,yc-2.1,yc+2.1,z-.22,z-.12)}
   // stepped buttresses at the bay joints (not where a bay stands forward)
   if(i!==-1&&i<6&&abs(i)!==4&&abs(i+1)!==4)buttress('x',FX,1,yc+2.7,.6,[[.8,3.6],[.55,7.2],[.3,10.7]]);
   // tall paired chimneys on the ridge over every second bay
   if(i%2===0)for(const xx of [27.35,28.55]){cube(xx,yc+1.5,15.2,xx+.7,yc+2.2,21.6,BR,MOON,1.4);cube(xx-.1,yc+1.4,21.6,xx+.8,yc+2.3,21.8,ST,STONE)}}
  // the forecourt: setts before the steps, two lawns edged with box, balustrades either side, lamps at the corners
  flat(FX+.7,-16,62,16,.012,5,[.15,.14,.12],4);
  for(const s of [-1,1]){flat(41,s<0?-13:4,51,s<0?-4:13,.05,5,[.03,.049,.018],3);
   for(const [a,b,c,d] of [[41,4,51,4.35],[41,12.65,51,13],[41,4,41.35,13],[50.65,4,51,13]])cube(a,s*b,0,c,s*d,.16,ST,STONE,3)}
  const balustrade=(x0,x1,y)=>{cube(x0,y-.28,0,x1,y+.28,.22,ST,STONE,3);cube(x0,y-.3,.86,x1,y+.3,1.02,ST,STONE,3);
   for(let x=x0+.2;x<x1-.1;x+=.34)prism(x,y,.09,.12,.22,.86,6,ST,STONE);for(let x=x0;x<=x1+.01;x+=(x1-x0)/max(1,round((x1-x0)/4.5)))cube(x-.3,y-.34,0,x+.3,y+.34,1.15,ST,STONE,3)};
  balustrade(FX+.7,62,16);balustrade(FX+.7,45.5,-16);
  for(const [x,y] of [[40,15],[40,-15],[61,15],[45,-15]])lampPost(x,y);
  // faculty parking, east of the drive; the masters' cars nose in to the kerb
  pave(59,-44,70,-20);for(const [y,m,c] of [[-42.2,'sedan',[.4,.42,.45]],[-39.4,'towncar',[.05,.05,.06]],[-33.8,'suv',[.3,.31,.3]],[-28.2,'sedan',[.5,.06,.05]],[-25.4,'sedan',[.62,.60,.55]]])PARKED.push({mesh:m,paint:c,p:P(66.2,y),h:-PI/2+(hsh(y,2)-.5)*.06});
  // the redwoods round the forecourt and behind faculty parking
  for(let i=0;i<5;i++){tree(40+i*6+hsh(i,21)*3,23+hsh(i,22)*5,28+hsh(i,23)*12);tree(74+hsh(i,24)*4,-48+i*8,30+hsh(i,25)*12)}
  // the redwood lane from the Lodge Gate on to the south: Friday's road to the city, which this road leaves at the gate
  if(o.lane){const L=o.lane,G=SCHOOL.GY;pave(-3.3,G-L,3.3,G-12);for(let y=G-16;y>G-L;y-=9){tree(-7.5-hsh(y,1)*4,y+hsh(y,2)*3,34+hsh(y,3)*12);tree(7.5+hsh(y,4)*4,y-4+hsh(y,5)*3,32+hsh(y,6)*12)}}
  if(o.avenue)avenue(o.avenue,o.gates)}
 // the avenue east on y -5.8: 9.8 m of asphalt, maples (a road's own maple(x, y, z, h) if it has one), lanterns; the Front Gates `gates` metres from the steps
 function avenue(L,gates){const Y0=-5.8,X0=62,end=gates?FXS+gates:X0+L,leaf=(X,Y,h)=>{const p=P(X,Y);if(typeof maple==='function')maple(p[0],p[1],0,h);else{trunk(p[0],p[1],-.2,h*.6,.3);crown(p[0],p[1],-.2,h,[.62,.40,.12],.3)}};
  pave(X0,Y0-4.9,min(X0+L,end),Y0+4.9);for(const s of [-1,1])cube(X0,Y0+s*4.9,0,min(X0+L,end),Y0+s*5.05,.12,ST,STONE,3);
  for(let x=X0+6;x<min(X0+L,end-8);x+=21)for(const s of [-1,1])leaf(x+hsh(x,s)*3,Y0+s*(13.5+hsh(s,x)*1.5),13+hsh(x,s+4)*4);
  for(let x=X0+16;x<min(X0+L,end-8);x+=28)for(const s of [-1,1])lampPost(x,Y0+s*7.2);
  if(!gates)return;
  // fix-approaches: the Front Gates are the shared ones (../shared/gates.js), as the Regents and the Rivalry draw them: the gate line at `end`, going out = campus east,
  // across to the right = campus south. o.sign: [k, uv] of the page's REDWOOD ACADEMY board. The old pair below is kept for a page that does not load gates.js
  if(typeof GATES!=='undefined'){GATES.front((u,v,z)=>P(end+v,Y0-u,z),{stone:[STONE,ST,1],cap:STONE,iron:[IRON,0],gilt:[[1,1,1],34],glass:[GLASS,7],sign:o.sign||null,
   light:(p,e)=>{glow(p,LAMP,1.5,0);lamp(p,LAMP,.8,14)}});return}
  // two stone piers 3.5 m with caps and lanterns, the iron leaves standing open, a low estate wall curving away each side
  // (fix-clipping: the leaves are swung right back along the avenue's edge, LO; at .34 their tips stood 4.66 m off the middle, inside a car driving through)
  for(const s of [-1,1]){const y=Y0+s*6.2;cube(end-.6,y-.6,0,end+.6,y+.6,3.5,ST,STONE,2);cube(end-.75,y-.75,3.5,end+.75,y+.75,3.68,ST,STONE,2);
   prism(end,y,.14,.21,3.68,4.16,4,7,GLASS,PI/4);prism(end,y,.34,.06,4.16,4.42,4,0,IRON,PI/4);glow(P(end,y,3.92),LAMP,1.5,0);lamp(P(end,y,3.9),LAMP,.8,14);
   const h=[end-.6,Y0+s*5.6],len=2.75,LO=.06,LC=Math.sqrt(1-LO*LO);for(let f=.03;f<1;f+=.06){const X=h[0]-len*f*LC,Yy=h[1]-s*len*f*LO;post(P(X,Yy,.08),P(X,Yy,2.4+.4*sin(f*PI)),.012,IRON,3)}
   for(const z of [.15,1.1,2.25])post(P(h[0],h[1],z),P(h[0]-len*LC,h[1]-s*len*LO,z),.02,IRON,4);
   for(let k=0;k<10;k++){const a=k/10*PI/2,b=(k+1)/10*PI/2,R=9,c=[end+R,y+s*.0],A=[c[0]-R*cos(a),y+s*R*sin(a)],Bp=[c[0]-R*cos(b),y+s*R*sin(b)];cube(min(A[0],Bp[0]),min(A[1],Bp[1])-.25,0,max(A[0],Bp[0])+.01,max(A[1],Bp[1])+.25,1.1,ST,STONE,3)}}}

 const ALL=o.only!=='front';if(ALL){
 // ---------- the ground ----------
 // the car park: wet asphalt, as the road is drawn (no lines, no dark shoulders); uv = road coordinates so the head lamps fall on it right
 const yard=(x0,y0,x1,y1)=>{const n=max(1,ceil((x1-x0)/2)),m=max(1,ceil((y1-y0)/2));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=mix(x0,x1,i/n),b=mix(x0,x1,(i+1)/n),e=mix(y0,y1,j/m),f=mix(y0,y1,(j+1)/m),
  A=P(a,e,.005),B=P(b,e,.005),C=P(b,f,.005),D=P(a,f,.005);K.q4(A,B,C,D,A.slice(0,2),B.slice(0,2),C.slice(0,2),D.slice(0,2),[-1,0,1],1)}};
 yard(-15,SCHOOL.GY,15,-28.4);yard(-2.9,SCHOOL.GY-.7,2.9,SCHOOL.GY);yard(-2.1,-28.7,2.1,-19.3);
 flat(-60,-58.5,60,60,-.04,5,[.035,.042,.034],12);           // the forest floor under everything
 flat(-21.8,-19.8,21.8,19.8,.01,5,[.17,.16,.145],4);         // the quad's flagstones, seen through the arch

 // mist lying in the car park and drifting out over the lane
 for(const [y,x0,x1,h,c] of [[-31,-15,15,3.2,.05],[-38,-15,15,2.6,.045],[-45,-15,15,2.8,.05],[-52,-15,15,2.4,.04],[-61,-26,26,3,.035],[-68,-30,30,3.4,.03]])q(P(x0,y,h),P(x1,y,h),P(x1,y,-.1),P(x0,y,-.1),[c*1.5,c*1.6,c*1.9],101,[0,1,1,0]);
 // ---------- the car park walls, the Lodge Gate, the railings ----------
 const wall=(ax,pos,dir,a0,a1,h)=>{const B=onWall(ax,pos,dir);B(-.4,0,a0,a1,0,h,BR,MOON);B(-.5,.1,a0,a1,h,h+.12);B(-.44,.04,a0,a1,h+.12,h+.24);B(0,.06,a0,a1,0,.4);B(-.46,-.4,a0,a1,0,.4);
  const n=round((a1-a0)/4.6);for(let i=0;i<=n;i++){const t=a0+(a1-a0)*i/n;B(-.55,.14,t-.3,t+.3,0,h+.34);B(-.62,.2,t-.36,t+.36,h+.34,h+.46)}};
 const GY=SCHOOL.GY,SB=-28,CX=15;
 wall('x',-CX,1,GY,SB,2.5);wall('x',CX,-1,GY,SB,2.5);for(const s of [-1,1])wall('y',GY,1,s<0?-CX:3.75,s<0?-3.75:CX,2.1);
 // iron railings along the top of the south wall
 for(const s of [-1,1]){const a=s<0?-CX:3.85,b=s<0?-3.85:CX;for(let x=a+.1;x<b;x+=.17){post(P(x,GY-.2,2.33),P(x,GY-.2,3.2),.011,IRON,3);post(P(x,GY-.2,3.2),P(x,GY-.2,3.34),.024,IRON,3,.002)}for(const z of [2.5,3.08])post(P(a,GY-.2,z),P(b,GY-.2,z),.016,IRON,4)}
 // hedges inside the side walls, broken at the plank doors
 for(const s of [-1,1]){cube(s*(CX-.16),-31.2,0,s*(CX-.85),-41,1.15,26,HEDGE,3);cube(s*(CX-.16),-43.2,0,s*(CX-.85),s<0?-55.6:-49.6,1.15,26,HEDGE,3)}
 // gate piers with their big lanterns, and the iron leaves standing open into the car park
 for(const s of [-1,1]){const x=s*3.3;cube(x-.48,GY-.68,0,x+.48,GY+.28,.5,ST,STONE);cube(x-.4,GY-.6,.5,x+.4,GY+.2,3.5,ST,STONE);cube(x-.52,GY-.72,3.5,x+.52,GY+.32,3.66,ST,STONE);cube(x-.45,GY-.65,3.66,x+.45,GY+.25,3.78,ST,STONE);
  const y=GY-.2,z=3.78;cube(x-.16,y-.16,z,x+.16,y+.16,z+.08,0,IRON,9);prism(x,y,.14,.21,z+.08,z+.56,4,7,GLASS,PI/4);prism(x,y,.34,.34,z+.56,z+.6,4,0,IRON,PI/4);prism(x,y,.34,.06,z+.6,z+.86,4,0,IRON,PI/4);prism(x,y,.04,0,z+.86,z+1.1,4,0,IRON);
  glow(P(x,y,z+.32),LAMP,1.7,0);lamp(P(x,y-.9,z+.3),LAMP,.85,16);lamp(P(x,y+.9,z+.3),LAMP,.6,12);
  // the leaf: hinged at the inner face of the pier, swung a little past square into the car park
  const h=[s*2.9,GY-.2],d=[s*sin(.17),cos(.17)],L=2.86,top=f=>2.55+.75*cos((1-f)*PI/2),pt=(f,zz)=>P(h[0]+d[0]*L*f,h[1]+d[1]*L*f,zz);
  for(let f=.02;f<1;f+=.05){const tz=top(f);post(pt(f,.08),pt(f,tz),.012,IRON,3);post(pt(f,tz),pt(f,tz+.16),.028,IRON,3,.002)}for(const zz of [.12,.9,1.04,2.3])post(pt(0,zz),pt(1,zz),.022,IRON,4);post(pt(0,.05),pt(0,2.75),.032,IRON,4);post(pt(1,.05),pt(1,3.3),.032,IRON,4);
  for(let i=0;i<8;i++)post(pt(i/8,top(i/8)-.1),pt((i+1)/8,top((i+1)/8)-.1),.02,IRON,3)}
 // the iron overthrow between the piers, with the school's arms in a ring
 {const gy=GY-.2;for(let i=0;i<20;i++){const f=i/20,g=(i+1)/20,z=t=>3.75+1.05*sin(t*PI),X=t=>-3.0+6*t;post(P(X(f),gy,z(f)),P(X(g),gy,z(g)),.03,IRON,4);post(P(X(f),gy,z(f)-.28*sin(f*PI)-.05),P(X(g),gy,z(g)-.28*sin(g*PI)-.05),.018,IRON,3)}
  for(let i=0;i<20;i++){const a=i/20*TAU,b=(i+1)/20*TAU;post(P(.36*cos(a),gy,5.2+.36*sin(a)),P(.36*cos(b),gy,5.2+.36*sin(b)),.03,IRON,3)}
  }
 // the turning circle: a kerbed bed of box with a lamp standing in it
 {const c=[0,-42.5];prism(...c,1.75,1.75,0,.17,28,ST,STONE);prism(...c,1.6,1.6,.17,.2,28,5,[.04,.05,.035]);for(let i=0;i<20;i++){const a=i/20*TAU;prism(1.3*cos(a),-42.5+1.3*sin(a),.25,.2,.15,.52,7,26,HEDGE,a)}lampPost(0,-42.5,1.1)}
 for(const [x,y] of [[-14.2,-33.2],[14.2,-38.2],[-14.2,-44.9],[-13.9,-52.6],[6.2,-55.6]])lampPost(x,y);
 // wheel stops in the bays; the Porsche's own bay (-11, -48.6) stands empty
 for(const y of [-35.2,-38.9,-34.3,-41.6,-45.4,-48.6]){const s=y===-34.3||y===-41.6||y===-45.4?1:-1;cube(s*13.75,y-.8,0,s*13.92,y+.8,.12,ST,STONE,2)}
 PARKED.push({mesh:'sedan',paint:[.40,.43,.47],p:P(-11.2,-35.2),h:PI/2},{mesh:'suv',paint:[.035,.085,.06],p:P(-11.1,-38.9),h:-PI/2},{mesh:'towncar',paint:[.42,.43,.45],p:P(11.3,-34.3),h:-PI/2},
  {mesh:'sedan',paint:[.02,.02,.026],p:P(11.2,-41.6),h:-PI/2},{mesh:'suv',paint:[.05,.07,.16],p:P(11.1,-45.4),h:PI/2});

 // ---------- the porter's Lodge, lit all night ----------
 {const x0=9.2,x1=14.9,y0=-56.9,y1=-51.6,xm=(x0+x1)/2;cube(x0,y0,0,x1,y1,3.2,BR,MOON,2.2,null);cube(x0-.08,y0-.08,0,x1+.08,y1+.08,.4,ST,STONE,3,null);
  roof('y',y0-.3,y1+.35,xm-3.2,xm+3.2,3.05,2.85);for(const y of [y0,y1])q(P(x0,y,3.2),P(x1,y,3.2),P(xm,y,5.75),P(xm,y,5.75),MOON,BR,[0,5.75,5.7,3.2]);
  win('x',x0,-1,-55.4,1.1,1.2,1.3,1);win('y',y1,1,12.05,1.1,2.2,1.3,1);cube(x0-.04,-53.65,0,x0,-52.55,2.1,0,[.09,.05,.03],9);
  prism(xm+1.2,-54.6,.3,.3,4.2,6.6,4,BR,MOON,PI/4);prism(xm+1.2,-54.6,.4,.4,6.6,6.76,4,ST,STONE,PI/4);wallLantern('x',x0,-1,-52.1,2.35)}

 // ---------- the south range: Masters' wing and Carrow House, either side of the gatehouse ----------
 {const H=7.9,lit=[[[1,2],[0,2,3]],[[3],[1,2,0]]];
  for(const [a0,a1,k] of [[-22,-4.4,0],[4.4,22,1]]){const n=4,st=(a1-a0)/n,B=onWall('y',SB,-1);
   cube(a0,SB,0,a1,-20,H,BR,MOON,2.2,null);B(0,.1,a0,a1,0,.62);q(P(a0,SB-.1,.62),P(a1,SB-.1,.62),P(a1,SB,.74),P(a0,SB,.74),STONE,ST,[a0,0,a1,.3]);B(0,.07,a0,a1,3.9,4.06);
   for(let i=0;i<n;i++){const c=a0+st*(i+.5);win('y',SB,-1,c,1.1,1.9,1.9,lit[k][0].includes(i));win('y',SB,-1,c,4.75,1.9,1.9,lit[k][1].includes(i))}
   for(let i=1;i<n;i++)buttress('y',SB,-1,a0+st*i,.6,[[.75,3.4],[.45,6.6]]);
   battle('y',SB,-1,a0,a1,H);
   // ivy on the car park face, as in the courtyard
   for(const [i0,i1,top] of k?[[6.2,8.4,5]]:[[-12.9,-9.2,3.8]])for(let j=0;j<5;j++){const t0=mix(i0,i1,j/5)-.15,t1=mix(i0,i1,(j+1)/5)+.15,zt=top*(.62+.38*hsh(j,i0));cube(t0,SB-.06-.05*(j%2),.05,t1,SB,zt,26,mul(HEDGE,.8+.3*hsh(j,3)),3)}roof('x',a0,a1,-20.45,-27.55,8.4,4);
   const cx=k?13:-13;cube(cx-.5,-24.5,11.0,cx+.5,-23.5,11.5,ST,STONE);for(const y of [-24.25,-23.75])prism(cx,y,.24,.24,11.5,14,8,BR,MOON);}
 }

 // ---------- the gatehouse: the arch he walked through, turrets at its corners ----------
 {const F0=-19.3,F1=-28.7,W=4,zs=2.5,H=12.2,R=archPts(W),Rg=archPts(W,.3),Rh=archPts(W+.6,.18);
  for(const s of [-1,1]){cube(s*2,F1,0,s*4.4,F0,H,BR,MOON,2.2,null);
   for(const y of [F0,F1]){prism(s*4.4,y,.82,.82,0,H+2,8,ST,HIGH,PI/8);for(const z of [H-1.2,H+1.5])prism(s*4.4,y,.92,.92,z,z+.16,8,ST,HIGH,PI/8);prism(s*4.4,y,.96,.96,H+2,H+2.2,8,ST,HIGH,PI/8);
    for(let i=0;i<8;i++){const a=PI/8+(i+.5)/8*TAU;cube(s*4.4+cos(a)*.82-.12,y+sin(a)*.82-.12,H+2.2,s*4.4+cos(a)*.82+.12,y+sin(a)*.82+.12,H+2.55,ST,HIGH,9)}
    prism(s*4.4,y,.66,.05,H+2.2,H+4.8,8,SL,MOON,PI/8);prism(s*4.4,y,.09,.02,H+4.7,H+5.35,6,34,[1,1,1])}}
  // both faces over the arch, the vault, mouldings, the arms and two windows; lanterns either side of the arch on the car park face
  for(const [p,d] of [[F1,-1],[F0,1]]){const A=at3('y',p,d),B=onWall('y',p,d);
   for(const sd of [-1,1])for(let i=0;i<R.length-1;i++){const [t0,h0]=R[i],[t1,h1]=R[i+1];q(P(...A(sd*t0,0,H)),P(...A(sd*t1,0,H)),P(...A(sd*t1,0,zs+h1)),P(...A(sd*t0,0,zs+h0)),MOON,BR,[sd*t0,H,sd*t1,zs+h0])}
   for(const [Ra,Rb,dp] of [[R,Rg,.24],[archPts(W+.6),Rh,.12]])for(const sd of [-1,1]){if(dp>.2)B(0,dp,sd*W/2,sd*(W/2+.3),0,zs);else B(0,dp,sd*(W/2+.3),sd*(W/2+.48),0,zs);
    for(let i=0;i<Ra.length-1;i++){const f=(r,dd)=>P(...A(sd*r[0],dd,zs+r[1]));q(f(Ra[i],dp),f(Rb[i],dp),f(Rb[i+1],dp),f(Ra[i+1],dp),STONE,ST,[0,0,.3,.3]);q(f(Ra[i],0),f(Ra[i],dp),f(Ra[i+1],dp),f(Ra[i+1],0),STONE,ST,[0,0,.3,.3])}}
   B(0,.1,-3.7,3.7,6.1,6.3);B(0,.1,-3.7,3.7,10.9,11.1);battle('y',p,d,-3.7,3.7,H,.6,.45,.5);
   for(const s of [-1,1]){win('y',p,d,s*2.65,7.2,1.2,2.3,s<0||d>0);if(d<0)wallLantern('y',p,d,s*2.95,3.2)}
   B(0,.12,-1.05,1.05,6.9,9.4);B(0,.2,-1.1,1.1,9.4,9.55);q(P(...A(-.8,.13,9.0)),P(...A(.8,.13,9.0)),P(...A(.8,.13,7.3)),P(...A(-.8,.13,7.3)),[.03,.045,.11],0);
   // the arms: a gold lion on navy, on a shield
   const sh=(r,dd,k,c)=>{q(P(...A(-r,dd,8.85)),P(...A(r,dd,8.85)),P(...A(r,dd,8.0)),P(...A(-r,dd,8.0)),c,k);q(P(...A(-r,dd,8.0)),P(...A(r,dd,8.0)),P(...A(0,dd,8.0-r*1.5)),P(...A(0,dd,8.0-r*1.5)),c,k)};
   sh(.62,.135,34,[1,1,1]);sh(.54,.14,0,[.02,.035,.1]);q(P(...A(-.2,.145,8.62)),P(...A(.24,.145,8.5)),P(...A(.16,.145,7.75)),P(...A(-.18,.145,7.9)),[1,1,1],34)}
  for(const s of [-1,1]){for(let i=0;i<R.length-1;i++)q(P(s*R[i][0],F0,zs+R[i][1]),P(s*R[i+1][0],F0,zs+R[i+1][1]),P(s*R[i+1][0],F1,zs+R[i+1][1]),P(s*R[i][0],F1,zs+R[i][1]),STONE,ST,[F0,R[i][1],F1,R[i+1][1]]);
   face([s*2,F1],[s*2,F0],0,zs,ST,STONE,2);for(const y of [-21.6,-24,-26.4])cube(s*2,y-.14,0,s*1.86,y+.14,zs,ST,STONE,3)}
  // the passage lantern, and the lamps that light the paving either side of it
  post(P(0,-24,3.82),P(0,-24,zs+R[R.length-1][1]),.012,IRON,3);prism(0,-24,.1,.1,3.33,3.66,4,7,GLASS,PI/4);prism(0,-24,.18,.03,3.66,3.82,4,0,IRON,PI/4);glow(P(0,-24,3.5),LAMP,1.3,0);
  lamp(P(0,-24,3.4),LAMP,1.1,9);lamp(P(0,-29.8,3.6),LAMP,.9,13);lamp(P(0,-18,3.6),LAMP,.8,12)}

 // ---------- seen through the arch: the quad, its lamps and the sphere, the cloister lit across the far side ----------
 {for(const [x,y] of [[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5],[-3.05,-11.8],[3.05,11.8],[13,-3.05],[-13,3.05]])lampPost(x,y);
  for(const sx of [-1,1])for(const sy of [-1,1]){cube(sx*2.75,sy*6.9,0,sx*3.4,sy*10.6,.82,26,HEDGE,3);cube(sx*6.9,sy*2.75,0,sx*11.8,sy*3.4,.82,26,HEDGE,3)}
  prism(0,0,2.1,2.1,0,.16,8,ST,STONE,PI/8);prism(0,0,1.65,1.65,.16,.32,8,ST,STONE,PI/8);prism(0,0,.42,.36,.32,1.25,8,ST,STONE,PI/8);prism(0,0,.58,.58,1.25,1.4,8,ST,STONE,PI/8);
  for(const [ax,R] of [[[0,.62,.78],.95],[[1,0,0],.9],[[.15,1,.1],.9]]){const a=unit(ax),u=unit(cross(a,abs(a[2])>.9?[1,0,0]:[0,0,1])),v=cross(a,u);for(let i=0;i<24;i++){const f=i/24*TAU,g=(i+1)/24*TAU,p=t=>P(R*(u[0]*cos(t)+v[0]*sin(t)),R*(u[1]*cos(t)+v[1]*sin(t)),2.5+R*(u[2]*cos(t)+v[2]*sin(t)));post(p(f),p(g),.04,[.35,.25,.1],3)}}
  // the cloister: ten arches along the north side, lanterns hanging in the walk, the hall windows over it
  const QY=20,QX=22,n=10,st=2*QX/n;cube(-QX,QY+3.5,0,QX,QY+3.6,4.6,5,[.5,.33,.2],4,null);
  for(let i=0;i<=n;i++){const c=-QX+st*i,w=(st-3.3)/2;cube(max(-QX,c-w),QY,0,min(QX,c+w),QY+.55,4.75,ST,STONE,3)}
  for(let i=0;i<n;i++){const c=-QX+st*(i+.5),Ra=archPts(3.3);for(const sd of [-1,1])for(let j=0;j<Ra.length-1;j++)q(P(c+sd*Ra[j][0],QY,4.75),P(c+sd*Ra[j+1][0],QY,4.75),P(c+sd*Ra[j+1][0],QY,1.95+Ra[j+1][1]),P(c+sd*Ra[j][0],QY,1.95+Ra[j][1]),STONE,ST,[0,4.75,.4,2])}
  for(const x of [-15.4,-4.4,6.6,15.4]){prism(x,QY+2.05,.1,.1,2.8,3.12,4,7,GLASS,PI/4);glow(P(x,QY+2.05,2.95),LAMP,1.0,0);lamp(P(x,QY+1.5,2.9),LAMP,1.6,8)}
  cube(-QX,QY,4.75,8.8,QY+13,11,BR,MOON,2.2,null);for(let i=0;i<7;i++)win('y',QY,-1,-QX+st*(i+.5),6.3,2.1,2.4,[1,2,5].includes(i),1);battle('y',QY,-1,-QX,8.8,11);roof('x',-QX,8.8,QY+.45,QY+12.5,11.5,5);
  // the chapel gable with its turrets and the rose window over the east end of the cloister
  const cc=15.4;cube(cc-6.6,QY-.1,4.9,cc+6.6,QY+.3,11.6,BR,MOON,2.2,null);q(P(cc-6.6,QY-.1,11.6),P(cc+6.6,QY-.1,11.6),P(cc,QY-.1,19.8),P(cc,QY-.1,19.8),MOON,BR,[0,19.8,13.2,11.6]);
  for(const s of [-1,1]){prism(cc+s*6,QY,.72,.72,4.7,14.5,8,ST,STONE,PI/8);prism(cc+s*6,QY,.6,.05,14.5,17.5,8,SL,MOON,PI/8)}
  for(let i=0;i<24;i++){const a=i/24*TAU,b=(i+1)/24*TAU,r=2.1;q(P(cc+r*cos(a),QY-.12,10.9+r*sin(a)),P(cc+r*cos(b),QY-.12,10.9+r*sin(b)),P(cc,QY-.12,10.9),P(cc,QY-.12,10.9),[1.1,.62,.3],7)}
  glow(P(cc,QY-.4,10.9),[1,.55,.25],3.2,0)}

 // ---------- North Hall: the boys' house, its south end over the west wall ----------
 {const x0=-34.5,x1=-22,y0=-20,y1=20,H=11.4;cube(x0,y0,0,x1,y1,H,BR,MOON,2.6,null);onWall('y',y0,-1)(0,.07,x0,x1,3.75,3.91);onWall('y',y0,-1)(0,.07,x0,x1,7.3,7.46);
  for(const [i,z] of [1.05,4.5,8.0].entries())for(const [j,x] of [-31.5,-28.2,-25].entries())win('y',y0,-1,x,z,1.5,1.9,(i+j)%2===0||i===2&&j===1);
  roof('y',y0,y1,x1-.45,x0+.45,11.9,5.2,1);battle('y',y0,-1,x0,x1,H);
  for(const [x,y,z,h,n] of [[-28,-8.7,15.6,3.4,4],[-28,7.6,15.6,3.4,4]]){cube(x-.5,y-.28-n*.22,z,x+.5,y+.28+n*.22,z+.5,ST,STONE);for(let i=0;i<n;i++)prism(x,y+(i-(n-1)/2)*.5,.24,.24,z+.5,z+h,8,BR,MOON)}}

 // ---------- Main: its Georgian south end over the east wall, the long roof behind it ----------
 {const x0=22,x1=34.5,y0=-35.1,H=12.1;cube(x0,y0,0,x1,-4.2,H,BR,MOON,2.4,null);
  const W=onWall('x',x0,-1),S=onWall('y',y0,-1);for(const z of [4.0,7.8]){W(0,.08,y0,SB,z,z+.2);S(0,.08,x0,x1,z,z+.2)}W(0,.35,y0-.35,-4.2,H-.05,H+.3);S(0,.35,x0-.35,x1,H-.05,H+.3);const gv=!!o.front,gw=(ax,pos,dir,c,z,lit)=>gv?gwin(ax,pos,dir,c,z,1.3,2.0,lit):win(ax,pos,dir,c,z,1.15,2.0,lit,0,1);
  for(let i=0,z=.1;z<H-.5;i++,z+=.46){const w=i%2?.4:.66;W(0,.05,y0-.05,y0+w,z,z+.43);S(0,.05,x0-.05,x0+w,z,z+.43)}
  for(const [j,z] of [1.25,5.1,8.9].entries()){for(const y of [-33.3,-30.2])gw('x',x0,-1,y,z,j===1&&y<-33||j===2&&y>-31);for(const [i,x] of [24.1,26.9,29.7,32.5].entries())gw('y',y0,-1,x,z,(i+j)%3===1)}
  roof('y',y0,-4.2,x0+.45,x1-.45,H+.3,gv?RU:2.9,1);if(gv){for(const xx of [27.35,28.55]){cube(xx,-32.9,15.2,xx+.7,-32.2,21.6,BR,MOON,1.4);cube(xx-.1,-33,21.6,xx+.8,-32.1,21.8,ST,STONE)}}else{cube(27.7,-32.9,14.4,28.7,-31.9,14.9,ST,STONE);for(const x of [27.95,28.45])prism(x,-32.4,.22,.22,14.9,16.9,8,BR,MOON)}}

 }
 // ---------- the clock tower: the school's signature, the same from every side. 11:00 ----------
 // The clock stage is flush with the quad face (x 20.4) as the quad and the car park see it, and with the east face (x 35.2) as the road sees it (CAMPUS.md)
 const tower=road=>{const tw=4.2,TZ=road?12.2:13,CT=18.3,ct=3.15,cx=road?35.2-ct:20.4+ct,x1=20.4+2*tw;SCHOOL.tx=cx;
  if(road)towerFoot(cx,ct);else{
  cube(20.4,-tw,7.5,x1,tw,TZ,BR,MOON,2.2,null);for(const [x,y] of [[20.4,-tw],[20.4,tw],[x1,-tw],[x1,tw]]){prism(x,y,.95,.95,7.5,TZ,8,ST,STONE,PI/8);prism(x,y,1.05,1.05,9.6,9.8,8,ST,STONE,PI/8);prism(x,y,1.1,1.1,TZ,TZ+.3,8,ST,STONE,PI/8);prism(x,y,.98,.06,TZ+.3,TZ+1.5,8,SL,MOON,PI/8)}
  for(const s of [-1,1])q(P(20.5,s*(tw+.3),TZ+.16),P(x1,s*(tw+.3),TZ+.16),P(x1,s*ct,TZ+.85),P(20.5,s*ct,TZ+.85),MOON,SL,[0,0,8,1.3]);
  for(const [xa,xb,ya,yb] of [[20.5,x1,-tw-.3,tw+.3]])flat(xa,ya,xb,yb,TZ+.1,SL,MOON,4)}
  cube(cx-ct,-ct,TZ-.1,cx+ct,ct,CT,BR,MOON,1.6,null);
  const faces=h=>[['x',cx-h,-1,0],['x',cx+h,1,0],['y',-h,-1,cx],['y',h,1,cx]];
  for(const [ax,pos,dir,c] of faces(ct)){const B=onWall(ax,pos,dir),A=at3(ax,pos,dir);for(let i=0,z=TZ+.2;z<CT-.3;i++,z+=.46){const w=i%2?.42:.68;for(const s of [-1,1])B(0,.05,c+s*(ct+.05),c+s*(ct-w),z,min(z+.43,CT-.1))}
   q(P(...A(c-1.96,.12,15.7+1.96)),P(...A(c+1.96,.12,15.7+1.96)),P(...A(c+1.96,.12,15.7-1.96)),P(...A(c-1.96,.12,15.7-1.96)),[1,1,1],33,ax==='x'?[-dir,1,dir,-1]:[dir,1,-dir,-1]);
   for(let i=0;i<32;i++){const a=i/32*TAU,b=(i+1)/32*TAU,r0=1.94,r1=2.25,f=(r,t,dd)=>P(...A(c+r*cos(t),dd,15.7+r*sin(t)));q(f(r0,a,.2),f(r1,a,.2),f(r1,b,.2),f(r0,b,.2),[1,1,1],34,[0,0,1,1]);q(f(r1,a,0),f(r1,a,.2),f(r1,b,.2),f(r1,b,0),[1,1,1],34,[0,0,1,1])}
   B(0,.14,c-ct-.14,c+ct+.14,CT-.12,CT+.04);B(0,.42,c-ct-.42,c+ct+.42,CT+.2,CT+.42);for(let i=0;i<13;i++)B(0,.28,c-ct+.08+i*.5,c-ct+.22+i*.5,CT+.04,CT+.2)}
  // floods on the shoulders light the clock stage; the dials are lit from behind
  for(const s of [-1,1]){lamp(P(18.6,s*2.6,13.9),[1,.8,.58],1.2,8);lamp(P(cx,s*5.2,13.9),[1,.8,.58],.9,7)}lamp(P(cx-5,0,15.7),[1,.78,.5],.45,9);lamp(P(cx,-5.5,15.7),[1,.78,.5],.45,9);
  for(const [ax,pos,dir,c] of faces(ct))glow(P(...at3(ax,pos,dir)(c,.5,15.7)),[1,.72,.42],4.2,0);
  // the dials light the damp air round them, and the quad's lamps the haze that hangs over it, behind the front
  glow(P(cx-1.5,-1.5-ct,15.7),[.42,.25,.12],13,0);
  for(const [X,Y,w,h,k] of [[4,-9,58,24,1],[14,4,46,30,.7],[-16,2,44,22,.7]])q(P(X-w/2,Y,5+h*.6),P(X+w/2,Y,5+h*.6),P(X+w/2,Y,5-h*.4),P(X-w/2,Y,5-h*.4),mul([.17,.092,.042],k),100,[0,1,1,0]);
  const hip=(r0,z0,r1,z1,k,c)=>{const p=(r,z,i)=>P(cx+r*[1,-1,-1,1][i&3],r*[1,1,-1,-1][i&3],z),L=hypot(r0-r1,z1-z0);for(let i=0;i<4;i++)q(p(r0,z0,i),p(r0,z0,i+1),p(r1,z1,i+1),p(r1,z1,i),c,k,[0,L,2*r0,0])};
  hip(ct+.42,CT+.42,1.62,20.45,SL,MOON);cube(cx-1.62,-1.62,20.42,cx+1.62,1.62,20.66,ST,STONE);cube(cx-1.3,-1.3,20.66,cx+1.3,1.3,22.8,BR,MOON,1.4,null);
  for(const [ax,pos,dir,c] of faces(1.3)){const B=onWall(ax,pos,dir);for(const s of [-1,1])B(0,.07,c+s*1.37,c+s*1.02,20.66,22.8);win(ax,pos,dir,c,21.0,.95,1.45,1,0,1)}
  lamp(P(cx,0,21.7),LAMP,.7,4);cube(cx-1.48,-1.48,22.72,cx+1.48,1.48,22.86,ST,STONE);cube(cx-1.75,-1.75,22.86,cx+1.75,1.75,23.06,ST,STONE);hip(1.72,23.06,.07,25.9,SL,MOON);
  prism(cx,0,.13,.13,25.75,25.95,8,34,[1,1,1]);prism(cx,0,.05,.26,25.95,26.2,10,34,[1,1,1]);prism(cx,0,.26,.05,26.2,26.45,10,34,[1,1,1]);prism(cx,0,.045,.012,26.45,27.5,6,34,[1,1,1])};
 if(o.front)schoolFront();
 if(o.front&&o.split!==undefined){K.group({to:o.split},()=>tower(0));K.group({from:o.split},()=>tower(1))}else tower(!!o.front);

 // ---------- the trees: the quad's three redwoods, the woods round the walls and behind the school ----------
 const tree=(X,Y,h)=>{const p=P(X,Y);if(typeof TREES!=='undefined')return TREES.schoolTree(p,h);trunk(p[0],p[1],-.2,h*.86,.42+h*.012);crown(p[0],p[1],-.2,h*.92,mul([.42,.54,.56],.7+.4*hsh(X,Y)),.22)};
 if(ALL){
  for(const [x,y,h] of [[-11,10.6,23],[11.6,-9.8,20],[11.2,10.8,15]])tree(x,y,h);
  for(let i=0;i<9;i++){tree(-18.6-hsh(i,1)*2-(i%3)*5.5,-31-i*3.3,27+hsh(i,2)*14);tree(18.8+hsh(i,3)*2+(i%3)*5.5,-31-i*3.3,i>4?16+hsh(i,4)*6:24+hsh(i,5)*10)}
  for(let i=0;i<14;i++){const x=-40+i*6+hsh(i,6)*2;tree(x,43+(i%2)*6+hsh(i,7)*4,30+hsh(i,8)*14)}
  for(let i=0;i<6;i++){if(!o.front)tree(41+(i%2)*7+hsh(i,9)*4,-30+i*9,32+hsh(i,10)*12);tree(-42-(i%2)*6-hsh(i,11)*4,-24+i*10,30+hsh(i,12)*12)}   // with the front built, the forecourt stands where the first six were
  // the far wood: cards on the rise behind the school
  if(typeof TREES!=='undefined')TREES.schoolWoods(P);else   // fix-trees: the shared redwoods all round the campus (routes/shared/trees.js)
  for(let i=-9;i<=9;i++){const p=P(i*9+hsh(i,13)*4,62+hsh(i,14)*10),h=34+12*hsh(i,15);treeCard(p[0],p[1],-1,h,'red',mul([.36,.42,.52],.7+.3*hsh(i,16)),false,hsh(i,17)*.6-.3)}}
}
