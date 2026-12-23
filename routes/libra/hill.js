// ---------- LIBRA, 10:05 PM: Signal Hill, the short way to Orpheus (lines.js RACE.LH), and what makes way for it ----------
// At the far end of Ascension Bridge (Keep Up's metre 6200) the tram route leaves Keep Up's road to the right and climbs over Signal Hill, the
// last of Harbour Heights' old streets: Beaumont Street's stone, tall houses with iron balconies, lanterns, the tram's rails in the road and its
// wires overhead. It comes down at 12 % into Keep Up's side street off Meridian Street (Keep Up's metre 7570). Built along the hill's own line
// (LINE = RACE.LH, KU 0: at() and frame() read it, in race metres). What of Keep Up's stood where the hill now is (the yards' sheds, a barrier
// at the bridge's end) and what of Keep Up's downtown stands where Orpheus's street is (ocity.js) is left out as Keep Up's pieces are built:
// KEEP below, which world.js K asks of every triangle while KU is 1.
const HILLC=(()=>{
 const M=RACE.M,F0=M.fork,L=RACE.hillXY.L,F1=F0+L,P=RACE.hillPts,cell=16,G=new Map();
 for(let t=0;t<P.length;t+=2){const k=floor(P[t][0]/cell)*65536+floor(P[t][1]/cell);G.has(k)||G.set(k,[]);G.get(k).push(t)}
 // the nearest point of the hill's middle line within r metres: [distance, t]
 function nearest(x,y,r){let b=r*r,bt=-1;const i0=floor((x-r)/cell),i1=floor((x+r)/cell),j0=floor((y-r)/cell),j1=floor((y+r)/cell);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const l=G.get(i*65536+j);if(l)for(const t of l){const d=(P[t][0]-x)**2+(P[t][1]-y)**2;if(d<b){b=d;bt=t}}}
  return [sqrt(b),bt]}
 const kO=atL(KL,RACE.CR),kh=headingL(KL,RACE.CR),kd=[sin(kh),cos(kh)];
 // Keep Up's at the crossing at its metre 8745: along Union Street (al) and to the right of it (ac), which is where Orpheus's street goes
 const orph=(x,y)=>{const dx=x-kO[0],dy=y-kO[1];return [dx*kd[0]+dy*kd[1],dx*kd[1]-dy*kd[0]]};
 // what of Keep Up's is kept: not within 22 m of the hill's middle (its houses go 21 m back) where that is off Keep Up's carriageway, and not
 // Orpheus's side of the crossing (as Scorpio has it, ../scorpio/kcity-src/glue.js keepPt: past 9.2 m to the right of Union Street)
 function keep(x,y){
  const [d,t]=nearest(x,y,22);if(t>=8&&t<=L-2){if(t>130)return false;let b=1e9;for(let k=6150;k<6330;k+=3){const q=atL(KL,k);b=min(b,hypot(q[0]-x,q[1]-y))}if(b>paved(6200)+.12)return false}
  const [al,ac]=orph(x,y);return !(ac>9.2&&al>-40)}
 return {F0,F1,L,nearest,keep,orph}})();
// world.js's kit asks this of every triangle while Keep Up's pieces are built
const KEEP=(x,y)=>HILLC.keep(x,y);

function buildHill(){
 const {q,q4,box,post,lamp,glow,group,put,frame}=K,{F0,F1,L}=HILLC,PV=[.30,.295,.28],KB=[.42,.41,.39],IRON=[.05,.055,.062],kz=.14;
 const Y=s=>6745+(s-F0)*.94;                     // the road's own metres (world.js: rails on it, as on Meridian Street)
 const t=s=>s-F0,hw=5.0,line=8.6;
 // where there are houses (both sides; the stretch along the top) and where the hill stands on stone walls instead
 const ROWS=[[F0+130,F0+250],[F0+250,F0+372],[F0+372,F0+500],[F0+500,F0+640]];
 const housed=s=>ROWS.some(([a,b])=>s>=a&&s<b);
 const lift=s=>.035*(1-sm(F0+40,F0+60,s));         // a little over Keep Up's road where the two lie side by side
 group({from:5600,to:7800,far:900},()=>{
  // the carriageway, from where it parts from Keep Up's
  for(let s=F0+16;s<F1+1;s+=2){if((s-F0)%64<2)put();const b=s+2,N=8;
   for(let i=0;i<N;i++){const f=-1+2*i/N,g=-1+2*(i+1)/N;q4(at(s,f*hw,lift(s)),at(s,g*hw,lift(s)),at(b,g*hw,lift(b)),at(b,f*hw,lift(b)),[f*hw,Y(s)],[g*hw,Y(s)],[g*hw,Y(b)],[f*hw,Y(b)],[1,0,0],1)}}
  put();
  // pavements and kerbs; on the left only once it is clear of Keep Up's road
  for(const e of [-1,1]){const s0=F0+(e>0?24:62);for(let s=s0;s<F1-6;s+=4){const b=min(s+4,F1-6);
    q(at(s,e*hw,kz),at(b,e*hw,kz),at(b,e*line,kz),at(s,e*line,kz),PV,18,[s*.5,hw*.5,b*.5,line*.5]);
    q(at(s,e*hw,kz),at(b,e*hw,kz),at(b,e*(hw-.02),-.02),at(s,e*(hw-.02),-.02),KB,18,[s,.15,b,0]);
    q(at(s,e*(hw+.3),kz+.003),at(b,e*(hw+.3),kz+.003),at(b,e*hw,kz+.003),at(s,e*hw,kz+.003),mul(KB,1.05),18,[s*.7,0,b*.7,.3])}put()}
  // where there are no houses: a stone parapet on a retaining wall down to the yards and the streets below
  const low=s=>cityZ-height(s)-1.5;
  for(const e of [-1,1]){const s0=F0+(e>0?24:62);for(let s=s0;s<F1-14;s+=4){if(housed(s)||housed(s+2))continue;const b=min(s+4,F1-14),x=e*line;
    q(at(s,x,kz+1.05),at(b,x,kz+1.05),at(b,x,low(b)),at(s,x,low(s)),mul(STONE[2],.72),18,[s*.4,0,b*.4,(kz+1.05-low(s))*.4]);
    q(at(s,x-e*.45,kz+1.1),at(b,x-e*.45,kz+1.1),at(b,x,kz+1.1),at(s,x,kz+1.1),mul(PALE,.9),18,[s,0,b,.45]);
    q(at(s,x-e*.45,kz),at(b,x-e*.45,kz),at(b,x-e*.45,kz+1.1),at(s,x-e*.45,kz+1.1),mul(STONE[2],.8),18,[s*.4,0,b*.4,1.1])}put()}
 });
 // the houses along the top: Beaumont Street's fronts (street.js front), each with its body behind it, down to the ground below the hill
 group({from:5600,to:7800,far:1400,bay:1},()=>{
  let n=0;for(const [a,b] of ROWS){for(const e of [-1,1]){const W=b-a,k=max(1,round(W/22));for(let i=0;i<k;i++){const u0=a+W*i/k,u1=a+W*(i+1)/k,bays=max(4,round((u1-u0)/3.4));
     const o=front(e,u0,u1,{bays,seed:211+n*13,tint:STONE[(n+e+6)%6],g:4.3+(n%3)*.3,fh:[[3.7,3.3,3.0],[3.6,3.3,3.1],[3.8,3.4,3.0]][n%3],balc:n%2?'c':'i',iron:n%3===0,quoin:n%2,ped:j=>j%2===1,door:j=>j===(n%2?1:bays-2)});
     // the body: from the front 12 m back, from below the hill's foot to the cornice
     const F=o.F,zt=o.zc;for(const v of [-12])K.q(F(u1,v,zt),F(u0,v,zt),F(u0,v,cityZ-height(u0)-2),F(u1,v,cityZ-height(u1)-2),mul(STONE[(n+2)%6],.62),18,[u0*.3,zt*.3,u1*.3,0]);
     for(const [u,sg] of [[u0,1],[u1,-1]])K.q(F(u,0,zt),F(u,-12,zt),F(u,-12,cityZ-height(u)-2),F(u,0,cityZ-height(u)-2),mul(STONE[(n+4)%6],.66),18,[0,zt*.3,4,0]);
     K.q(F(u0,0,ST.kz-.02),F(u1,0,ST.kz-.02),F(u1,0,cityZ-height(u1)-2),F(u0,0,cityZ-height(u0)-2),mul(STONE[n%6],.6),18,[u0*.3,0,u1*.3,4]);
     // the back windows, lit or not, a few to a floor
     for(let f=0;f<4;f++)for(let j=0;j<max(2,round((u1-u0)/5));j++)if(hsh(n*31+j,f)<.45){const u=mix(u0,u1,(j+.5)/max(2,round((u1-u0)/5))),z=o.zf[min(f,o.zf.length-2)]+1.0;K.q(F(u-.55,-12.03,z+1.5),F(u+.55,-12.03,z+1.5),F(u+.55,-12.03,z),F(u-.55,-12.03,z),[1.1,1.5,5],32,[0,1.5,1.1,0])}
     put();n++}}}
 });
 // lamps: the quarter's lanterns at the kerbs, in turn; the tram's poles and wires over the road
 group({from:5600,to:7800,far:700},()=>{
  for(let s=F0+40,i=0;s<F1-10;s+=19,i++){const e=i%2?1:-1;if(e<0&&s<F0+70)continue;lantern(frame(s,e*(hw+.55)),0,0,3.9,.5,10)}
  for(let s=F0+30;s<F1-8;s+=31){const ok=e=>!(e<0&&s<F0+70);
   for(const e of [-1,1])if(ok(e))post(at(s,e*(hw+.35),0),at(s,e*(hw+.35),6.6),.09,IRON,6,.07);
   const a=at(s,(ok(-1)?-1:0)*(hw+.35),6.3),b=at(s,hw+.35,6.3);post(a,b,.02,IRON,3);
   for(const x of [-1.72,1.72]){const p=at(s,x,6.3);post(p,add(p,[0,0,-.12]),.03,IRON,3)}}
  for(const x of [-1.72,1.72])for(let s=F0+30;s<F1-8-31;s+=31)post(at(s,x,6.18),at(s+31,x,6.18),.012,IRON,3);
  put()
 });
}
// the gantry before the bridge's end, the same as Keep Up's at the end (../keep-up/bridge.js "exit gantry"), its panel the fork's (build.js signs, row 5).
// Built along Keep Up's line (KU 1)
function forkGantry(s){
 const {q,post,box,lamp,put}=K,st=[.46,.46,.46],X=(x,z,v=0)=>at(s+v,x,z),w=paved(s)+1.0;
 for(const e of [-1,1])post(X(e*w,-.6),X(e*w,7.9),.17,st,8,.15,51);for(const z of [6.1,7.7])for(const v of [-.4,.4])post(X(-w,z,v),X(w,z,v),.08,st,5,.08,51);
 for(let x=-w;x<w-.5;x+=1.3)post(X(x,6.1,-.4),X(x+1.3,7.7,-.4),.04,st,3,.04,51);
 q(X(-5.2,8.35,-.6),X(5.2,8.35,-.6),X(5.2,6.0,-.6),X(-5.2,6.0,-.6),[.95,.98,1],6,rowUV(5));
 for(const x of [-3.4,0,3.4]){post(X(x,8.5,-.5),X(x,8.7,-1.9),.04,st,4,.04,51);const F=K.frame(s-1.9,x);box(F,-.35,-.1,8.62,.35,.1,8.76,[.2,.2,.2],51);lamp(X(x,8.3,-2),[1,.95,.82],1.5,5)}
 put()}
