// ---------- Blackwood Pass: academy drive, terrain, forest, hairpins, creek bridge, lookout, the giants ----------
// How the land lies either side of the road: [s, left, right]. Positive climbs away from the road, negative falls.
const LIE=[[-60,.05,.05],[380,.06,.06],[440,.2,.25],[560,-.2,.45],[640,-.5,.6],[1150,-.6,.6],[1205,-.3,-.2],[1245,.1,-.6],[1290,.3,-.65],[1345,.6,-.6],[1390,.8,-.3],[1405,1.1,.9],[1545,1.1,.9],[1562,.6,-.2],[1640,.55,-.5],[1775,.6,-.55],[1830,-.1,-.2],[1875,-.6,.1],[1925,-.65,.3],[1975,-.6,.6],[2110,-.55,.5],[2290,-.55,.45],[2395,-.6,.6],[2450,-.3,-.1],[2495,.1,-.6],[2540,.3,-.65],[2595,.55,-.5],[2700,.3,-.2],[2900,.15,.12],[3200,.12,.15],[3330,.35,.3],[3480,.6,.55],[3700,.8,.8]];
function lie(s){let i=0;while(i<LIE.length-2&&s>LIE[i+1][0])i++;const a=LIE[i],b=LIE[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return [mix(a[1],b[1],q),mix(a[2],b[2],q)]}
const creek=s=>15*exp(-(((s-1730)/15)**2));
const GS=new Map(),GC=40;
for(let s=-56;s<3720;s+=4){const p=at(s),h=heading(s),[l,r]=lie(s),k=floor(p[0]/GC)*4096+floor(p[1]/GC);GS.has(k)||GS.set(k,[]);GS.get(k).push([p[0],p[1],p[2]-creek(s),cos(h),-sin(h),l,r,s])}
// height of the land at a world point, nearest road distance and the s it belongs to
let gNear=0,gS=0;
function ground(x,y){
 const ci=floor(x/GC),cj=floor(y/GC);let W=0,H=0,dn=1e9,zn=0,ln=0;
 for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=GS.get(i*4096+j);if(L)for(const p of L){
  const dx=x-p[0],dy=y-p[1],d=hypot(dx,dy);if(d>135)continue;
  const u=dx*p[3]+dy*p[4],t=sm(-.6,.6,u/(d+1)),sl=mix(p[5],p[6],t),e=max(0,d-9),
   h=p[2]+(sl>0?58*(1-exp(-e*sl/58)):-78*(1-exp(e*sl/78)));
  const w=1/((d*d+30)**2)*(1-sm(90,135,d)+1e-4);W+=w;H+=w*h;if(d<dn){dn=d;zn=p[2];ln=p[7]}}}
 gNear=dn;gS=ln;if(!W)return -999;
 let h=H/W+(vn(x*.045,y*.045)-.5)*9*sm(14,45,dn)+(vn(x*.19+9,y*.19)-.5)*2.2*sm(10,22,dn);
 return dn<15?mix(zn-.9,mix(zn-.15,h,sm(9,15,dn)),sm(6.5,9.5,dn)):h
}
const rowUV=(i,x0=0,x1=1)=>[x0,i/12,x1,(i+1)/12],tileUV=(i,j)=>[j*228/1024+.002,(i*228+1)/2736,(j+1)*228/1024-.002,((i+1)*228-1)/2736];
function signs(){
 const img=document.createElement('canvas');img.width=1024;img.height=2736;const g=img.getContext('2d'),H=228;
 const panel=(j,a,b,c='#0e5349')=>{const y=j*H;g.fillStyle=c;g.fillRect(0,y,1024,H);g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,y+9,1006,H-18);g.fillStyle='#fffceb';g.textAlign='center';g.font='bold 84px Arial';g.fillText(a,512,y+104,950);g.font='bold 52px Arial';g.fillText(b,512,y+188,950)};
 panel(0,'Port Aurelia   9','SOUTH   ↓');panel(1,'Blackwood Pass','SUMMIT TO BAY   ·   STEEP GRADE');panel(2,'Lantern Point','VISTA   ↖');panel(3,'Mountain Tunnels','TURN ON HEADLIGHTS');panel(4,'Ascension Bridge','↓          DOWNTOWN          ↓');panel(5,'Downtown   ·   Meridian St','EXIT ONLY   ↘');
 const tile=(i,j,f)=>{g.save();g.translate(j*H,i*H);f();g.restore()};
 // row 6: chevron, hairpin, 20 mph, grade, deer, blank
 for(const j of [0,1])tile(6,j,()=>{g.fillStyle='#ffad17';g.fillRect(0,0,H,H);g.strokeStyle='#171819';g.lineWidth=43;g.beginPath();const m=j?x=>H-x:x=>x;g.moveTo(m(150),14);g.lineTo(m(62),114);g.lineTo(m(150),214);g.stroke()});
 tile(6,2,()=>{g.fillStyle='#ffb21d';g.fillRect(0,0,H,H);g.save();g.translate(114,114);g.rotate(-PI/4);g.strokeStyle='#15161a';g.lineWidth=15;g.strokeStyle='#15161a';g.beginPath();g.moveTo(34,52);g.lineTo(34,-12);g.arc(4,-12,30,0,-PI,true);g.lineTo(-26,26);g.stroke();g.beginPath();g.fillStyle='#15161a';g.moveTo(-50,18);g.lineTo(-2,18);g.lineTo(-26,56);g.fill();g.restore()});
 tile(6,3,()=>{g.fillStyle='#ffb21d';g.fillRect(0,0,H,H);g.strokeStyle='#15161a';g.lineWidth=8;g.strokeRect(10,10,H-20,H-20);g.fillStyle='#15161a';g.textAlign='center';g.font='bold 120px Arial';g.fillText('20',114,130);g.font='bold 48px Arial';g.fillText('MPH',114,194)});
 // row 7: portal names; 8: academy; 9: lookout board and the cabin sign
 const stone=(i,a,b)=>{const y=i*H;g.fillStyle='#8d867a';g.fillRect(0,y,1024,H);g.strokeStyle='#5f5a52';g.lineWidth=5;g.strokeRect(14,y+14,996,H-28);g.fillStyle='#3a3632';g.textAlign='center';g.font='bold 92px Georgia';g.fillText(a,512,y+112,930);g.font='bold 46px Georgia';g.fillText(b,512,y+184)};
 stone(7,'BLACKWOOD  TUNNEL','—   1936   —');stone(10,'HARBOR  TUNNEL','—   1936   —');
 {const y=8*H;g.fillStyle='#131a17';g.fillRect(0,y,1024,H);g.strokeStyle='#c79a52';g.lineWidth=5;g.strokeRect(16,y+16,992,H-32);g.fillStyle='#e7bd74';g.font='bold 92px Georgia';g.fillText('REDWOOD  ACADEMY',512,y+110,940);g.font='44px Georgia';g.fillText('FOUNDED  MDCCCXCI',512,y+178)}
 {const y=9*H;g.fillStyle='#3b2a1c';g.fillRect(0,y,1024,H);g.strokeStyle='#e8dcb9';g.lineWidth=6;g.strokeRect(14,y+14,996,H-28);g.fillStyle='#f3e8c8';g.font='bold 88px Georgia';g.fillText('Lantern Point',512,y+108);g.font='44px Georgia';g.fillText('ELEV  1 940  FT',512,y+178)}
 {const y=11*H;g.fillStyle='#ece9de';g.fillRect(0,y,1024,H);for(let i=0;i<64;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#f4f1e6':'#15161a';g.fillRect(i*16,y+j*16,16,16)}}
 texture('signs',img,false)
}
const steelRail=(s,e,x)=>{const {q,post}=K;post(at(s,e*(x+.17)),at(s,e*(x+.17),.81),.074,ASH,4);for(const [z,h,c] of [[.42,.22,[.24,.258,.299]],[.64,.047,STEEL],[.397,.042,ASH]])q(at(s,x*e,z),at(s+4,x*e,z),at(s+4,x*e,z+h),at(s,x*e,z+h),c,8)};
// coursed stone parapet with a cap, along the road
function parapet(s0,s1,x,h=.95,w=.45,c=[.5,.47,.43],zb=-.3){
 const {q}=K,e=sign(x),a=abs(x),n=max(1,round((s1-s0)/3));
 for(let i=0;i<n;i++){const s=mix(s0,s1,i/n),t=mix(s0,s1,(i+1)/n);
  q(at(s,x,h),at(t,x,h),at(t,x,zb),at(s,x,zb),c,18,[s,h,t,zb]);q(at(s,e*(a+w),h),at(t,e*(a+w),h),at(t,e*(a+w),zb),at(s,e*(a+w),zb),mul(c,.8),18,[s,h,t,zb]);
  const c2=mul(c,1.15);q(at(s,e*(a-.06),h+.12),at(t,e*(a-.06),h+.12),at(t,e*(a+w+.06),h+.12),at(s,e*(a+w+.06),h+.12),c2,18,[s,0,t,.28]);q(at(s,e*(a-.06),h+.12),at(t,e*(a-.06),h+.12),at(t,e*(a-.06),h),at(s,e*(a-.06),h),c2,18,[s,.3,t,.16])}
 for(const s of [s0,s1])q(at(s,x,h+.1),at(s,e*(a+w),h+.1),at(s,e*(a+w),zb),at(s,x,zb),c,18,[0,h,w,zb])
}
// road-side lamp on a bent arm: pole, arm, shade, lens, halo, light on everything near it
function roadLamp(s,e,x,h=7.6,c=ORANGE,reach=1.7,I=1.25){
 const {post,lamp,glow}=K;post(at(s,e*x),at(s,e*x,h),.1,STEEL,7,.06);post(at(s,e*x,h),at(s,e*(x-reach),h+.3),.04,STEEL,5);post(at(s,e*x,0),at(s,e*x,.7),.16,ASH,7,.13);
 const o=at(s,e*(x-reach),h+.2);post(at(s,e*(x-reach)-.3*0,h+.1),at(s,e*(x-reach),h+.2),.17,mul(c,1.35),7,.15,7);post(at(s,e*(x-reach),h+.2),at(s,e*(x-reach),h+.44),.26,ASH,7,.05);
 glow(add(o,[0,0,-.12]),c,2.3,420);lamp(add(o,[0,0,-.4]),c,I,21)
}
// old-fashioned lantern on a short column
function lantern(F,u,v,h=3.5,I=1,R=13){
 const {post,lamp,glow}=K,dk=[.07,.085,.08];post(F(u,v,0),F(u,v,.35),.2,dk,8,.15);post(F(u,v,.35),F(u,v,h),.07,dk,7,.05);post(F(u,v,h),F(u,v,h+.1),.2,dk,6,.2);
 post(F(u,v,h+.1),F(u,v,h+.55),.13,[1.35,1.02,.6],6,.2,7);for(let i=0;i<6;i++){const a=i*PI/3;post(F(u+.14*cos(a),v+.14*sin(a),h+.1),F(u+.21*cos(a),v+.21*sin(a),h+.55),.014,dk,3)}
 post(F(u,v,h+.55),F(u,v,h+.85),.28,dk,6,.02);const o=F(u,v,h+.34);glow(o,WARM,1.5,260);lamp(F(u,v,h),[1,.66,.32],I,R)
}
const CARD={red:[.01,0,.46,1],fir:[.57,0,.92,.609],fern:[.48,.61,.99,1]};
function treeCard(x,y,z,h,kind,col,cross=true,ang=rnd()*PI,k=2){const w=h*(kind==='red'?.35:kind==='fir'?.42:1.0)*.5*(kind==='fern'?1.1:1),o=[x,y,z];
 for(const a of cross?[ang,ang+PI/2]:[ang]){const u=[cos(a)*w,sin(a)*w,0],v=[0,0,h];K.q(add(sub(o,u),v),add(add(o,u),v),add(o,u),sub(o,u),col,k,CARD[kind])}}
function trunk(x,y,z,h,r,lean=0){K.post([x,y,z-.8],[x+lean,y+lean*.4,z+h*.12],r*1.45,[.28,.205,.199],11,r,3);K.post([x+lean,y+lean*.4,z+h*.12],[x+lean*2.4,y+lean,z+h],r,[.28,.205,.199],11,r*.55,3)}

function buildPass(){
 const {q,q4,tri,post,box,frame,frameAt,lamp,glow,group,put}=K;
 // ----- the Academy steps and forecourt: as in the opening shots -----
 group({to:420},()=>{
  academyGrounds(q,post,(p,c,r=1)=>{glow(p,c,r*.85,220);lamp(p,c,.5,11)});
  const tan=[.35,.27,.206];
  for(const e of [-1,1])for(let j=-32;j<13;j+=4){
   const r=12+1.74*sin(j*e)+max(0,-j-8)*1.34,fol=[.43,.52,.53];
   q(at(j,11*e,-.12),at(j+4,11*e,-.12),at(j+4,11*e,.62),at(j,11*e,.62),[.18,.18,.19],8);post(at(j,11*e,.64),at(j+4,11*e,.64),.13,STEEL,5);
   post(at(j,11*e),at(j,11*e,.83),.3,ASH,5);post(at(j,11*e,.83),at(j,11*e,.94),.36,STEEL,5);
   post(at(j,r*e,-.2),at(j,r*e,23),.8,[.31,.24,.22],11,.47,3);
   for(const i of [0,1,2]){const x=e*([10,16,24][i]+max(0,-j-4)*1.83),w=[2.2,9,15][i],z=[2.35,23,35][i],y=j+i*.83;q(at(y-w,x,z),at(y+w,x,z),at(y+w,x,-.16),at(y-w,x,-.16),fol,2,i===0?CARD.fern:CARD.red)}}
  for(const e of [-1,1])for(const s of [-12,0,12]){const x=e*6.55,h=3.6;
   for(const [z,H,r,rr,C] of [[0,.18,.31,.31,ASH],[.18,.36,.29,.2,tan],[.36,1.09,.19,.153,ASH],[1.09,1.18,.2,.2,tan],[1.18,1.35,.2,.09,ASH],[h-.18,h-.026,.09,.235,ASH]])post(at(s,x,z),at(s,x,H),r,C,8,rr);
   post(at(s,x),at(s,x,h),.096,STEEL,7,.055);post(at(s,x,h-.026),at(s,x,h+.36),.169,[1,.92,.714],6,.24,7);post(at(s,x,h+.36),at(s,x,h+.56),.27,ASH,6,.03);
   glow(at(s,x,h+.2),ORANGE,1.3);lamp(at(s,x,h),ORANGE,1,14)}
 });
 // ----- the drive: lawns, lanterns, hedges, dormitories across the grass -----
 group({to:620},()=>{
  const lawn=[.07,.115,.062],wall=[.5,.47,.42];
  for(const e of [-1,1]){
   for(let s=-4;s<A.gate+44;s+=4){
    const X=x=>at(s,e*x),Y=x=>at(s+4,e*x),a0=s<20?11.3:paved(s),a1=s<16?11.3:paved(s+4),z=d=>1.4*sm(20,70,d)+(vn(s*.03+e*7,d*.05)-.5)*1.6*sm(14,40,d);
    let prev=[a0,a1];for(const d of [7.4,14,24,38,58,90]){if(d<prev[0])continue;const n=prev[0]<7.4?0:z(prev[0]),m=z(d);
     q(add(X(prev[0]),[0,0,n-.02]),add(Y(prev[1]),[0,0,n-.02]),add(Y(d),[0,0,m-.02]),add(X(d),[0,0,m-.02]),prev[0]<7.4?[.2,.19,.175]:lawn,prev[0]<7.4?5:19,[prev[0],s,d,s+4]);prev=[d,d]}
    if(s>=16){// pale kerb setts
     q(at(s,e*6.05,.1),at(s+4,e*6.05,.1),at(s+4,e*6.35,.1),at(s,e*6.35,.1),wall,18,[s,0,s+4,.3]);q(at(s,e*6.05,.1),at(s+4,e*6.05,.1),at(s+4,e*6.05,-.02),at(s,e*6.05,-.02),wall,18,[s,.1,s+4,0])}
   }
   // clipped hedge, then lanterns along it
   for(let s=20;s<A.gate-12;s+=6){const F=frame(s,e*8.7);if(s%30!==26&&s%30!==2)box(F,-.55,0,-.1,.55,5.7,1.05,[.055,.085,.05],19,[0,0,1,1],[.075,.11,.065])}
   for(let s=e>0?38:26;s<A.gate-8;s+=24)lantern(frame(s,e*7.15),0,0,3.5,1.15,15);
   // specimen trees on the grass
   for(let i=0;i<26;i++){const s=26+hsh(i,e*3+9)*(A.gate-30),x=e*(17+hsh(i,21+e)*62),p=at(s,x),big=hsh(i,33+e)<.55,h=big?24+hsh(i,4)*17:10+hsh(i,5)*8;
    if(e>0&&s>70&&s<215&&abs(x)>26)continue;if(e<0&&s>170&&s<300&&abs(x)>28)continue;
    if(big)trunk(p[0],p[1],p[2],h*.8,.55+hsh(i,6)*.5);treeCard(p[0],p[1],p[2]-.6,h,big?'red':'fir',mul([.42,.54,.56],.75+.4*hsh(i,8)))}
  }
  // two dormitories and a chapel, windows lit
  const stone=[.545,.47,.383],slate=[.094,.121,.173],t3=tile(3);
  const hallBlock=(s,x,n,floors,turn)=>{const o=at(s,x),F=frameAt([o[0],o[1],o[2]+1.1],heading(s)+turn),W=5.4;
   for(let i=0;i<n;i++)for(let j=0;j<floors;j++){const u=(i-n/2)*W,z=j*3.82,k=hsh(i*3+s,j*7)<.6?1.02:.5;for(const v of [0,11]){q(F(u,v,z+3.82),F(u+W,v,z+3.82),F(u+W,v,z),F(u,v,z),[k,k*.97,k*.95],9,t3)}}
   const a=-n/2*W,b=n/2*W,h=floors*3.82;for(const u of [a,b])q(F(u,0,h),F(u,11,h),F(u,11,0),F(u,0,0),[.5,.48,.47],9,t3);
   for(const [z,d,t] of [[-1.5,.16,1.6],[3.78,.1,.14],[h-.1,.3,.34]])box(F,a-d,-d,z,b+d,11+d,z+t,stone,5);
   q(F(a-.5,-.5,h+.2),F(b+.5,-.5,h+.2),F(b-2,5.5,h+4.6),F(a+2,5.5,h+4.6),slate,5,[0,0,6,2]);q(F(a-.5,11.5,h+.2),F(b+.5,11.5,h+.2),F(b-2,5.5,h+4.6),F(a+2,5.5,h+4.6),slate,5,[0,0,6,2]);
   for(const u of [a,b]){const t=u===a?1:-1;tri(F(u-t*.5,-.5,h+.2),F(u-t*.5,11.5,h+.2),F(u+t*2,5.5,h+4.6),[0,0],[1,0],[.5,1],mul(slate,.8),5)}
   for(let i=1;i<n;i+=3){const u=(i-n/2)*W;box(F,u-.5,4.6,h+2,u+.5,6,h+6.2,[.29,.126,.091],18,[0,4,1,0])}
   for(let i=0;i<n;i+=2){const u=(i+.5-n/2)*W;lamp(F(u,-2.5,2.6),[1,.6,.26],.8,11);}
   const u0=(floor(n/2)+.5-n/2)*W;q(F(u0-2.7,-.16,3.82),F(u0+2.7,-.16,3.82),F(u0+2.7,-.16,-.2),F(u0-2.7,-.16,-.2),[1.05,1,.95],9,tile(4));glow(F(u0-2.3,-.6,1.9),WARM,1.3,260);glow(F(u0+2.3,-.6,1.9),WARM,1.3,260)};
  hallBlock(140,44,11,3,-PI/2);hallBlock(235,-50,8,3,PI/2);
  {// chapel: nave, steep roof, small spire, tall lit window toward the road
   const o=at(318,40),F=frameAt([o[0],o[1],o[2]+.8],heading(318)-PI/2);
   box(F,-5,0,-1,5,22,7,[.5,.46,.4],18,[0,8,10,0]);for(const e of [-1,1])q(F(e*5.5,-.5,6.8),F(e*5.5,22.5,6.8),F(0,22.5,14),F(0,-.5,14),slate,5,[0,0,6,3]);
   tri(F(-5,0,7),F(5,0,7),F(0,0,13.6),[0,7],[10,7],[5,13.6],[.5,.46,.4],18);
   for(let i=0;i<7;i++){const a=-1.5+i*.5,h=i===3?9.6:9.6-abs(i-3)*.75;q(F(a-.2,-.1,h-1),F(a+.2,-.1,h-1),F(a+.2,-.1,3.2),F(a-.2,-.1,3.2),mul([1,.62,.28],.8+.35*hsh(i,2)),7,[.3,.2,.7,.8])}
   lamp(F(0,-5,3),[1,.62,.28],1.4,15);glow(F(0,-1,5.6),[1,.6,.26],4.6,320);
   box(F,-8.6,1,-1,-5,4.6,13,[.5,.46,.4],18,[0,14,3.6,0]);for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){const c=[[-8.8,.8],[-4.8,.8],[-4.8,4.8],[-8.8,4.8]];tri(F(...c[a],13),F(...c[b],13),F(-6.8,2.8,23),[0,0],[1,0],[.5,2],slate,5)}}
  // ----- the gates -----
  const g=A.gate;
  for(const e of [-1,1]){
   const F=frame(g,e*7.6);box(F,-1.1,-1.1,-.4,1.1,1.1,4.3,wall,18,[0,4.7,2.2,0]);box(F,-1.35,-1.35,4.3,1.35,1.35,4.62,mul(wall,1.2),18,[0,.3,2.7,0]);box(F,-.9,-.9,4.62,.9,.9,4.95,wall,18,[0,.3,1.8,0]);
   for(const [z0,z1,r0,r1] of [[4.95,5.3,.5,.32],[5.3,5.42,.5,.5]])post(F(0,0,z0),F(0,0,z1),r0,[.1,.1,.1],8,r1);post(F(0,0,5.42),F(0,0,6.35),.34,[1.35,1,.58],8,.46,7);post(F(0,0,6.35),F(0,0,6.95),.62,[.07,.08,.08],8,.03);
   glow(F(0,0,5.9),WARM,2.7,420);lamp(F(-e*1.6,-1.8,5.6),[1,.66,.32],2.1,19);lamp(F(-e*1.6,1.9,5.6),[1,.66,.32],1.6,17);
   const G=frame(g,e*6.35);q(G(-.2*e-.95,-1.16,3.1),G(-.2*e+.95+e*1.25,-1.16,3.1),G(-.2*e+.95+e*1.25,-1.16,2.45),G(-.2*e-.95,-1.16,2.45),[1,1,1],6,rowUV(8));
   // curved wing wall and railings
   for(let i=0;i<9;i++){const u=j=>8.7+j*2.6,v=j=>-.045*j*j,a=at(g+v(i),e*u(i)),b=at(g+v(i+1),e*u(i+1)),z=.95;
    q(add(a,[0,0,z]),add(b,[0,0,z]),add(b,[0,0,-.6]),add(a,[0,0,-.6]),wall,18,[i*2.6,z,i*2.6+2.6,-.6]);post(add(a,[0,0,z+.06]),add(b,[0,0,z+.06]),.16,mul(wall,1.2),5);
    for(let j=0;j<9;j++){const p=lerp(a,b,j/9);post(add(p,[0,0,z]),add(p,[0,0,2.35]),.022,[.05,.055,.055],4);post(add(p,[0,0,2.35]),add(p,[0,0,2.6]),.05,[.45,.33,.14],4,.005)}for(const h of [1.2,2.2])post(add(a,[0,0,h]),add(b,[0,0,h]),.025,[.05,.055,.055],4)}
   // open iron leaf, folded back along the drive
   const L=j=>at(g+1.2+j,e*(6.15+j*.14)),iron=[.055,.06,.06];for(let j=0;j<=4.2;j+=.3){const h=3.0+.9*sin(j/4.2*PI*.5);post(add(L(j),[0,0,.15]),add(L(j),[0,0,h]),.025,iron,4);post(add(L(j),[0,0,h]),add(L(j),[0,0,h+.25]),.055,[.5,.36,.15],4,.005);if(j)for(const z of [.3,1.5,2.7])post(add(L(j-.3),[0,0,z]),add(L(j),[0,0,z]),.028,iron,4)}
  }
 });
 // ----- terrain around the pass -----
 const T=6,tiles=new Map(),V=new Map();
 for(let s=A.pass-16;s<3470;s+=4){const p=at(s);for(let i=floor((p[0]-112)/T);i<=(p[0]+112)/T;i++)for(let j=floor((p[1]-112)/T);j<=(p[1]+112)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<112)tiles.set(i*65536+j,[i,j])}
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){const x=i*T+(hsh(i,j)-.5)*2.6,y=j*T+(hsh(j,i)-.5)*2.6;v=[x,y,ground(x,y)];if(gS<A.pass+6&&gNear<30)v[2]-=3;V.set(k,v)}return v};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/16)*4096+floor(j/16);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 group({from:250,to:3700},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1);if(min(a[2],b[2],c[2],d[2])<-900)continue;q(a,b,c,d,mul([1,1,1],.82+.3*hsh(i*3,j)),14)}put()}});
 // ----- road edges, rails, reflectors, forest -----
 const layby=(s,e)=>e<0&&s>=2142&&s<2270,cut=s=>s>=A.cutA&&s<A.cutB,crk=s=>s>=A.crkA&&s<A.crkB,
  hairOut=(s,e)=>e>0&&(s>=1180&&s<1316||s>=2430&&s<2566)||e<0&&s>=1810&&s<1946;
 for(let s=A.pass;s<3600;s+=4){
  if(s%48===0)put();
  for(const e of [-1,1]){
   const x0=6.2,lb=layby(s,e),b=s+4;
   if(!crk(s)&&!cut(s)&&!lb&&s<3560){const O=t=>{const p=at(t,e*11);p[2]=min(ground(p[0],p[1]),p[2]+1.4)-.12;return p};
    q(at(s,e*x0,-.015),at(b,e*x0,-.015),at(b,e*7.4,-.06),at(s,e*7.4,-.06),[.115,.11,.1],5,[0,s*.3,.4,b*.3]);q(at(s,e*7.4,-.06),at(b,e*7.4,-.06),O(b),O(s),[.62,.74,.66],14)}
   if(s%4===0&&!crk(s)&&!lb&&!hairOut(s,e)&&s>A.pass+8)steelRail(s,e,5.63);
   if(s%12===0){const g=s%24?[1,.62,.16]:[.9,.9,.85];if(!lb&&!hairOut(s,e)&&!crk(s)){post(at(s,e*5.63,.68),at(s,e*5.63,1.09),.04,ASH,4);post(at(s,e*5.63,.95),at(s,e*5.63,1.09),.05,e<0?[1,.62,.2]:[.9,.95,1],4,.05,7);glow(at(s,e*5.6,1.02),e<0?[.5,.3,.1]:[.4,.42,.45],.16,95)}}
   if(s%8===0)for(const x of [-.11,.11,4.72,-4.72]){const a=at(s,x,.012),h=heading(s),f=[sin(h)*.09,cos(h)*.09,.02],r=[cos(h)*.1,-sin(h)*.1,0];if(e>0)q(a,add(a,r),add(add(a,r),f),add(a,f),abs(x)<1?[1.1,.75,.2]:[.9,.9,.8],7)}
   // chevrons on the outside of bends
   const turn=heading(s+12)-heading(s);
   if(s%12===0&&e*turn<-.1&&!crk(s)&&s>A.pass){const p=e*(hairOut(s,e)?6.6:5.9),F=frame(s,p),z=hairOut(s,e)?1.35:1.0;q(F(-.5,0,z+1),F(.5,0,z+1),F(.5,0,z),F(-.5,0,z),[1.05,.95,.8],6,tileUV(6,e>0?0:1));post(F(0,.04,-.3),F(0,.04,z+.95),.035,STEEL,4);lamp(F(0,-1.4,z+.6),[1,.75,.4],.35,4)}
  }
 }
 put();
 // stone walls on the hairpins
 for(const [a,b,x] of [[1180,1318,5.75],[1810,1948,-5.75],[2430,2568,5.75]])parapet(a,b,x,.85,.5,[.46,.43,.4],-.8);
 put();
 const LS=[];for(const [a,b] of [[464,570],[1172,1330],[1802,1960],[2136,2280],[2424,2580],[3392,3600]])for(let s=a;s<=b;s+=36)LS.push(s);
 for(const s of LS)for(const e of [-1,1])if((s/36|0)%2===(e>0?0:1)||s>3380)roadLamp(s,e,e<0&&s>2130&&s<2290?6.6:6.25);
 // trees
 const open=(s,e)=>e<0&&(s>560&&s<1180||s>1840&&s<2420)||e>0&&(s>1205&&s<1400||s>1560&&s<1830||s>2455&&s<2640);
 const viewy=(s,e)=>e>0&&(s>1195&&s<1300||s>2445&&s<2550)||e<0&&(s>1825&&s<1935||s>2120&&s<2300||s>1060&&s<1180);
 const put1=(s,x,jj,e)=>{
  const p=at(s,x),z=ground(p[0],p[1]);if(gNear<abs(x)*.72-.4||gNear<7.2)return;
  if(abs(gS-1730)<19&&gNear<60||z<-900)return;
  if(jj===0){treeCard(p[0],p[1],z-.15,.7+rnd()*1.5,'fern',mul([.5,.63,.6],.65+rnd()*.42),false,-heading(s)+(rnd()-.5)*.8);return}
  let h=jj===1?20+rnd()*26:7+rnd()*15;const top=at(s)[2]+(viewy(s,e)?-1.5:open(s,e)?13:99)-z;
  if(h>top){if(top<6)return;if(jj===1){jj=2}h=min(h,top)}
  const w=h*(jj===1?.18:.21);if(gNear-w<5.2)return;
  treeCard(p[0],p[1],z-1.6,h,jj===1?'red':'fir',mul([.41,.53,.58],.65+rnd()*.42),jj===1);
 };
 for(let s=A.pass+8;s<3556;s+=2){
  if(s%40===0)put();
  for(const e of [-1,1]){
   if(cut(s)||crk(s)){for(let i=0;i<(cut(s)?1:0);i++)put1(s+rnd()*2,e*(24+rnd()*24),1+floor(rnd()*2),e);continue}
   if(layby(s,e)){if(s%6===0)put1(s,e*(30+rnd()*30),2,e);continue}
   const giants=s>2640&&s<3330;
   if(rnd()<(open(s,e)?.12:.5)&&!viewy(s,e)){const u=8.3+rnd()*5,r=(giants?.8:.35)+rnd()*(giants?1.5:.88),j=s+rnd()*2,p=at(j,e*(u+r)),z=ground(p[0],p[1]);if(gNear>u-1)trunk(p[0],p[1],z,24+rnd()*12,r,(rnd()-.5)*.5)}
   if(!hairOut(s,e))put1(s+rnd()*2,e*(7.2+rnd()*2.6),0,e);put1(s+rnd()*2,e*(11+rnd()*9),0,e);
   put1(s+rnd()*2,e*(12+rnd()*25),1,e);put1(s+rnd()*2,e*(11+rnd()*27),2,e);if(s%4===0){put1(s+rnd()*2,e*(36+rnd()*55),1,e);put1(s+rnd()*2,e*(34+rnd()*60),2,e)}
  }
 }
 put();
 cutting();creekBridge();lookout();giants();junction();vista();
}
// Raven Cut: rock walls leaning over the road, bolts and netting posts, seeps of water, a fallen-rock shelf
function cutting(){
 const {q,post,glow,lamp}=K,a=A.cutA-14,b=A.cutB+14;
 for(const e of [-1,1]){
  const H=s=>17*sm(a,a+26,s)*(1-sm(b-26,b,s)),P=(s,j)=>{const h=H(s),t=j/7,n=(vn(s*.13+e*5,j*.55)-.5)*3.6+(vn(s*.42,j*1.3+e)-.5)*1.4;
   const x=6.9+(j===0?0:.5+n*sm(0,.2,t)+t*t*5.4+(1-h/17)*t*6),z=t*h*(1+.16*(vn(s*.09,e*3+4)-.5));return at(s+(j?(hsh(floor(s),j+e*9)-.5)*1.4:0),e*max(6.75,x),z-.2)};
  for(let s=a;s<b;s+=3){for(let j=0;j<7;j++)q(P(s,j),P(s+3,j),P(s+3,j+1),P(s,j+1),mul([.95,.9,.85],.75+.45*hsh(s,j)),10);
   const p=P(s,7),r=P(s+3,7),o=at(s,e*38),o2=at(s+3,e*38);o[2]=ground(o[0],o[1])-.4;o2[2]=ground(o2[0],o2[1])-.4;q(p,r,o2,o,[.9,.9,.9],14);
   q(at(s,e*6.2,-.02),at(s+3,e*6.2,-.02),at(s+3,e*7.2,-.12),at(s,e*7.2,-.12),[.1,.1,.1],5);
   if(hsh(s,e+3)<.5){const t=P(s,7),h=9+hsh(s,7)*13;treeCard(t[0],t[1],t[2]-1,h,hsh(s,8)<.5?'red':'fir',[.34,.45,.5])}
   if(hsh(s,e+6)<.3){const t=P(s,3);treeCard(t[0],t[1],t[2]-.5,1.6,'fern',[.4,.52,.46],false,-heading(s)+PI/2)}}
  for(let s=A.cutA;s<A.cutB;s+=4)if(s%4===1||true){const c=s-(s%4);}
 }
 for(const [s,e] of [[A.cutA+20,-1],[A.cutA+80,1]]){const o=at(s,e*6.6);lamp(add(o,[0,0,2.2]),ORANGE,1.5,17);glow(add(o,[0,0,2.2]),ORANGE,1.2,220);post(o,add(o,[0,0,2.1]),.06,ASH,5)}
 K.put()
}
// Widow Creek: three-arch stone bridge, waterfall upstream, white water below
function creekBridge(){
 const {q,q4,post,frame,lamp,glow}=K,a=A.crkA-6,b=A.crkB+6,st=[.5,.46,.41];
 for(const x of [-5.75,5.75])parapet(a,b,x,.95,.5,st,-.5);
 for(const e of [-1,1]){
  q(at(a,e*6.2),at(b,e*6.2),at(b,e*5.6),at(a,e*5.6),[.2,.2,.2],5);
  // spandrel with three openings: columns of quads from the arch line up to the deck
  const span=(b-a)/3,crown=s=>{const t=((s-a)%span)/span*2-1;return -2.2-11*(1-sqrt(max(0,1-t*t*1.04)))};
  for(let s=a;s<b;s+=1){const z0=crown(s+.01),z1=crown(min(s+1,b)-.01);q4(at(s,e*6.35,-.2),at(s+1,e*6.35,-.2),at(s+1,e*6.35,z1),at(s,e*6.35,z0),[s,-.2],[s+1,-.2],[s+1,z1],[s,z0],st,18);
   if(e>0)q(at(s,-6.35,z0),at(s+1,-6.35,z1),at(s+1,6.35,z1),at(s,6.35,z0),mul(st,.55),18,[0,s,12,s+1])}
  for(let i=1;i<3;i++){const F=frame(a+i*span,e*6.7);K.box(F,-.8,-1.7,-19,.8,1.7,-1.4,st,18,[0,18,3,0])}
  for(const i of [0,1,2,3]){const s=a+i*span,F=frame(s,e*6.0);K.box(F,-.5,-.5,-.4,.5,.5,1.55,st,18,[0,2,1,0]);if(i===1||i===2||e>0)lantern(F,0,0,1.5+.05,1.2,15)}
 }
 // the stream: pool, rapids, and the fall on the uphill side
 const mid=1730,z=u=>{const p=at(mid,u);return ground(p[0],p[1])+.35};
 for(let u=-30;u<70;u+=5){const w=3.6+sin(u)*.8;q(add(at(mid-w,u),[0,0,0]).map((v,i)=>i<2?v:z(u)),at(mid+w,u).map((v,i)=>i<2?v:z(u)),at(mid+w,u+5).map((v,i)=>i<2?v:z(u+5)),at(mid-w,u+5).map((v,i)=>i<2?v:z(u+5)),[.1,.13,.17],5,[0,u*.2,1,u*.2+1]);
  q(at(mid-w,u).map((v,i)=>i<2?v:z(u)+.1),at(mid+w,u).map((v,i)=>i<2?v:z(u)+.1),at(mid+w,u+5).map((v,i)=>i<2?v:z(u+5)+.1),at(mid-w,u+5).map((v,i)=>i<2?v:z(u+5)+.1),[.1,.13,.18],103,[0,u*.3,1,u*.3+1.5])}
 const base=z(-31),F=(u,v,h)=>{const p=at(mid+v,u);return [p[0],p[1],base+h]};
 for(let i=0;i<9;i++)for(let j=0;j<5;j++){const X=k=>(k-4.5)*6,R=(k,l)=>F(-34-l*2.4+(abs(k-4.5)<1.2?2.2:0)-(vn(k*.9,l)-.5)*5,X(k)+(hsh(k,l)-.5)*2,l*5.2-1+(hsh(l,k)-.5)*1.4);q(R(i,j),R(i+1,j),R(i+1,j+1),R(i,j+1),mul([.8,.82,.88],.7+.4*hsh(i,j)),10)}
 for(const [w,o,c] of [[2.4,0,.34],[1.5,-.5,.3],[3.2,.35,.16]])q(F(-41+o,-w,23),F(-41+o,w,23),F(-33.2+o,w*1.25,0),F(-33.2+o,-w*1.25,0),[c*.8,c*.95,c*1.15],103,[0,0,1,4]);
 for(let i=0;i<3;i++)q(F(-31+i*3,-9,6),F(-31+i*3,9,6),F(-31+i*3,9,-.5),F(-31+i*3,-9,-.5),[.09,.11,.14],101,[0,1,1,0]);
 lamp(F(-27,0,5),[.5,.7,1],1.5,26);K.put()
}
// Lantern Point: gravel lay-by, stone wall, board, coin telescopes, two parked cars, the whole bay below
function lookout(){
 const {q,post,frame,box,lamp,glow}=K,a=2140,b=2272,W=s=>6.2+11*sm(a,a+26,s)*(1-sm(b-26,b,s));
 for(let s=a-2;s<b+2;s+=3){q(at(s,-6.2,-.01),at(s+3,-6.2,-.01),at(s+3,-W(s+3)-.5,-.05),at(s,-W(s)-.5,-.05),[.17,.16,.145],5,[0,s*.3,2,s*.3+1]);
  const p=at(s,-W(s)-.9,.95),r=at(s+3,-W(s+3)-.9,.95),d=v=>sub(v,[0,0,2.4]),c=[.5,.46,.4];q(p,r,d(r),d(p),c,18,[s,.95,s+3,-1.4]);const o=at(s,-W(s)-.4,.95),o2=at(s+3,-W(s+3)-.4,.95);q(o,o2,sub(o2,[0,0,1.1]),sub(o,[0,0,1.1]),c,18,[s,.95,s+3,-.15]);q(p,r,o2,o,mul(c,1.25),18,[s,0,s+3,.5]);
  // land below the wall
  const g=t=>{const v=at(t,-27);v[2]=ground(v[0],v[1])-.3;return v};q(d(p),d(r),g(s+3),g(s),[.9,.9,.9],14)}
 q(at(a+8,-6.15,.03),at(b-8,-6.15,.03),at(b-8,-6.3,.03),at(a+8,-6.3,.03),[.6,.6,.58],7);
 for(const s of [2176,2196,2216]){const F=frame(s,-16.6);post(F(0,0,-.1),F(0,0,1.15),.09,[.2,.27,.3],8,.07);post(F(.35,0,1.32),F(-.4,0,1.42),.15,[.25,.34,.38],8,.19);post(F(0,0,1.1),F(0,0,1.32),.12,[.25,.34,.38],8)}
 for(const s of [2168,2232]){const F=frame(s,-15.4);lantern(F,0,0,3.4,1.2,16)}
 {const F=frame(2150,-9.2);for(const u of [-1.5,1.5])post(F(u,0,-.2),F(u,0,2.5),.1,[.2,.14,.1],6);q(F(-1.9,-.12,2.35),F(1.9,-.12,2.35),F(1.9,-.12,1.5),F(-1.9,-.12,1.5),[1,1,1],6,rowUV(9));lamp(F(0,-2.2,2.6),WARM,1.1,7)}
 {const F=frame(2208,-15.2);box(F,-.3,-1.1,.38,.3,1.1,.47,[.25,.18,.12],8);for(const v of [-.8,.8])box(F,-.25,v-.07,-.1,.25,v+.07,.4,[.3,.3,.3],18)}
 PARKED.push({mesh:'suv',paint:'navy',s:2186,x:-12.4,turn:-.95},{mesh:'sedan',paint:'silver',s:2224,x:-12.2,turn:-1.1});
 K.put()
}
// The Giants: the road threads old-growth trunks; one has come down across it; ranger cabin; mist
function giants(){
 const {q,post,frame,box,lamp,glow,tri}=K;
 const big=(s,x,r,h=46)=>{const p=at(s,x),z=ground(p[0],p[1]);
  for(let i=0;i<9;i++){const a=i*TAU/9+hsh(i,s),R=r*(1.5+.5*hsh(i,s+1));K.post([p[0]+cos(a)*R,p[1]+sin(a)*R,z-.9],[p[0]+cos(a)*r*.62,p[1]+sin(a)*r*.62,z+r*2.1],r*.42,[.33,.235,.21],7,r*.2,3)}
  K.post([p[0],p[1],z-1],[p[0],p[1],z+r*2.2],r*1.22,[.34,.24,.215],16,r,3);K.post([p[0],p[1],z+r*2.2],[p[0],p[1],z+h],r,[.32,.225,.205],16,r*.6,3);
  for(const [h0,H] of [[h*.38,26],[h*.55,24]])treeCard(p[0],p[1],z+h0,H,'red',[.36,.47,.5])};
 for(const [s,x,r] of [[2652,10.8,2.3],[2668,-11.6,2.8],[2702,-10.4,2.1],[2716,11.8,3.0],[2752,12.2,2.4],[2806,10.2,2.0],[2822,-11.2,2.9],[2862,11.9,3.1],[2884,-10.5,2.2],[2926,-12.6,2.7],[2932,11.2,2.4],[3000,-11.6,2.9],[3008,11.6,3.0],[3052,10.7,2.2],[3078,-11.9,2.8],[3124,-10.8,2.3],[3140,12.4,3.1],[3196,-12.2,2.7],[3204,11.0,2.3],[3262,-11,2.6],[3290,11.8,2.8]])big(s,x,r);
 {// the fallen one: root plate on the left bank, broken top on the right, sawn cradle of stone under it
  const s=A.fallen,L=at(s-5,-17),R=at(s+7,21);L[2]=at(s)[2]+8.1;R[2]=at(s)[2]+6.3;const d=unit(sub(R,L)),g0=ground(L[0],L[1]),gz=gNear;
  K.post(sub(L,mul(d,3)),R,1.75,[.36,.25,.22],18,1.35,3);K.post(R,add(R,mul(d,14)),1.35,[.34,.24,.21],14,.9,3);
  // moss along the top
  for(let i=0;i<14;i++){const p=lerp(L,R,(i+.5)/14);treeCard(p[0],p[1],p[2]+1.1,1.1+hsh(i,5),'fern',[.42,.6,.46],true,hsh(i,2)*3)}
  for(let i=0;i<15;i++){const a=i*TAU/15,r=3.1+1.6*hsh(i,9),u=unit(cross(d,up)),c=sub(L,mul(d,3)),e=add(add(c,mul(u,cos(a)*r)),[0,0,sin(a)*r]);K.post(add(c,mul(sub(e,c),.2)),sub(e,mul(d,1.2*hsh(i,4))),.5,[.25,.18,.15],6,.08,3)}
  for(const [s1,x] of [[s-3.6,-8.6],[s+4,9.6]]){const F=frame(s1,x);box(F,-1.3,-1.4,-1.5,1.3,1.4,x<0?6.1:5.4,[.44,.41,.37],18,[0,7,2.6,0])}
  const C=frame(s-2.6,0);// clearance plate hung on the trunk
  q(C(-1.2,0,6.35),C(1.2,0,6.35),C(1.2,0,5.6),C(-1.2,0,5.6),[1,.8,.25],7,[.3,.3,.7,.7]);q(C(-1.1,-.02,6.28),C(1.1,-.02,6.28),C(1.1,-.02,5.67),C(-1.1,-.02,5.67),[.06,.05,.03],20);
  for(const u of [-.8,-.4,0,.4,.8])q(C(u-.12,-.04,6.16),C(u+.12,-.04,6.16),C(u+.02,-.04,5.8),C(u-.22,-.04,5.8),[1,.8,.25],7,[.3,.3,.7,.7]);
  lamp(C(-5.6,-3,3),WARM,1.7,17);glow(C(-6.1,-1.2,1.2),WARM,.9,200);lamp(C(5.6,-3,3),WARM,1.7,17);glow(C(6.1,-1.2,1.2),WARM,.9,200)}
 {// ranger cabin with a lit porch
  const s=2772,o=at(s,-24);o[2]=ground(o[0],o[1]);const F=frameAtZ(o,heading(s)+PI/2+.15),log=[.2,.125,.08];
  box(F,-5,0,-2,5,7,3,log,8,[0,0,1,1]);for(const z of [0,.5,1,1.5,2,2.5])for(const v of [-.04])post(F(-5.2,v,z+.2),F(5.2,v,z+.2),.22,mul(log,1.3),6,.22,3);
  for(const e of [-1,1])q(F(-6,3.5+e*4.6,2.7),F(6,3.5+e*4.6,2.7),F(6,3.5,6),F(-6,3.5,6),[.1,.1,.1],5,[0,0,4,2]);
  for(const x of [-3,3]){q(F(x-.8,-.3,2.1),F(x+.8,-.3,2.1),F(x+.8,-.3,.9),F(x-.8,-.3,.9),[1.1,.68,.3],7,[.25,.25,.75,.75]);for(const u of [-.8,0,.8])post(F(x+u,-.33,.85),F(x+u,-.33,2.15),.05,[.1,.06,.04],4);for(const z of [.85,1.5,2.15])post(F(x-.85,-.33,z),F(x+.85,-.33,z),.05,[.1,.06,.04],4)}
  q(F(-.55,-.28,2.1),F(.55,-.28,2.1),F(.55,-.28,0),F(-.55,-.28,0),[.12,.07,.045],8);box(F,-5.5,-2.6,-2,5.5,0,0,log,8);for(const x of [-5,-1.6,1.6,5])post(F(x,-2.4,0),F(x,-2.4,2.6),.11,log,6);q(F(-5.8,-3,2.5),F(5.8,-3,2.5),F(5.8,0,3.1),F(-5.8,0,3.1),[.1,.1,.1],5);
  glow(F(0,-1,2.2),WARM,1.6,230);lamp(F(0,-2,2),[1,.64,.3],2.2,17);lamp(F(0,-8,2),[1,.64,.3],.8,14);box(F,3.4,4.4,3,4.4,5.4,7.4,[.4,.36,.32],18,[0,4,1,0])}
 // mist lying between the trunks
 for(let s=2640;s<3330;s+=13){const e=hsh(s,1)-.5,z=1.6+hsh(s,2)*1.8,c=.035+.03*hsh(s,3);q(at(s,-34+e*10,z+3),at(s,34+e*10,z+3),at(s,34+e*10,-.1),at(s,-34+e*10,-.1),[c,c*1.15,c*1.4],101,[0,1,1,0])}
 K.put()
}
const frameAtZ=(o,h)=>K.frameAt(o,h);
// The drive meets the county road; overhead signs and warning boards down the pass
function junction(){
 const {q,post,frame,lamp,q4}=K;
 const gantry=(s,row,w=8.6)=>{for(const e of [-1,1])post(at(s,e*6.6,-.2),at(s,e*6.6,7),.15,STEEL,7);post(at(s,-6.6,6.8),at(s,6.6,6.8),.13,STEEL,6);post(at(s,-6.6,5.9),at(s,6.6,5.9),.08,STEEL,5);
  q(at(s-.22,-w/2,7.3),at(s-.22,w/2,7.3),at(s-.22,w/2,5.35),at(s-.22,-w/2,5.35),[.95,.98,1],6,rowUV(row));for(const x of [-2.4,2.4]){post(at(s-.2,x,7.45),at(s-1.3,x,7.6),.04,STEEL,4);lamp(at(s-1.3,x,7.5),[1,.95,.8],1.3,4.5)}};
 gantry(A.pass+18,0);gantry(3352,3);
 const board=(s,e,row)=>{const F=frame(s,e*8.4);for(const u of [-1.5,1.5])post(F(u,0,-1),F(u,0,2.7),.06,STEEL,5);q(F(-2,-.1,2.75),F(2,-.1,2.75),F(2,-.1,1.85),F(-2,-.1,1.85),[.95,.98,1],6,rowUV(row));lamp(F(0,-2.5,2.4),WARM,.7,5)};
 board(560,1,1);board(2070,1,2);
 for(const s of [1090,1740,2360]){const F=frame(s,6.5),z=2.35,r=.72,U=tileUV(6,2),[a,b,c,d]=U;q4(F(0,0,z+r),F(r,0,z),F(0,0,z-r),F(-r,0,z),[a,b],[c,b],[c,d],[a,d],[1,.95,.85],6);const V=tileUV(6,3);q(F(-.36,0,1.5),F(.36,0,1.5),F(.36,0,.85),F(-.36,0,.85),[1,.95,.85],6,V);post(F(0,.05,-.4),F(0,.05,3),.04,STEEL,4);lamp(F(0,-1.5,2),WARM,.5,4)}
 K.put()
}
// What you see from the hairpins and Lantern Point: ridges in haze, the bay, the bridge and the city as a field of lights.
// It stands nearer and higher than the real downtown, which is built further down the road.
function vista(){
 const {q,glow,group}=K,L=at(A.look),b=12*PI/180,D=2600,C=[L[0]+sin(b)*D,L[1]+cos(b)*D],z0=-262;
 const P=(u,v,z)=>[C[0]+cos(b)*u+sin(b)*v,C[1]-sin(b)*u+cos(b)*v,z0+z];
 group({from:700,to:2640,far:9000,flat:1},()=>{
  // ridges, far to near
  for(const [v,h,c,f,w] of [[1500,330,[.088,.112,.185],.0011,5200],[700,190,[.077,.098,.164],.0017,4600],[-900,66,[.06,.08,.135],.0031,3600],[-1450,44,[.045,.062,.104],.0043,3000]])for(let u=-w;u<w;u+=90){
   const H=x=>{const y=h*(.35+.85*vn(x*f+v,3))*(.72+.4*vn(x*f*4.1,v)),dip=v<0?1-.8*exp(-((x/900)**2)):v===700?1-.55*exp(-(((x-60)/520)**2)):1;return y*dip};q(P(u,v,H(u)),P(u+90,v,H(u+90)),P(u+90,v,-160),P(u,v,-160),c,20)}
  // the bay
  for(let i=0;i<10;i++){const v=-900+i*110;q(P(-2600,v+110,1),P(2600,v+110,1),P(2600,v,1),P(-2600,v,1),mul([.055,.075,.13],.8+.035*i),20)}
  // towers: dark shapes with their lights as points
  for(let i=0;i<190;i++){const a=hsh(i,50),u=-430+i*5.6+hsh(i,51)*14,v=240+hsh(i,52)*330,dt=exp(-(((u-90)/210)**2)),h=14+a*26+dt*(30+150*hsh(i,53)**2),w=9+hsh(i,54)*11;
   q(P(u-w,v,h),P(u+w,v,h),P(u+w,v,0),P(u-w,v,0),mul([.06,.065,.1],.8+.5*hsh(i,55)),20);
   const n=3+floor(h/11);for(let j=0;j<n;j++)glow(P(u+(hsh(i,j+60)-.5)*1.7*w,v-3,4+hsh(j,i+61)*(h-6)),mul(hsh(i+j,62)<.7?[1,.68,.34]:[.62,.78,1],.34+.4*hsh(j,i+63)),2.1,9e3);
   if(h>110)glow(P(u,v-3,h+6),[1,.12,.06],4,9e3)}
  for(let u=-900;u<1500;u+=26)glow(P(u,205,5),[1,.56,.22],u>-460&&u<720?3.6:2.1,9e3);
  for(let i=0;i<150;i++)glow(P(-1500+hsh(i,70)*3600,620+hsh(i,71)*60,20+hsh(i,72)*70),[.75,.46,.2],1.8,9e3);
  for(let i=0;i<26;i++){const u=-440+i*45;q(P(u-9,60,2),P(u+9,60,2),P(u+16,-560,2),P(u-16,-560,2),mul([.16,.09,.04],.5+.8*hsh(i,75)),102,[-1,0,1,1])}
  // the bridge, end on to the left of downtown
  const x=-560,br=t=>P(mix(x,x-620,t),mix(190,-420,t),0);
  for(let i=0;i<=60;i++){const t=i/60;glow(add(br(t),[0,0,26]),[1,.72,.4],2.2,9e3);const k=t<.22?t/.22:t<.78?abs((t-.5)/.28):(1-t)/.22,h=t<.22||t>.78?28+100*k:32+96*k*k;glow(add(br(t),[0,0,h]),[1,.86,.62],1.8,9e3)}
  for(const t of [.22,.78]){for(let j=0;j<8;j++)glow(add(br(t),[0,0,18+j*16]),[.9,.85,.75],2.6,9e3);glow(add(br(t),[0,0,150]),[1,.1,.05],4.4,9e3);const p=br(t);q([p[0]-7,p[1],p[2]+142],[p[0]+7,p[1],p[2]+142],[p[0]+9,p[1],p[2]],[p[0]-9,p[1],p[2]],[.3,.28,.27],20)}
  for(let i=0;i<12;i++){const p=br(i/12),r=br((i+1)/12);q(add(p,[0,0,27]),add(r,[0,0,27]),add(r,[0,0,22]),add(p,[0,0,22]),[.09,.09,.12],20)}
 })
}
