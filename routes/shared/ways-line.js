// ---------- THE TWO WAYS DOWN FROM HARBOUR HEIGHTS (shared: Keep Up, Leo, Libra): the lines of the new streets. Load after heights-line.js ----------
// From the Belvedere at the east end of Beaumont Street, Lantern Street drops north down the Heights' steep north face (stepped pavements, painted
// houses stepping down with it) to the city's level at Lantern Foot. There the two ways part, and neither goes near the bridge:
//   hill    straight on: Corso Avenue north through Little Italy, round three sides of the Piazza (past the steps of San Lorenzo), then right into Broadway,
//           east along the top of downtown, which runs into Keep Up's side street at its metre 8745 and straight over Union Street into Orpheus's
//           street (Scorpio's)
//   harbor  right: Vallejo Street east to Keep Up's side street at 6880, across Keep Up's road at the crossroads there, on as Front Street past the
//           yards' end, right down Pier Street to the water, left along the Embarcadero past the piers and the Market Hall, left up Market Street,
//           left into Keep Up's side street at 7890 and right onto Union Street (Keep Up's road to the crossing, then right into Orpheus's)
// ../libra races them at 10 PM (lines.js); quarters.js builds the streets and what stands along them wherever Keep Up's city goes up.
// Coordinates are Keep Up's world ones (x east, y north into the city, z up). WAYS.make(kat): kat(s, x) is Keep Up's at(s, x), x to the right.
// A way's points are a metre apart from Beaumont Street's metre m0 (HL), so the two share their first WAYS.lines.M.fork metres exactly.
const WAYS={
 m0:700,
 // Lantern Street's fall from the Belvedere's level to the city's, between y0 and y1 (eased over `ease` metres at both ends)
 lan:{y0:5068,y1:5486,ease:30},
 L4:860,            // how much of Keep Up's side street at 8745 Broadway runs into before the crossing
 lines:null,
 make(kat){
  if(WAYS.lines)return WAYS.lines;const {sin,cos,atan2,hypot,abs,PI,tan,min,max}=Math;
  const u2=p=>[p[0],p[1]],KS=(s,x=0)=>u2(kat(s,x)),sub2=(a,b)=>[a[0]-b[0],a[1]-b[1]],unit2=a=>{const l=hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l]};
  const wrap2=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
  // a polyline of anchors with an arc of radius r[i] at each inner anchor: a point a metre along the whole
  function path(A,r){const seg=[];let p=A[0];
   for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i],d1=unit2(sub2(b,a));
    if(i<A.length-1&&r[i]>0){const c=A[i+1],d2=unit2(sub2(c,b)),th=wrap2(atan2(d2[0],d2[1])-atan2(d1[0],d1[1])),t=r[i]*tan(abs(th)/2);
     const p1=[b[0]-d1[0]*t,b[1]-d1[1]*t],p2=[b[0]+d2[0]*t,b[1]+d2[1]*t];seg.push(['l',p,p1]);seg.push(['a',p1,r[i],th,d1]);p=p2}
    else{seg.push(['l',p,b]);p=b}}
   const pts=[A[0].slice()];let carry=0;
   for(const s of seg){
    if(s[0]==='l'){const [,a,b]=s,L=hypot(b[0]-a[0],b[1]-a[1]);let u=1-carry;while(u<=L+1e-9){pts.push([a[0]+(b[0]-a[0])*u/L,a[1]+(b[1]-a[1])*u/L]);u+=1}carry=L-(u-1)}
    else{const [,a,R,th,d1]=s,L=R*abs(th),sg=Math.sign(th),n=[d1[1]*sg,-d1[0]*sg],c=[a[0]+n[0]*R,a[1]+n[1]*R],a0=atan2(a[0]-c[0],a[1]-c[1]);let u=1-carry;
     while(u<=L+1e-9){const t=a0+sg*u/R;pts.push([c[0]+R*sin(t),c[1]+R*cos(t)]);u+=1}carry=L-(u-1)}}
   return pts}
  const LX=HL.at(880)[0],YB=HL.at(880)[1],Zb=HL.at(880)[2],G=cityZ,{y0,y1,ease}=WAYS.lan;
  // Lantern Street's height at y: level, a steady fall eased in and out, level
  const zLan=y=>{if(y<=y0)return Zb;if(y>=y1)return G;const L=y1-y0,e=ease,g=1/(L-e),t=y-y0;
   const f=t<e?g*t*t/(2*e):t>L-e?1-g*(L-t)**2/(2*e):g*(t-e/2);return Zb+(G-Zb)*f};
  // Beaumont Street from m0 to short of the Belvedere (HL's own points), then the anchors
  const beau=[];for(let m=WAYS.m0;m<=850;m++)beau.push(u2(HL.at(m)));
  const B0=u2(HL.at(850)),BC=[LX,YB],FOOT=[LX,y1+24];
  const C=KS(8745),A4=KS(8745,-WAYS.L4),N1=[LX+30,6450];
  const P2=KS(6880,-130),Q=KS(6880,405),PS=[Q[0],4897],MS=KS(7890,130),MKT=[MS[0],4897],U0=KS(7890),U1=KS(7930);
  // round the Piazza: left along its south side, right past San Lorenzo's steps on its west side, right along its north side, left onto the Corso
  const PZ={x0:LX-58,y0:5826,y1:5936};
  const hillA=[B0,BC,FOOT,[LX,PZ.y0],[PZ.x0,PZ.y0],[PZ.x0,PZ.y1],[LX,PZ.y1],N1,A4,C],hillR=[0,17,0,24,24,24,24,46,40,0];
  const harbA=[B0,BC,[LX,y1+30],P2,Q,PS,MKT,MS,U0,U1],harbR=[0,17,32,40,45,45,45,32,14,0];
  const mkLine=(A,R)=>{const P=[...beau,...path(A,R).slice(1)];
   const T=P.map(p=>[p[0],p[1],abs(p[0]-LX)<40&&p[1]>YB-20&&p[1]<y1+40?zLan(p[1]):G]);
   for(let i=0;i<beau.length;i++)T[i][2]=HL.at(WAYS.m0+i)[2];
   // from Beaumont Street's last metre onto the Belvedere's level, eased
   const z0=T[beau.length-1][2];for(let i=beau.length;i<T.length&&T[i][1]<y0;i++)T[i][2]=z0+(Zb-z0)*Math.min(1,(i-beau.length+1)/30)**2*(3-2*Math.min(1,(i-beau.length+1)/30));
   const HD=new Float64Array(T.length);for(let i=0;i<T.length;i++){const a=T[max(0,i-1)],b=T[min(T.length-1,i+1)];HD[i]=atan2(b[0]-a[0],b[1]-a[1])}
   for(let i=1;i<HD.length;i++){while(HD[i]-HD[i-1]>PI)HD[i]-=2*PI;while(HD[i]-HD[i-1]<-PI)HD[i]+=2*PI}
   return {T,HD}};
  const hill=mkLine(hillA,hillR),harbor=mkLine(harbA,harbR);
  const near=(L,q)=>{let b=1e18,bi=0;for(let i=0;i<L.T.length;i++){const d=(L.T[i][0]-q[0])**2+(L.T[i][1]-q[1])**2;if(d<b){b=d;bi=i}}return bi};
  // where the two part: the last metre they share
  let fork=0;while(fork<min(hill.T.length,harbor.T.length)-1&&hypot(hill.T[fork+1][0]-harbor.T[fork+1][0],hill.T[fork+1][1]-harbor.T[fork+1][1])<.05)fork++;
  const M={fork,bel:near(hill,BC),top:near(hill,[LX,y0]),foot:near(hill,[LX,y1]),
   hill:{corso:near(hill,[LX,y1+60]),pz0:near(hill,[LX,PZ.y0]),piazza:near(hill,[PZ.x0,(PZ.y0+PZ.y1)/2]),pz1:near(hill,[LX,PZ.y1]),bway:near(hill,N1),side:near(hill,KS(8745,-130)),cross:near(hill,C),end:hill.T.length-1},
   harbor:{kl6880:near(harbor,KS(6880)),front:near(harbor,KS(6880,130)),pier:near(harbor,Q),emb:near(harbor,PS),market:near(harbor,MKT),
    side:near(harbor,MS),union:near(harbor,U0),end:harbor.T.length-1}};
  // the streets, a stretch of metres each: [way, from, to, name, half width of the carriageway, district]
  const H=M.hill,W=M.harbor;
  const streets=[
   ['hill',M.bel+8,M.foot+20,'Lantern Street',4.6,'lantern'],
   ['hill',M.foot+20,H.bway,'Corso Avenue',6,'italy'],
   ['hill',H.bway,H.side,'Broadway',6.5,'italy'],
   ['harbor',M.fork+1,W.kl6880-130,'Vallejo Street',6,'front'],
   ['harbor',W.front,W.pier,'Front Street',7,'front'],
   ['harbor',W.pier,W.emb,'Pier Street',6.5,'wharf'],
   ['harbor',W.emb,W.market,'The Embarcadero',8,'wharf'],
   ['harbor',W.market,W.side,'Market Street',7,'wharf']];
  WAYS.lines={hill,harbor,M,streets,A:{LX,YB,Zb,BC,FOOT,N1,A4,C,P2,Q,PS,MKT,MS,U0,U1,PZ},zLan,kat};
  return WAYS.lines},
 at(w,m,x=0,z=0){const T=WAYS.lines[w].T,i=Math.max(0,Math.min(T.length-2,Math.floor(m))),a=T[i],b=T[i+1],f=m-i,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
  return [a[0]+dx*f+x*dy/l,a[1]+dy*f-x*dx/l,a[2]+(b[2]-a[2])*f+z]},
 heading(w,m){const D=WAYS.lines[w].HD,i=Math.max(0,Math.min(D.length-2,Math.floor(m)));return D[i]+(D[i+1]-D[i])*(m-i)}
};
