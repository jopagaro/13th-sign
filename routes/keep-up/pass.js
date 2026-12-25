// ---------- Blackwood Pass: academy drive, terrain, forest, hairpins, creek bridge, lookout, the giants ----------
// How the land lies either side of the road: [s, left, right]. Positive climbs away from the road, negative falls.
const LIE=[[-60,.05,.05],[380,.06,.06],[440,.12,.25],[480,.02,.4],[600,.02,.45],[650,-.45,.6],[1150,-.6,.6],[1205,-.3,-.2],[1245,.1,-.6],[1290,.3,-.65],[1345,.6,-.6],[1390,.8,-.3],[1405,1.1,.9],[1545,1.1,.9],[1562,.6,-.2],[1640,.55,-.5],[1775,.6,-.55],[1830,-.1,-.2],[1875,-.6,.1],[1925,-.65,.3],[1975,-.6,.6],[2110,-.55,.5],[2290,-.55,.45],[2395,-.6,.6],[2450,-.3,-.1],[2495,.1,-.6],[2540,.3,-.65],[2595,.55,-.5],[2700,.3,-.2],[2900,.15,.12],[3200,.12,.15],[3330,.35,.3],[3480,.6,.55],[3700,.8,.8]];
function lie(s){let i=0;while(i<LIE.length-2&&s>LIE[i+1][0])i++;const a=LIE[i],b=LIE[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return [mix(a[1],b[1],q),mix(a[2],b[2],q)]}
const creek=s=>15*exp(-(((s-1730)/15)**2));
const GS=new Map(),GC=40;
for(let s=-56;s<3720;s+=4){const p=at(s),h=heading(s),[l,r]=lie(s),k=floor(p[0]/GC)*4096+floor(p[1]/GC);GS.has(k)||GS.set(k,[]);GS.get(k).push([p[0],p[1],p[2]-creek(s),cos(h),-sin(h),l,r,s])}
// height of the land at a world point, nearest road distance and the s it belongs to
let gNear=0,gS=0,zNear=0;
function ground(x,y){
 const ci=floor(x/GC),cj=floor(y/GC);let W=0,H=0,dn=1e9,zn=0,ln=0;
 for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=GS.get(i*4096+j);if(L)for(const p of L){
  const dx=x-p[0],dy=y-p[1],d=hypot(dx,dy);if(d>135)continue;
  const u=dx*p[3]+dy*p[4],t=sm(-.6,.6,u/(d+1)),sl=mix(p[5],p[6],t),e=max(0,d-9),
   h=p[2]+(sl>0?58*(1-exp(-e*sl/58)):-78*(1-exp(e*sl/78)));
  const w=1/((d*d+30)**2)*(1-sm(90,135,d)+1e-4);W+=w;H+=w*h;if(d<dn){dn=d;zn=p[2];ln=p[7]}}}
 gNear=dn;gS=ln;zNear=zn;if(!W)return -999;
 let h=H/W+(vn(x*.045,y*.045)-.5)*9*sm(14,45,dn)+(vn(x*.19+9,y*.19)-.5)*2.2*sm(10,22,dn);
 return dn<15?mix(zn-.9,mix(zn-.15,h,sm(9,15,dn)),sm(6.5,9.5,dn)):h
}
const rowUV=(i,x0=0,x1=1)=>[x0,i/14,x1,(i+1)/14],tileUV=(i,j)=>[j*228/1024+.002,(i*228+1)/3192,(j+1)*228/1024-.002,((i+1)*228-1)/3192];
function signs(){
 const img=document.createElement('canvas');img.width=1024;img.height=3192;const g=img.getContext('2d'),H=228;
 const panel=(j,a,b,c='#0e5349')=>{const y=j*H;g.fillStyle=c;g.fillRect(0,y,1024,H);g.strokeStyle='#e7ecdf';g.lineWidth=6;g.strokeRect(9,y+9,1006,H-18);g.fillStyle='#fffceb';g.textAlign='center';g.font='bold 84px Arial';g.fillText(a,512,y+104,950);g.font='bold 52px Arial';g.fillText(b,512,y+188,950)};
 panel(0,'Port Aurelia   9','SOUTH   ↓');panel(1,'Blackwood Pass','SUMMIT TO BAY   ·   STEEP GRADE');panel(2,'Lantern Point','VISTA   ↖');panel(3,'Mountain Tunnels','TURN ON HEADLIGHTS');panel(4,'Ascension Bridge','↓          DOWNTOWN          ↓');panel(5,'Downtown   ·   Meridian St','EXIT ONLY   ↘');
 const tile=(i,j,f)=>{g.save();g.translate(j*H,i*H);f();g.restore()};
 // row 6: chevron, hairpin, 20 mph, grade, deer, blank
 for(const j of [0,1])tile(6,j,()=>{g.fillStyle='#ffad17';g.fillRect(0,0,H,H);g.strokeStyle='#171819';g.lineWidth=43;g.beginPath();const m=j?x=>H-x:x=>x;g.moveTo(m(150),14);g.lineTo(m(62),114);g.lineTo(m(150),214);g.stroke()});
 tile(6,2,()=>{g.fillStyle='#ffb21d';g.fillRect(0,0,H,H);g.save();g.translate(114,114);g.rotate(-PI/4);g.strokeStyle='#15161a';g.lineWidth=15;g.strokeStyle='#15161a';g.beginPath();g.moveTo(34,52);g.lineTo(34,-12);g.arc(4,-12,30,0,-PI,true);g.lineTo(-26,26);g.stroke();g.beginPath();g.fillStyle='#15161a';g.moveTo(-50,18);g.lineTo(-2,18);g.lineTo(-26,56);g.fill();g.restore()});
 tile(6,3,()=>{g.fillStyle='#ffb21d';g.fillRect(0,0,H,H);g.strokeStyle='#15161a';g.lineWidth=8;g.strokeRect(10,10,H-20,H-20);g.fillStyle='#15161a';g.textAlign='center';g.font='bold 120px Arial';g.fillText('20',114,130);g.font='bold 48px Arial';g.fillText('MPH',114,194)});
 {const y=12*H;g.fillStyle='#a81a12';g.fillRect(0,y,1024,H);g.fillStyle='#fff3da';g.textAlign='center';g.font='italic bold 128px Georgia';g.fillText('Summit Gas',512,y+128,960);g.font='bold 50px Arial';g.fillText('OPEN  24  HOURS',512,y+196)}
 {const y=13*H;g.fillStyle='#0c0d10';g.fillRect(0,y,1024,H);g.font='bold 62px Arial';[['REGULAR','2.49'],['PLUS','2.59'],['SUPREME','2.69']].forEach(([a,b],i)=>{g.textAlign='left';g.fillStyle='#e9e6da';g.fillText(a,40,y+68+i*70);g.textAlign='right';g.fillStyle='#ffc23a';g.fillText(b,984,y+68+i*70)})}
 // row 7: portal names; 8: academy; 9: lookout board and the cabin sign
 const stone=(i,a,b)=>{const y=i*H;g.fillStyle='#8d867a';g.fillRect(0,y,1024,H);g.strokeStyle='#5f5a52';g.lineWidth=5;g.strokeRect(14,y+14,996,H-28);g.fillStyle='#3a3632';g.textAlign='center';g.font='bold 92px Georgia';g.fillText(a,512,y+112,930);g.font='bold 46px Georgia';g.fillText(b,512,y+184)};
 stone(7,'BLACKWOOD  TUNNEL','—   1936   —');stone(10,'HARBOR  TUNNEL','—   1936   —');
 {const y=8*H;g.fillStyle='#131a17';g.fillRect(0,y,1024,H);g.strokeStyle='#c79a52';g.lineWidth=5;g.strokeRect(16,y+16,992,H-32);g.fillStyle='#e7bd74';g.font='bold 92px Georgia';g.fillText('REDWOOD  ACADEMY',512,y+110,940);g.font='44px Georgia';g.fillText('FOUNDED  MDCCCLXXXVII',512,y+178)}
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
 glow(add(o,[0,0,-.12]),c,3.1,420);lamp(add(o,[0,0,-.4]),c,I,21)
}
// old-fashioned lantern on a short column
function lantern(F,u,v,h=3.5,I=1,R=13){
 const {post,lamp,glow}=K,dk=[.07,.085,.08];post(F(u,v,0),F(u,v,.35),.2,dk,8,.15);post(F(u,v,.35),F(u,v,h),.07,dk,7,.05);post(F(u,v,h),F(u,v,h+.1),.2,dk,6,.2);
 post(F(u,v,h+.1),F(u,v,h+.55),.13,[1.35,1.02,.6],6,.2,7);for(let i=0;i<6;i++){const a=i*PI/3;post(F(u+.14*cos(a),v+.14*sin(a),h+.1),F(u+.21*cos(a),v+.21*sin(a),h+.55),.014,dk,3)}
 post(F(u,v,h+.55),F(u,v,h+.85),.28,dk,6,.02);const o=F(u,v,h+.34);glow(o,WARM,2.1,260);lamp(F(u,v,h),[1,.66,.32],I*1.5,R*1.2)
}
const CARD={red:[.01,0,.46,1],crown:[.01,0,.46,.80],fir:[.57,0,.92,.609],fern:[.48,.61,.99,1]};
function treeCard(x,y,z,h,kind,col,cross=true,ang=rnd()*PI,k=2){const w=h*(kind==='red'?.35:kind==='crown'?.5:kind==='fir'?.42:1.0)*.5*(kind==='fern'?1.1:1),o=[x,y,z];
 for(const a of cross?[ang,ang+PI/2]:[ang]){const u=[cos(a)*w,sin(a)*w,0],v=[0,0,h];K.q(add(sub(o,u),v),add(add(o,u),v),add(o,u),sub(o,u),col,k,CARD[kind])}}
// one tapering skin from below the ground to the top, flared and lobed at the root. Sides n, lobes m
function bole(x,y,z,h,r,c,lean=0,n=11,m=3,flare=1,sink=3.4){
 const ph=hsh(x,y)*6,k=max(1,round(r*1.6)),R=[[-sink,2.05],[.1,1.62],[1.5*flare,1.3],[4.2*flare,1.07],[h*.5,.8],[h,.36]].map(([q,f])=>{const o=[];for(let i=0;i<=n;i++){const a=TAU*i/n,g=r*f*(1+(m>4?.17:.1)*sin(a*m+ph)*sm(5*flare,0,q)),t=lean*max(0,q)/h*2;o.push([x+cos(a)*g+t,y+sin(a)*g+t*.4,z+q])}o.q=q;return o});
 for(let j=0;j<5;j++)for(let i=0;i<n;i++)K.q(R[j+1][i],R[j+1][i+1],R[j][i+1],R[j][i],c,3,[k*i/n,-R[j+1].q/14,k*(i+1)/n,-R[j].q/14])}
function trunk(x,y,z,h,r,lean=0){bole(x,y,z,h,r,[.3,.22,.205],lean)}
// foliage on a bole: two crossed cards from part way up to above its top
function crown(x,y,z,h,c,from=.34,over=1.12){const H=h*(over-from);treeCard(x,y,z+h*from,H,'crown',c,true,hsh(y,x)*PI,22)}

function buildPass(){
 const {q,q4,tri,post,box,frame,frameAt,lamp,glow,group,put}=K;
 // ----- the Academy steps and forecourt: as in the opening shots -----
 group({to:420},()=>{
  schoolGrounds();
  // the lane outside the Lodge Gate: low stone kerb walls, the redwoods close by, ferns at their feet
  for(const e of [-1,1])for(let j=-4;j<13;j+=4){
   const r=12+1.74*sin(j*e)+max(0,-j-8)*1.34,fol=[.43,.52,.53];
   q(at(j,11*e,-.12),at(j+4,11*e,-.12),at(j+4,11*e,.62),at(j,11*e,.62),[.18,.18,.19],8);post(at(j,11*e,.64),at(j+4,11*e,.64),.13,STEEL,5);
   post(at(j,11*e),at(j,11*e,.83),.3,ASH,5);post(at(j,11*e,.83),at(j,11*e,.94),.36,STEEL,5);
   {const p=at(j,r*e,-.2);trunk(p[0],p[1],p[2],34+6*hsh(j,e),.8);crown(p[0],p[1],p[2],38+6*hsh(j,e),[.36,.47,.5],.46)}   // fix-school: a redwood, not a bare pole
   for(const i of [0,1,2]){const x=e*([10,16,24][i]+max(0,-j-4)*1.83),w=[2.2,9,15][i],z=[2.35,23,35][i],y=j+i*.83;q(at(y-w,x,z),at(y+w,x,z),at(y+w,x,-.16),at(y-w,x,-.16),fol,2,i===0?CARD.fern:CARD.red)}}
  // the Academy's own lamps along the lane: black iron posts with four-sided lanterns, as in the car park
  for(const e of [-1,1])for(const s of [2,16]){const x=e*7.2,o=at(s,x),I=[.03,.032,.037],G=[1.35,1.02,.6];
   post(o,add(o,[0,0,.9]),.13,I,8,.09);post(add(o,[0,0,.9]),add(o,[0,0,2.8]),.055,I,8,.045);post(add(o,[0,0,2.85]),add(o,[0,0,3.0]),.05,I,4,.2);
   post(add(o,[0,0,3.0]),add(o,[0,0,3.42]),.15,G,4,.24,7);post(add(o,[0,0,3.42]),add(o,[0,0,3.66]),.36,I,4,.06);post(add(o,[0,0,3.66]),add(o,[0,0,3.86]),.04,I,4,.002);
   glow(add(o,[0,0,3.22]),[1,.64,.32],1.15);lamp(add(o,[0,0,3.2]),[1,.64,.32],.95,13)}
 });
 // ----- the drive: lawns, lanterns, hedges, dormitories across the grass -----
 group({to:620},()=>{
  const lawn=[.5,.36,.27],wall=[.5,.47,.42];   // fix-school: the verges are redwood duff (mat 14), not lawn
  for(const e of [-1,1]){
   for(let s=-8;s<A.gate+44;s+=4){
    const X=x=>at(s,e*x),Y=x=>at(s+4,e*x),a0=s<20?11.3:paved(s),a1=s<16?11.3:paved(s+4),z=d=>1.4*sm(20,70,d)+(vn(s*.03+e*7,d*.05)-.5)*1.6*sm(14,40,d);
    let prev=[a0,a1];for(const d of [7.4,14,24,38,58,90]){if(d<prev[0])continue;const n=prev[0]<7.4?0:z(prev[0]),m=z(d);
     q(add(X(prev[0]),[0,0,n-.02]),add(Y(prev[1]),[0,0,n-.02]),add(Y(d),[0,0,m-.02]),add(X(d),[0,0,m-.02]),prev[0]<7.4?[.2,.19,.175]:lawn,prev[0]<7.4?5:14,[prev[0],s,d,s+4]);prev=[d,d]}
    if(s>=16){// pale kerb setts
     q(at(s,e*6.05,.1),at(s+4,e*6.05,.1),at(s+4,e*6.35,.1),at(s,e*6.35,.1),wall,18,[s,0,s+4,.3]);q(at(s,e*6.05,.1),at(s+4,e*6.05,.1),at(s+4,e*6.05,-.02),at(s,e*6.05,-.02),wall,18,[s,.1,s+4,0])}
   }
   // (fix-school: the clipped hedge is gone: the lane runs through the redwoods)
   for(let i=0;i<120;i++){const s=-6+i*3.3+hsh(i,e+70)*3,x=e*(62+hsh(i,e+71)*34);if(e>0&&s>90&&s<190&&abs(x)<72)continue;const p=at(s,x),h=12+hsh(i,e+72)*20;if(abs(s-318)<14&&abs(x)<66)continue;treeCard(p[0],p[1],p[2]-.4,h*1.6,'red',mul([.4,.52,.56],.6+.4*hsh(i,e+74)))}
   for(let s=e>0?38:26;s<A.gate-8;s+=24)lantern(frame(s,e*7.15),0,0,3.5,1.15,15);
   // specimen trees on the grass
   for(let i=0;i<26;i++){const s=26+hsh(i,e*3+9)*(A.gate-30),x=e*(17+hsh(i,21+e)*62),p=at(s,x),big=true,h=36+hsh(i,4)*24;
    if(e>0&&s>70&&s<215&&abs(x)>26)continue;if(e<0&&s>170&&s<300&&abs(x)>28)continue;
    const tc=mul([.42,.54,.56],.75+.4*hsh(i,8));if(big){trunk(p[0],p[1],p[2],h*.86,.55+hsh(i,6)*.5);crown(p[0],p[1],p[2],h*.9,tc,.42)}else treeCard(p[0],p[1],p[2]-.6,h,'fir',tc)}
  }
  // fix-school: the lane is a private drive through redwoods (CAMPUS.md): no houses or chapel on it. Ridge Gate's density: a trunk every 2 m or so
  // each side 8.4 to 14 m out, a crown card on one in three, tall redwood cards behind, sword ferns at their feet (fix-trees may swap these for routes/shared/trees.js)
  for(const e of [-1,1])for(let s=-2,i=0;s<A.gate-10;s+=2.1,i++){const H=(k)=>hsh(i*7+k,e*13+5);if(abs(s-(e>0?38:26))%24<2.2)continue;
   if(H(1)<.62){const u=8.4+H(2)*5.6,p=at(s+H(3)*1.6,e*u,-.4),r=.45+H(4)*.95,h=30+H(5)*22;bole(p[0],p[1],p[2],h,r,[.25,.18,.165]);if(H(6)<.36)crown(p[0],p[1],p[2],h*1.08,mul([.36,.47,.5],.8+.3*H(7)),.5)}
   const f=at(s+H(8)*2,e*(7.6+H(9)*4.5));treeCard(f[0],f[1],f[2]-.1,.7+1.1*H(10),'fern',mul([.5,.64,.52],.7+.4*H(11)));
   if(i%2){const c=at(s+H(12)*2,e*(15+H(13)*22),-1.5);treeCard(c[0],c[1],c[2],34+H(14)*26,'red',mul([.38,.5,.55],.65+.4*H(15)))}
   if(i%24===23)put()}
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
   // open iron leaf, folded back along the drive, into the grounds as every gate of the school opens (fix-approaches; was out onto the public road)
   const L=j=>at(g-1.2-j,e*(6.15+j*.14)),iron=[.055,.06,.06];for(let j=0;j<=4.2;j+=.3){const h=3.0+.9*sin(j/4.2*PI*.5);post(add(L(j),[0,0,.15]),add(L(j),[0,0,h]),.025,iron,4);post(add(L(j),[0,0,h]),add(L(j),[0,0,h+.25]),.055,[.5,.36,.15],4,.005);if(j)for(const z of [.3,1.5,2.7])post(add(L(j-.3),[0,0,z]),add(L(j),[0,0,z]),.028,iron,4)}
  }
 });
 // rough grass, brush and young firs where the lawns give out
 group({to:700},()=>{for(let i=0;i<150;i++){const e=i%2?1:-1,s=398+hsh(i,81)*56,x=e*(8.4+hsh(i,82)**1.5*34),p=at(s,x);if(s<406&&abs(x)<13)continue;p[2]+=1.4*sm(20,70,abs(x))-.15;const b=hsh(i,83);if(b<.82)treeCard(p[0],p[1],p[2],.6+1.1*hsh(i,84),'fern',mul([.6,.74,.55],.7+.4*hsh(i,85)));else if(abs(x)>17)treeCard(p[0],p[1],p[2]-.3,4+9*hsh(i,84),'fir',mul([.42,.54,.56],.8))}});
 // ----- terrain around the pass -----
 const T=6,tiles=new Map(),V=new Map();
 for(let s=A.pass-16;s<3470;s+=4){const p=at(s);for(let i=floor((p[0]-112)/T);i<=(p[0]+112)/T;i++)for(let j=floor((p[1]-112)/T);j<=(p[1]+112)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<112)tiles.set(i*65536+j,[i,j])}
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){const x=i*T+(hsh(i,j)-.5)*2.6,y=j*T+(hsh(j,i)-.5)*2.6;v=[x,y,ground(x,y),0];v[3]=gS;if(gS<A.pass+6&&gNear<30)v[2]-=3;if(gS>A.cutA-12&&gS<A.cutB+12&&gNear<31)v[2]=min(v[2],zNear-1)-5;if(gS>492&&gS<598&&gNear<49){const p=at(gS),hd=heading(gS);if((x-p[0])*cos(hd)<(y-p[1])*sin(hd))v[2]=min(v[2],min(zNear,height(545))-1.2)}V.set(k,v)}return v};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/16)*4096+floor(j/16);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 const FARS=2640,late=(i,j)=>vtx(i,j)[3]>FARS;
 for(const late1 of [false,true])group({from:late1?2360:-60,to:3700},()=>{for(const L of gr.values()){for(const [i,j] of L){if(late(i,j)!==late1)continue;const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1);if(min(a[2],b[2],c[2],d[2])<-900)continue;q(a,b,c,d,mul([1,1,1],.82+.3*hsh(i*3,j)),14)}put()}});
 // ----- road edges, rails, reflectors, forest -----
 const gas=(s,e)=>e<0&&s>=500&&s<590,layby=(s,e)=>e<0&&s>=2142&&s<2270,cut=s=>s>=A.cutA&&s<A.cutB,crk=s=>s>=A.crkA&&s<A.crkB,
  hairOut=(s,e)=>e>0&&(s>=1180&&s<1316||s>=2430&&s<2566)||e<0&&s>=1810&&s<1946;
 const edges=(s0,s1)=>{for(let s=s0;s<s1;s+=4){
  if(s%48===0)put();
  for(const e of [-1,1]){
   const x0=6.2,lb=layby(s,e),b=s+4;
   if(!crk(s)&&!cut(s)&&!lb&&s<3560&&!gas(s,e)){const O=t=>{const p=at(t,e*11);p[2]=min(ground(p[0],p[1]),p[2]+1.4)-.12;return p};
    q(at(s,e*x0,-.015),at(b,e*x0,-.015),at(b,e*7.4,-.06),at(s,e*7.4,-.06),[.115,.11,.1],5,[0,s*.3,.4,b*.3]);q(at(s,e*7.4,-.06),at(b,e*7.4,-.06),O(b),O(s),[.62,.74,.66],14)}
   if(s%4===0&&!(s>A.crkA-11&&s<A.crkB+6)&&!lb&&!hairOut(s,e)&&!gas(s,e)&&s>A.pass+8)steelRail(s,e,5.63);
   if(s%12===0){const g=s%24?[1,.62,.16]:[.9,.9,.85];if(!lb&&!hairOut(s,e)&&!crk(s)){post(at(s,e*5.63,.68),at(s,e*5.63,1.09),.04,ASH,4);post(at(s,e*5.63,.95),at(s,e*5.63,1.09),.05,e<0?[1,.62,.2]:[.9,.95,1],4,.05,7);glow(at(s,e*5.6,1.02),e<0?[.5,.3,.1]:[.4,.42,.45],.16,95)}}
   if(s%8===0)for(const x of [-.11,.11,4.72,-4.72]){const a=at(s,x,.012),h=heading(s),f=[sin(h)*.09,cos(h)*.09,.02],r=[cos(h)*.1,-sin(h)*.1,0];if(e>0)q(a,add(a,r),add(add(a,r),f),add(a,f),abs(x)<1?[1.1,.75,.2]:[.9,.9,.8],7)}
   // chevrons on the outside of bends
   const turn=heading(s+12)-heading(s);
   if(s%12===0&&e*turn<-.1&&!crk(s)&&s>A.pass&&!gas(s,e)){const p=e*(hairOut(s,e)?6.6:5.9),F=frame(s,p),z=hairOut(s,e)?1.35:1.0;q(F(-.5,0,z+1),F(.5,0,z+1),F(.5,0,z),F(-.5,0,z),[1.05,.95,.8],6,tileUV(6,e>0?0:1));post(F(0,.04,-.3),F(0,.04,z+.95),.035,STEEL,4);lamp(F(0,-1.4,z+.6),[1,.75,.4],.35,4)}
  }
 }put()};
 edges(A.pass,FARS);group({from:2360},()=>edges(FARS,3600));
 // stone walls on the hairpins
 for(const [a,b,x] of [[1180,1318,5.75],[1810,1948,-5.75],[2430,2568,5.75]])parapet(a,b,x,.85,.5,[.46,.43,.4],-.8);
 put();
 const LS=[];for(const [a,b] of [[464,570],[1172,1330],[1802,1960],[2136,2280],[2424,2580],[3392,3600]])for(let s=a;s<=b;s+=36)LS.push(s);
 for(const s of LS)for(const e of [-1,1])if((s/36|0)%2===(e>0?0:1)||s>3380)roadLamp(s,e,e<0&&s>2130&&s<2290?6.6:6.25);
 // trees
 const open=(s,e)=>e<0&&(s>560&&s<1180||s>1840&&s<2420)||e>0&&(s>1205&&s<1400||s>1560&&s<1830||s>2455&&s<2640);
 const viewy=(s,e)=>e>0&&(s>1195&&s<1300||s>2445&&s<2550)||e<0&&(s>1825&&s<1935||s>2096&&s<2410||s>1070&&s<1180);
 const put1=(s,x,jj,e)=>{
  const p=at(s,x),z=ground(p[0],p[1]);if(gNear<abs(x)*.72-.4||gNear<7.2)return;
  if(clearing(s,x)||abs(gS-1730)<19&&gNear<60||z<-900||e<0&&s>494&&s<600&&abs(x)<46||abs(s-1062)<9&&abs(x)<30)return;
  if(jj===0){treeCard(p[0],p[1],z-.15,.7+rnd()*1.5,'fern',mul([.5,.63,.6],.65+rnd()*.42),false,-heading(s)+(rnd()-.5)*.8);return}
  let h=jj===1?20+rnd()*26:7+rnd()*15;const top=at(s)[2]+(viewy(s,e)?-1.5:open(s,e)?13:99)-z;
  if(h>top){if(top<6)return;if(jj===1){jj=2}h=min(h,top)}
  if(s<2570&&hidden(p[0],p[1],z+h)){h=3.5+rnd()*3;jj=2;if(hidden(p[0],p[1],z+h))return}
  if(s>3436&&abs(x)<mix(14,25,sm(3436,3480,s)))return;
  const w=h*(jj===1?.18:.21);if(gNear-w<5.2)return;
  treeCard(p[0],p[1],z-1.6,h,jj===1?'red':'fir',mul([.41,.53,.58],.65+rnd()*.42),jj===1);
 };
 const forest=(s0,s1)=>{for(let s=s0;s<s1;s+=2){
  if(s%40===0)put();
  for(const e of [-1,1]){
   if(cut(s)||crk(s)){for(let i=0;i<(cut(s)?1:0);i++)put1(s+rnd()*2,e*(24+rnd()*24),1+floor(rnd()*2),e);continue}
   if(layby(s,e)){if(s%6===0)put1(s,e*(30+rnd()*30),2,e);continue}
   const giants=s>2640&&s<3330;
   if(rnd()<(open(s,e)?.12:.5)&&!viewy(s,e)&&s<3452&&!(e<0&&s>494&&s<600)&&abs(s-1062)>6&&!clearing(s,e*10)){const u=8.3+rnd()*5,r=(giants?.8:.35)+rnd()*(giants?1.5:.88),j=s+rnd()*2,p=at(j,e*(u+r)),z=ground(p[0],p[1]);if(gNear>u-1&&!(s<2570&&hidden(p[0],p[1],z+24))){const h=24+rnd()*12;trunk(p[0],p[1],z,h,r,(rnd()-.5)*.5);crown(p[0],p[1],z,h,mul([.41,.53,.58],.7+rnd()*.35),giants?.42:.3+rnd()*.12,1.08+rnd()*.14)}}
   if(!hairOut(s,e))put1(s+rnd()*2,e*(7.2+rnd()*2.6),0,e);put1(s+rnd()*2,e*(11+rnd()*9),0,e);
   put1(s+rnd()*2,e*(12+rnd()*25),1,e);put1(s+rnd()*2,e*(11+rnd()*27),2,e);if(s%4===0){put1(s+rnd()*2,e*(36+rnd()*55),1,e);put1(s+rnd()*2,e*(34+rnd()*60),2,e)}
  }
 }put()};
 // the far end of the grove would stand between Lantern Point and the city: it is drawn once the car has turned away
 forest(A.pass+8,2570);group({from:2360},()=>{forest(2570,3556);giants()});
 station();trestle();cutting();creekBridge();lookout();verge();junction();vista();
}
// Things that come up in the headlights between the big landmarks, one every couple of hundred metres
const CLEAR=[[766,1,33,24],[655,1,13,7],[1640,1,11,9],[2010,1,11,5],[2335,1,12,5],[845,-1,10,4]],clearing=(s,x)=>CLEAR.some(([c,e,w,l])=>abs(s-c)<l&&x*e>0&&abs(x)<w);
function moonShafts(s,x,n,c=1){for(let i=0;i<n;i++){const o=at(s+(hsh(s,i)-.5)*22,x+(hsh(i,s)-.5)*14),w=1.2+1.8*hsh(i,s+3),k=c*(.6+.7*hsh(i,s+5)),R=K.frameAt(o,heading(s));
 K.q(R(-w-9,0,27),R(w-9,0,27),R(w*1.6,0,-1),R(-w*1.6,0,-1),[.036*k,.052*k,.088*k],109,[-1,0,1,.82])}}
function verge(){
 const {q,post,box,frame,frameAt,lamp,glow}=K,wood=[.2,.15,.11];
 // light through the crowns, mist at the foot of the trees
 for(const [s,x,n] of [[690,15,4],[900,-15,5],[980,16,5],[1130,14,3],[1590,-15,4],[1660,15,4],[1990,14,4],[2040,-15,4],[2325,-16,4],[2375,15,4],[2620,14,4],[2780,15,3],[3090,15,4],[3230,-15,4]])moonShafts(s,x,n);
 for(const [a,b] of [[610,1050],[1575,1690],[1965,2070],[2310,2420],[3330,3430]])for(let s=a;s<b;s+=17){const e=hsh(s,1)-.5,z=1.3+hsh(s,2)*1.6,c=.026+.026*hsh(s,3);q(at(s,-36+e*10,z+2.6),at(s,36+e*10,z+2.6),at(s,36+e*10,-.1),at(s,-36+e*10,-.1),[c,c*1.2,c*1.55],101,[0,1,1,0])}
 K.put();
 {// school shuttle stop: shingled shelter, bench, notice case, a lamp under the roof
  const F=frame(655,8.9);for(const u of [-1,1])for(const v of [-2,2])post(F(u,v,-.6),F(u,v,u<0?2.5:2.85),.09,wood,6);
  q(F(1.02,-2,2.1),F(1.02,2,2.1),F(1.02,2,.1),F(1.02,-2,.1),mul(wood,.8),8);for(const v of [-2.02,2.02])q(F(-.3,v,2.1),F(1,v,2.1),F(1,v,.1),F(-.3,v,.1),mul(wood,.7),8);
  q(F(-1.7,-2.6,2.5),F(-1.7,2.6,2.5),F(1.5,2.6,3.15),F(1.5,-2.6,3.15),[.085,.1,.09],5,[0,0,3,2]);q(F(-1.7,-2.6,2.42),F(-1.7,2.6,2.42),F(1.5,2.6,3.07),F(1.5,-2.6,3.07),mul(wood,.6),8);q(F(-1.72,-2.6,2.52),F(-1.72,2.6,2.52),F(-1.72,2.6,2.32),F(-1.72,-2.6,2.32),mul(wood,1.2),5);
  box(F,.45,-1.6,.4,.9,1.6,.48,wood,8);for(const v of [-1.3,1.3])box(F,.5,v-.06,-.2,.85,v+.06,.4,ASH,5);q(F(1,-.6,1.9),F(1,.7,1.9),F(1,.7,1.1),F(1,-.6,1.1),[.75,.7,.55],7,[.25,.25,.75,.75]);
  post(F(0,0,2.5),F(0,0,2.62),.14,[1.3,1,.62],8,.12,7);glow(F(0,0,2.42),WARM,1.5,260);lamp(F(-.4,0,2.2),[1,.78,.5],1.1,12);
  const S=frame(650.4,7.5);post(S(0,0,-.5),S(0,0,2.9),.05,STEEL,5);q(S(-1.1,-.06,2.9),S(1.1,-.06,2.9),S(1.1,-.06,2.4),S(-1.1,-.06,2.4),[1,1,1],6,rowUV(8));lamp(S(0,-1.4,2.8),WARM,.6,4)}
 {// caretaker's cottage above the road, kitchen still lit; letter box at the foot of its steps
  const s=775,o=at(s,17.5);o[2]=max(o[2]+2.2,ground(o[0],o[1])+.35);const F=frameAt(o,heading(s)+PI/2),st=[.42,.385,.34],sl=[.085,.1,.135];
  box(F,-5,0,-6,5,6.5,2.9,[.46,.44,.39],5,[0,0,2.5,2]);box(F,-5.12,-.12,-6,5.12,6.6,.35,st,18,[0,6.3,10,0]);for(const e of [-1,1])q(F(-5.6,3.25+e*4,2.6),F(5.6,3.25+e*4,2.6),F(5.2,3.25,6.2),F(-5.2,3.25,6.2),sl,5,[0,0,5,2]);for(const u of [-5,5])K.tri(F(u,0,2.9),F(u,6.5,2.9),F(u,3.25,6),[0,0],[6.5,0],[3.2,3],[.42,.4,.355],5);
  box(F,2.6,3,4,3.7,4.1,7.6,st,18,[0,4,1,0]);
  for(const [u,w,z,h,c] of [[-3.2,.75,1,1.1,[1.25,.78,.34]],[-.9,.75,1,1.1,[1.25,.78,.34]],[3.2,.75,1,1.1,[.3,.2,.12]]]){q(F(u-w,-.06,z+h),F(u+w,-.06,z+h),F(u+w,-.06,z),F(u-w,-.06,z),c,7,[.25,.25,.75,.75]);for(const x of [-w,0,w])box(F,u+x-.04,-.14,z-.05,u+x+.04,-.05,z+h+.05,[.5,.5,.46],5);for(const y of [0,h*.5,h])box(F,u-w,-.14,z+y-.04,u+w,-.05,z+y+.04,[.5,.5,.46],5)}
  q(F(.6,-.08,2.1),F(1.6,-.08,2.1),F(1.6,-.08,0),F(.6,-.08,0),[.07,.12,.1],8);box(F,.1,-1.7,-5,2.1,0,-.05,st,18,[0,5,2,0]);q(F(-.1,-1.8,2.55),F(2.3,-1.8,2.55),F(2.3,0,2.95),F(-.1,0,2.95),sl,5);for(const u of [.1,2.1])post(F(u,-1.6,0),F(u,-1.6,2.55),.06,[.5,.5,.46],5);
  glow(F(1.1,-.5,2.3),WARM,1.7,300);lamp(F(1.1,-1.2,2.1),[1,.64,.3],.85,14);glow(F(-2,-.4,1.6),WARM,2.6,300);lamp(F(-2,-3,1.6),[1,.64,.3],.5,14);
  const n=12,a=F(1.1,-1.7,-.1),b=at(s,8.2,-.1);for(let i=0;i<n;i++){const p=lerp(b,a,i/n);p[2]=mix(b[2],a[2],i/n);const G=frameAt(p,heading(s)+PI/2);box(G,-.8,-.1,-2.2,.8,1.7,.02,mul(st,.8),18,[0,1.2,1.6,0])}
  const M=frame(s-2.4,7.6);post(M(0,0,-.4),M(0,0,1.05),.06,wood,5);box(M,-.14,-.28,1.05,.14,.28,1.38,[.32,.36,.4],5);box(M,-.16,-.31,1.2,-.14,-.2,1.5,[.7,.1,.06],5)}
 {// county call box with its blue lamp
  const F=frame(845,-7.3);post(F(0,0,-.5),F(0,0,3.3),.07,STEEL,7);box(F,-.2,-.16,1,.2,.16,1.65,[.62,.42,.06],5);post(F(0,0,3.3),F(0,0,3.62),.15,[.35,.75,1.5],8,.11,7);glow(F(0,0,3.45),[.3,.62,1.25],2.1,330);lamp(F(.5,0,3.2),[.25,.55,1.1],2.2,14);q(F(-.32,-.05,2.7),F(.32,-.05,2.7),F(.32,-.05,2.05),F(-.32,-.05,2.05),[.12,.3,.75],7,[.35,.35,.65,.65])}
 {// a slip being shored up: barricades with amber lamps, gravel, stacked timbers
  for(const [s,x,t] of [[1633,7.5,.2],[1637.2,7.3,-.1],[1641.5,7.5,.1]]){const o=at(s,x),F=frameAt(o,heading(s)-PI/2+t);for(const u of [-1,1])for(const v of [-.3,.3])post(F(u,v,-.4),F(u,0,1.25),.04,STEEL,4);
   for(const z of [.45,.95])for(let i=0;i<6;i++){const a=-1.2+i*.4;K.q4(F(a,-.07,z+.24),F(a+.4,-.07,z+.24),F(a+.4,-.07,z),F(a,-.07,z),[0,0],[1,0],[1,1],[0,1],i%2?[.85,.82,.74]:[.95,.36,.06],5)}
   post(F(.8,0,1.25),F(.8,0,1.5),.1,[1.5,.75,.16],8,.1,7);glow(F(.8,0,1.4),[1.2,.56,.12],1.5,330);lamp(F(.8,-.7,1.4),ORANGE,1.2,9)}
  const o=at(1638,9.4,-.5);for(let i=0;i<3;i++)post(add(o,[i*1.2-1.2,i*.5,0]),add(o,[i*1.2-1.2,i*.5,1.15-.2*i]),1.55,[.3,.285,.26],11,.15,5);
  for(let i=0;i<5;i++){const a=at(1645,8.5+(i%3)*.32,-.05+floor(i/3)*.28),b=at(1648.4,8.5+(i%3)*.32,-.05+floor(i/3)*.28);post(a,b,.15,[.3,.2,.13],6,.14,3)}}
 {// roadside cross with candles
  const F=frame(2010,7.9);post(F(0,0,-.3),F(0,0,1.35),.055,[.85,.85,.82],5);post(F(-.38,0,.95),F(.38,0,.95),.05,[.85,.85,.82],5);for(let i=0;i<9;i++){const u=-.55+i*.14,v=-.28-.16*hsh(i,2);post(F(u,v,-.12),F(u,v,.03+.1*hsh(i,3)),.04,[1.4,.8,.36],6,.035,7);if(i%3===0)glow(F(u,v,.14),[1,.55,.2],.42,170)}
  for(let i=0;i<7;i++){const p=F(-.5+i*.17,.05,-.15);treeCard(p[0],p[1],p[2],.45+.25*hsh(i,7),'fern',[.95,[.5,.8,.6][i%3],.7])}lamp(F(0,-.7,.6),[1,.58,.24],1.9,7)}
 {// spring let into the bank: stone back, trough, a lantern on the coping
  const F=K.frameAt(at(2335,8.6,-.1),heading(2335)-PI/2*-1),st=[.46,.43,.385];box(F,-2.1,.5,-1,2.1,1.2,2.2,st,18,[0,3.2,4.2,0]);box(F,-2.3,.4,2.2,2.3,1.3,2.42,mul(st,1.2),18,[0,.2,4.6,0]);box(F,-1.25,-.55,-.4,1.25,.5,.55,mul(st,.9),18,[0,1,2.5,0]);q(F(-1.1,-.42,.5),F(1.1,-.42,.5),F(1.1,.42,.5),F(-1.1,.42,.5),[.05,.08,.1],20);
  q(F(-.14,.2,1.45),F(.14,.2,1.45),F(.2,-.05,.5),F(-.2,-.05,.5),[.5,.62,.75],103,[0,0,1,1]);lantern(F,1.7,.85,2.42-1.4,.5,14);lantern(F,-1.7,.85,2.42-1.4,.5,14)}
 K.put()
}
// Raven Cut: rock walls leaning over the road, bolts and netting posts, seeps of water, a fallen-rock shelf
function cutting(){
 const {q,post,glow,lamp}=K,a=A.cutA-14,b=A.cutB+14;
 for(const e of [-1,1]){
  const N=11,H=s=>17*sm(a,a+26,s)*(1-sm(b-26,b,s)),P=(s,j)=>{const h=H(s),t=j/N,
   n=(vn(s*.11+e*5,t*3.6)-.5)*4.4+(vn(s*.34,t*9+e)-.5)*1.9+(vn(s*.9+e,t*21)-.5)*.8+(floor(t*4+vn(s*.05,e)*1.5)%2?.55:0);
   const x=6.9+(j===0?0:.5+n*sm(0,.2,t)+t*t*5.4+(1-h/17)*t*6),z=t*h*(1+.16*(vn(s*.09,e*3+4)-.5));return at(s+(j?(hsh(s,j+e*9)-.5)*.8:0),e*max(6.75,x),z-.2)};
  for(let s=a;s<b;s+=1.5){for(let j=0;j<N;j++)q(P(s,j),P(s+1.5,j),P(s+1.5,j+1),P(s,j+1),mul([.95,.9,.85],.86+.22*hsh(s*3,j)),10);
   const p=P(s,N),r=P(s+1.5,N),o=at(s,e*38),o2=at(s+1.5,e*38);o[2]=ground(o[0],o[1])-.4;o2[2]=ground(o2[0],o2[1])-.4;q(p,r,o2,o,[.9,.9,.9],14);
   q(at(s,e*6.2,-.02),at(s+1.5,e*6.2,-.02),at(s+1.5,e*7.2,-.12),at(s,e*7.2,-.12),[.1,.1,.1],5);
   if(hsh(s,e+3)<.28){const t=P(s,N),h=9+hsh(s,7)*13;treeCard(t[0],t[1],t[2]-1,h,hsh(s,8)<.5?'red':'fir',[.34,.45,.5])}
   if(hsh(s,e+6)<.2){const t=P(s,2+floor(hsh(s,1)*8));treeCard(t[0],t[1],t[2]-.5,1.5,'fern',[.4,.52,.46],false,-heading(s)+PI/2)}}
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
 const stone=(x,y,zz,r,c)=>{const n=8,R=[[-.5,.95],[.15,1],[.62,.62],[.86,.18]].map(([h,f],j)=>[...Array(n)].map((_,i)=>{const a=i*TAU/n+hsh(x,j)*.4,g=r*f*(.75+.5*hsh(i+x*7,j+y));return [x+cos(a)*g,y+sin(a)*g*.8,zz+h*r*(.8+.4*hsh(i,x+j))]}));for(let j=0;j<3;j++)for(let i=0;i<n;i++)q(R[j+1][i],R[j+1][(i+1)%n],R[j][(i+1)%n],R[j][i],c,10)};
 const W2=u=>2.2+1.5*vn(u*.21,3),mx=u=>mid+2.6*(vn(u*.13,8)-.5),lv=u=>{const s=2.5,i=floor(u/s),f=u/s-i;return mix(z(i*s),z(i*s+s),sm(.62,.95,f))+.1},X=(u,e)=>{const p=at(mx(u)+e*W2(u),u);p[2]=lv(u);return p};
 for(let u=-31;u<70;u+=.625){const a=X(u,-1),b=X(u,1),c=X(u+.625,1),d=X(u+.625,-1),fall=abs(lv(u+.625)-lv(u))>.22,k=fall?1.1:.55;
  q(a,b,c,d,[.16,.2,.27],10);q(add(a,[0,0,.05]),add(b,[0,0,.05]),add(c,[0,0,.05]),add(d,[0,0,.05]),[.34*k,.42*k,.52*k],103,[0,u*.16,1,u*.16+.1])}
 for(let i=0;i<86;i++){const u=-30+i*1.17,e=i%2?1:-1,p=at(mx(u)+e*(W2(u)+.2+hsh(i,11)*1.3),u),r=.45+1.1*hsh(i,12)**2;if(abs(u)<8.5)continue;p[2]=z(u)-.2;stone(p[0],p[1],p[2],r,mul([.62,.64,.68],.7+.4*hsh(i,13)));if(hsh(i,14)<.4)treeCard(p[0]+.6,p[1],p[2],.7+hsh(i,15)*.9,'fern',[.5,.64,.56])}
 const base=z(-31),F=(u,v,h)=>{const p=at(mid+v,u);return [p[0],p[1],base+h]};
 for(let i=0;i<9;i++)for(let j=0;j<5;j++){const X=k=>(k-4.5)*6,R=(k,l)=>F(-34-l*2.4+(abs(k-4.5)<1.2?2.2:0)-(vn(k*.9,l)-.5)*5,X(k)+(hsh(k,l)-.5)*2,l*5.2-1+(hsh(l,k)-.5)*1.4);q(R(i,j),R(i+1,j),R(i+1,j+1),R(i,j+1),mul([.8,.82,.88],.7+.4*hsh(i,j)),10)}
 for(const [w,o,c] of [[2.4,0,.2],[1.5,-.5,.18],[3.2,.35,.11]])q(F(-41+o,-w,23),F(-41+o,w,23),F(-33.2+o,w*1.25,0),F(-33.2+o,-w*1.25,0),[c*.8,c*.95,c*1.15],103,[0,0,1,4]);
 for(let i=0;i<3;i++)q(F(-31+i*3,-9,6),F(-31+i*3,9,6),F(-31+i*3,9,-.5),F(-31+i*3,-9,-.5),[.09,.11,.14],101,[0,1,1,0]);
 lamp(F(-27,0,5),[.5,.7,1],.8,26);K.put()
}
// Lantern Point: gravel lay-by, stone wall, board, coin telescopes, two parked cars, the whole bay below
function lookout(){
 const {q,post,frame,box,lamp,glow}=K,a=2140,b=2272,W=s=>6.2+11*sm(a,a+26,s)*(1-sm(b-26,b,s));
 for(let s=a-2;s<b+2;s+=3){q(at(s,-6.2,-.01),at(s+3,-6.2,-.01),at(s+3,-W(s+3)-.5,-.05),at(s,-W(s)-.5,-.05),[.2,.19,.175],25);
  const p=at(s,-W(s)-.9,.95),r=at(s+3,-W(s+3)-.9,.95),d=v=>sub(v,[0,0,2.4]),c=[.5,.46,.4];q(p,r,d(r),d(p),c,18,[s,.95,s+3,-1.4]);const o=at(s,-W(s)-.4,.95),o2=at(s+3,-W(s+3)-.4,.95);q(o,o2,sub(o2,[0,0,1.1]),sub(o,[0,0,1.1]),c,18,[s,.95,s+3,-.15]);q(p,r,o2,o,mul(c,1.25),18,[s,0,s+3,.5]);
  // land below the wall
  const g=t=>{const v=at(t,-27);v[2]=ground(v[0],v[1])-.3;return v};q(d(p),d(r),g(s+3),g(s),[.9,.9,.9],14)}
 q(at(a+8,-6.15,.03),at(b-8,-6.15,.03),at(b-8,-6.3,.03),at(a+8,-6.3,.03),[.6,.6,.58],7);
 for(const s of [2176,2196,2216]){const F=frame(s,-16.6);post(F(0,0,-.1),F(0,0,1.15),.09,[.2,.27,.3],8,.07);post(F(.35,0,1.32),F(-.4,0,1.42),.15,[.25,.34,.38],8,.19);post(F(0,0,1.1),F(0,0,1.32),.12,[.25,.34,.38],8)}
 for(const s of [2168,2232]){const F=frame(s,-15.4);lantern(F,0,0,3.4,1.2,16)}
 {const F=frame(2150,-9.2);for(const u of [-1.5,1.5])post(F(u,0,-.2),F(u,0,2.5),.1,[.2,.14,.1],6);q(F(-1.9,-.12,2.35),F(1.9,-.12,2.35),F(1.9,-.12,1.5),F(-1.9,-.12,1.5),[1,1,1],6,rowUV(9));lamp(F(0,-2.2,2.6),WARM,1.1,7)}
 {const F=frame(2208,-15.2);box(F,-.3,-1.1,.38,.3,1.1,.47,[.25,.18,.12],8);for(const v of [-.8,.8])box(F,-.25,v-.07,-.1,.25,v+.07,.4,[.3,.3,.3],18)}
 for(let s=2172;s<=2236;s+=6.4){const a=at(s,-9.9,.03),b=at(s+2.2,-14.8,.02),h=heading(s),f=[sin(h)*.1,cos(h)*.1,0];q(add(a,f),add(b,f),sub(b,f),sub(a,f),[.42,.42,.4],5);if(s<2236){const F=K.frameAt(at(s+4.6,-15.1),h+.0);box(F,-.12,-.95,-.05,.12,.95,.15,[.5,.49,.45],16)}}
 for(const s of [2160,2204,2243]){const F=frame(s,-16.5);post(F(0,0,-.1),F(0,0,.85),.27,[.1,.16,.13],10,.29);post(F(0,0,.85),F(0,0,1),.31,[.07,.1,.09],10,.12)}
 for(let i=0;i<34;i++){const s=2146+hsh(i,31)*122,p=at(s,-W(s)-1.6-hsh(i,32)*3);p[2]=min(p[2]-1.3,ground(p[0],p[1])+.2);treeCard(p[0],p[1],p[2],1.1+hsh(i,33)*.9,'fern',[.5,.62,.56])}
 PARKED.push({mesh:'suv',paint:'navy',s:2186,x:-12.4,turn:-.95},{mesh:'sedan',paint:'silver',s:2224,x:-12.2,turn:-1.1});
 K.put()
}
// The Giants: the road threads old-growth trunks; one has come down across it; ranger cabin; mist
function giants(){
 const {q,post,frame,box,lamp,glow,tri}=K;
 const big=(s,x,r,h=46)=>{const p=at(s,x),z=ground(p[0],p[1]);
  bole(p[0],p[1],z,h,r,[.33,.235,.21],0,24,7,r*.62,4.5);crown(p[0],p[1],z,h,[.36,.47,.5],.42,1.1);crown(p[0]+1,p[1],z,h,[.33,.44,.48],.3,.8)};
 for(const [s,x,r] of [[2652,10.8,2.3],[2668,-11.6,2.8],[2702,-10.4,2.1],[2716,11.8,3.0],[2752,12.2,2.4],[2806,10.2,2.0],[2822,-11.2,2.9],[2862,11.9,3.1],[2884,-10.5,2.2],[2926,-12.6,2.7],[2932,11.2,2.4],[3000,-11.6,2.9],[3008,11.6,3.0],[3052,10.7,2.2],[3078,-11.9,2.8],[3124,-10.8,2.3],[3140,12.4,3.1],[3196,-12.2,2.7],[3204,11.0,2.3],[3262,-11,2.6],[3290,11.8,2.8]])big(s,x,r);
 {// the fallen one: root plate on the left bank, broken top on the right, lying across two old stumps
  // road-props 24 Dec: it read as a beam on brick piers ("a brick over the road"): K.post stretched one bark repeat along 38 m and the cradle was two
  // dressed stone blocks. Now fluted bark that tiles like the standing giants', a root plate of earth and roots on the bank, a splintered break,
  // a skin of moss along the top, and two snapped stumps it came down across, where the blocks stood
  const s=A.fallen,L=at(s-5,-17),R=at(s+7,21);L[2]=at(s)[2]+8.1;R[2]=at(s)[2]+6.3;const d=unit(sub(R,L)),g0=ground(L[0],L[1]),gz=gNear;
  const BK=[.24,.165,.14],WOOD=[.62,.45,.32],EARTH=[.16,.115,.085],MOSS=[.27,.41,.19],uu=unit(cross(d,up)),ww=cross(uu,d),C0=sub(L,mul(d,3)),E=add(R,mul(d,14));
  // deep fluting, a sag in the middle and a wander sideways, shaded round like K.post so it reads round and rough, not a lit plank
  const rim=(c,r,a,ph)=>{const g=r*(1+.14*sin(a*7+ph)+.05*sin(a*13+ph*2));return add(c,add(mul(uu,cos(a)*g),mul(ww,sin(a)*g)))};
  const shade=a=>.55+.22*cos(a)+.3*sin(a);
  const log=(A0,B0,r0,r1,n,ph,sag)=>{const Lg=hypot(...sub(B0,A0)),m=max(2,Math.ceil(Lg/2)),k=max(1,round(r0*1.6)),ring=j=>{const t=j/m,c=add(lerp(A0,B0,t),add(mul(ww,-sag*sin(PI*t)),mul(uu,.35*sin(t*7+ph)))),r=mix(r0,r1,t)*(1+.07*sin(t*19+ph)),o=[];for(let i=0;i<=n;i++)o.push(rim(c,r,TAU*i/n,ph));o.v=t*Lg;o.c=c;o.r=r;return o};
   let P=ring(0);for(let j=1;j<=m;j++){const Q=ring(j);for(let i=0;i<n;i++){const a=TAU*(i+.5)/n,col=mul(BK,shade(a)*(.85+.3*hsh(i,j)));q(P[i],P[i+1],Q[i+1],Q[i],col,3,[k*i/n,-P.v/14,k*(i+1)/n,-Q.v/14])}
    // moss: a green skin over the top, in patches, hanging a little down the sides
    if(hsh(j,ph*7)>.15)for(let i=0;i<4;i++){const a0=PI/2-1+i*.5,a1=a0+.5;q(rim(P.c,P.r*1.04,a0,ph),rim(P.c,P.r*1.04,a1,ph),rim(Q.c,Q.r*1.04,a1,ph),rim(Q.c,Q.r*1.04,a0,ph),mul(MOSS,(.7+.5*hsh(i,j+3))*shade((a0+a1)/2)),3,[i*.4,-P.v/14,i*.4+.4,-Q.v/14])}
    P=Q}};
  log(C0,R,1.75,1.35,18,1.3,.5);log(R,E,1.35,.95,14,2.1,.25);
  // limbs snapped off in the fall: stubs out of the sides and top, pale where they broke
  for(let i=0;i<9;i++){const t=.18+i*.085,c=lerp(C0,E,t),a=(i%2?.35:2.8)+(hsh(i,31)-.5)*1.2,dir=add(mul(uu,cos(a)),add(mul(ww,sin(a)),mul(d,.35))),r0=mix(1.7,1.0,t),l=1.6+2.4*hsh(i,32),b=add(c,mul(dir,r0*.8)),tp=add(c,mul(dir,r0+l));
   K.post(b,tp,.36-.1*t,mul(BK,.8),6,.2,3);K.post(tp,add(tp,mul(dir,.25)),.2,WOOD,5,.04,3)}
  // the break: a pale torn face and splinters standing out of it
  for(let i=0;i<14;i++){const a=TAU*i/14,b=TAU*(i+1)/14;K.tri(E,rim(E,.95,a,2.1),rim(E,.95,b,2.1),[.5,.5],[.5+.5*cos(a),.5+.5*sin(a)],[.5+.5*cos(b),.5+.5*sin(b)],mul(WOOD,.85+.3*hsh(i,7)),3)}
  for(let i=0;i<11;i++){const a=TAU*i/11+hsh(i,8),r0=.3+.6*hsh(i,9),p=rim(E,r0,a,0),tip=add(add(p,mul(d,.8+2.6*hsh(i,10))),mul(sub(p,E),.25));K.post(sub(p,mul(d,.3)),tip,.16+.12*hsh(i,11),WOOD,4,.015,3)}
  // ferns along the top
  for(let i=0;i<14;i++){const p=lerp(L,R,(i+.5)/14);treeCard(p[0],p[1],p[2]+1.1,1.1+hsh(i,5),'fern',[.42,.6,.46],true,hsh(i,2)*3)}
  // the root plate: a wall of earth torn up with it, roots standing out of it, standing on the bank
  {const c=sub(C0,mul(d,.4)),n=18,P=[];for(let i=0;i<=n;i++){const a=TAU*i/n,r=3.6+1.1*hsh(i%n,21);P.push(add(c,add(mul(uu,cos(a)*r),mul(ww,sin(a)*r*.92))))}
   for(let i=0;i<n;i++){K.tri(sub(c,mul(d,.9)),P[i],P[i+1],[.5,.5],[0,0],[1,0],mul(EARTH,.8+.4*hsh(i,22)),3);q(P[i],P[i+1],add(P[i+1],mul(d,1.1)),add(P[i],mul(d,1.1)),mul(EARTH,.9),3,[0,0,1,.3])}}
  for(let i=0;i<15;i++){const a=i*TAU/15,r=3.1+1.6*hsh(i,9),e=add(add(C0,mul(uu,cos(a)*r)),[0,0,sin(a)*r]);K.post(add(C0,mul(sub(e,C0),.2)),sub(e,mul(d,1.2+1.2*hsh(i,4))),.5,[.25,.18,.15],6,.08,3)}
  // two old stumps it came down across: bark, a flare of roots, a snapped jagged top under the trunk
  for(const [s1,x] of [[s-3.6,-8.6],[s+4,9.6]]){const F=frame(s1,x),top=x<0?6.1:5.4;K.post(F(0,0,-1.5),F(0,0,top),1.5,mul(BK,.95),14,1.3,3);
   for(let i=0;i<7;i++){const a=TAU*i/7+hsh(i,x),c=[cos(a),sin(a)];K.post(F(c[0]*1.1,c[1]*1.1,.9),F(c[0]*2.5,c[1]*2.5,-.6),.45,mul(BK,.9),6,.15,3)}
   for(let i=0;i<9;i++){const a=TAU*i/9,c=[cos(a)*1.15,sin(a)*1.15];K.post(F(c[0],c[1],top-.2),F(c[0]*.8,c[1]*.8,top+.5+.9*hsh(i,x+3)),.28,WOOD,4,.02,3)}}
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
// What lies beyond the trees: wooded slopes running down to the bay, the bridge crossing in front of downtown, hills behind.
// It stands nearer and higher than the real downtown, which is built further down the road. P(u,v,z): metres right of and beyond
// the middle of the waterfront, seen from Lantern Point.
const farL=at(A.look),farB=12*PI/180,farD=2250,farC=[farL[0]+sin(farB)*farD,farL[1]+cos(farB)*farD],farZ=-255;
const farP=(u,v,z=0)=>[farC[0]+cos(farB)*u+sin(farB)*v,farC[1]-sin(farB)*u+cos(farB)*v,farZ+z];
// From these places the eye should reach the water: nothing tall may stand in the way.
let VIEWS;
function views(){if(!VIEWS){VIEWS=[];for(const [a,b,d] of [[1222,1300,13],[1872,1934,12],[2070,2296,22],[2456,2552,12]])for(let s=a;s<=b;s+=d){const p=at(s-6.6,-1,2.5),z=q=>atan2(q[0]-p[0],q[1]-p[1]);VIEWS.push([p,z(farP(-560,-1250))-.03,z(farP(700,250))+.05])}}return VIEWS}
function hidden(x,y,top){
 for(const [p,lo,hi] of views()){const dx=x-p[0],dy=y-p[1],d=hypot(dx,dy);if(d<3||d>520)continue;const a=atan2(dx,dy);if(a>lo&&a<hi&&top>p[2]-d*(d<150?.095:.075))return true}
 return false}
function vista(){
 const {q,post,box,glow,group,frameAt,put}=K,P=farP;
 const O={from:700,to:2640,far:12000,flat:1};
 // ----- the land below the road -----
 const RS=[];for(let s=-40;s<3700;s+=20){const p=at(s),h=heading(s),[l,r]=lie(s);RS.push([p[0],p[1],p[2],cos(h),-sin(h),l,r,s])}
 const shore=u=>-1500+170*sin(u*.0027+1.2)+150*(vn(u*.006+40,2)-.5)+330*exp(-(((u+430)/170)**2));
 const land=(u,v,lim)=>{const w=P(u,v);let W=0,H=0,dn=1e9;
  for(const p of RS){if(p[7]>lim)break;const dx=w[0]-p[0],dy=w[1]-p[1],d=hypot(dx,dy);dn=min(dn,d);const c=dx*p[3]+dy*p[4],sl=mix(p[5],p[6],sm(-.6,.6,c/(d+1))),e=max(0,d-9),f=max(0,d-110),h=p[2]+(sl>0?58*(1-exp(-e*sl/58))+f*.08:-78*(1-exp(e*sl/78))-f*.24),k=1/((d*d+30)**2);W+=k;H+=k*h}
  const n=vn(w[0]*.0052+3,w[1]*.0052)*.6+vn(w[0]*.013,w[1]*.013+7)*.3+vn(w[0]*.031,w[1]*.031)*.1,g=shore(u)-v;
  const far=g<0?-16+g*.05:3+g*.12*(.5+n)+n*64*sm(0,260,g);
  let h=mix(H/W+(n-.5)*26*sm(110,220,dn)-(dn<118?6:0),farZ+far,sm(150,720,dn));
  // spurs that would shut off the water are worn down to the sight line
  if(dn>60)for(const [p,lo,hi] of views()){const dx=w[0]-p[0],dy=w[1]-p[1],d=hypot(dx,dy),a=atan2(dx,dy),o=max(0,lo-a,a-hi);if(o<.5&&d>90)h=min(h,max(farZ+3+12*n,p[2]-4-d*.135)+d*o*.9)}
  return {p:[w[0],w[1],h],d:dn}};
 group(O,()=>{
  // seen from the lookout the slope runs on down where the road will later wind; past it, the land fits that road
  for(const [from,to,lim] of [[700,2360,2650],[2360,2640,9e3]])group({from,to},()=>{const G=55,nu=96,nv=56,V=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)V.push(land((i-nu/2)*G+(hsh(i,j)-.5)*22,-4180+j*G+(hsh(j,i)-.5)*22,lim));
  for(let J=0;J<nv;J+=8)for(let I=0;I<nu;I+=8){for(let j=J;j<J+8;j++)for(let i=I;i<I+8;i++){const k=j*(nu+1)+i,c=[V[k+nu+1],V[k+nu+2],V[k+1],V[k]];
    if(c.every(e=>e.d<96)||c.every(e=>e.p[2]<farZ-3))continue;q(...c.map(e=>e.p),mul([.092,.122,.15],.85+.3*hsh(i,j+9)),24)}put()}});
  // ----- far shores: three rows of hills right round the bay -----
  for(const [R0,R1,h0,k,c] of [[2750,3700,190,5.2,[.075,.095,.135]],[4100,5600,420,3.4,[.085,.105,.155]],[6100,8600,640,2.3,[.095,.115,.175]]]){
   const H=(t,j)=>{const a=j/4,dip=R0<3000?1-.82*exp(-(((t-.05)/.34)**2)):1-.35*exp(-(((t-.1)/.3)**2));return [R0+(R1-R0)*a,a*h0*(.3+.75*vn(t*k+R0,a*1.4)+.28*vn(t*k*4.3,a*3+R0))*dip]};
   const X=(i,j)=>{const t=i*.035,[R,z]=H(t,j);return P(sin(t)*R,-farD+cos(t)*R,z-(j?0:4))};
   for(let i=-70;i<70;i++){for(let j=0;j<4;j++)q(X(i,j+1),X(i+1,j+1),X(i+1,j),X(i,j),c,24);if(i%10===0)put()}put()}
  // ----- the bay -----
  for(let i=-7;i<7;i++)for(let j=0;j<5;j++){const u=i*600,v=-1950+j*440;q(P(u,v+440),P(u+600,v+440),P(u+600,v),P(u,v),[1,1,1],23,[u,v+440,u+600,v])}put();
  // ----- downtown: real blocks with rows of windows, thick and tall in the middle -----
  const F=frameAt(P(0,0),farB),walls=(u,v,w,d,z0,z1,c)=>{for(const [a,b,e,f] of [[u-w,v-d,u+w,v-d],[u-w,v+d,u-w,v-d],[u+w,v-d,u+w,v+d]])q(F(a,b,z1),F(e,f,z1),F(e,f,z0),F(a,b,z0),c,21,[0,z1,hypot(e-a,f-b),z0]);q(F(u-w,v+d,z1),F(u+w,v+d,z1),F(u+w,v-d,z1),F(u-w,v-d,z1),[.035,.04,.06],20)};
  for(let i=0;i<24;i++)for(let j=0;j<7;j++){const u=-560+i*52+(hsh(i,j)-.5)*12,v=215+j*62,core=exp(-(((u-60)/235)**2)-((j-2)/3.4)**2),r=hsh(i+3,j+5);if(r<.1)continue;
   const h=12+r*22+core*(55+190*hsh(j+2,i)**1.5),w=13+hsh(i,j+9)*8,d=14+hsh(j,i+9)*9,t=mul([.052,.058,.092],.75+.5*hsh(i*2,j)),c=[t[0],t[1],t[2]+hsh(i,j+20)*.02];
   if(h>95){walls(u,v,w,d,0,h*.66,c);walls(u,v,w*.76,d*.76,h*.66,h*.9,c);walls(u,v,w*.5,d*.5,h*.9,h,c);if(hsh(i,j+4)<.6){post(F(u,v,h),F(u,v,h+26),.9,[.12,.12,.15],4,.3,20);glow(F(u,v,h+27),[1.1,.12,.06],5,12e3)}else{for(const x of [-1,1])glow(F(u+x*w*.4,v-d*.5,h+1),[1.3,1,.7],4.5,12e3)}}
   else walls(u,v,w,d,0,h,c);
   if(h>60)for(let k=0;k<3;k++)glow(F(u+(hsh(k,i+j)-.5)*1.6*w,v-d-1,10+hsh(i,k+j)*(h*.6)),mul(hsh(k+i,j)<.7?[1,.68,.34]:[.62,.78,1],1.2+1.2*hsh(k,j)),3,12e3)}
  put();
  // one tower lit from below, one with a blue crown, a mast on the hill
  {const [u,v]=[64,205];walls(u,v,17,17,0,236,[.2,.155,.105]);walls(u,v,12,12,236,262,[.27,.2,.13]);post(F(u,v,262),F(u,v,312),2.6,[.5,.36,.2],6,.4,20);glow(F(u,v,314),[1.2,.14,.07],8,12e3);for(const x of [-12,12])glow(F(u+x,v-18,236),[2.2,1.5,.7],8,12e3)}
  {const [u,v]=[-118,250];walls(u,v,19,15,0,176,[.06,.075,.12]);box(F,u-19.5,v-15.5,166,u+19.5,v+15.5,178,[.22,.55,1.05],20);glow(F(u,v-17,172),[.4,.95,2],15,12e3)}
  // streets: avenues running away from the water, the quay, then the suburbs thinning out up the hills
  for(let i=0;i<25;i++)for(let j=0;j<9;j++)glow(F(-586+i*52,200+j*56,7),mul([2.1,1.15,.46],.6+.5*hsh(i,j)),3.2,12e3);
  for(let u=-2100;u<2300;u+=24){const k=exp(-(((u-60)/900)**2));if(hsh(u,4)<.35+.65*k)glow(F(u,186+60*(vn(u*.004,9)-.5),5),mul([2.4,1.32,.54],.35+.75*k),u>-620&&u<760?5:3.4,12e3)}
  for(let i=0;i<620;i++){const t=(hsh(i,70)-.5)*2.1,a=hsh(i,71)**2,R=2520+a*1250,k=exp(-((t/.55)**2));if(hsh(i,74)>.25+.75*k)continue;const up2=R<2750?0:(R-2750)/950*190*(.3+.75*vn(t*5.2+2750,(R-2750)/950*1.4)+.28*vn(t*5.2*4.3,(R-2750)/950*3+2750))*(1-.82*exp(-(((t-.05)/.34)**2)));
   glow(P(sin(t)*R,-farD+cos(t)*R,up2+7),mul(hsh(i,72)<.74?[1.9,1.1,.48]:[1.1,1.25,1.5],.35+.75*hsh(i,73)),2.6,12e3)}
  put();
  // light standing in the air over the streets
  q(F(-1000,330,520),F(1100,330,520),F(1100,330,-260),F(-1000,330,-260),[.25,.14,.075],108);q(F(-330,190,300),F(450,190,300),F(450,190,-150),F(-330,190,-150),[.17,.095,.05],108);
  // ----- the bridge, from the near headland across to the town -----
  const E0=P(-430,-1290),E1=P(-110,188),hb=atan2(E1[0]-E0[0],E1[1]-E0[1]),LB=hypot(E1[0]-E0[0],E1[1]-E0[1]),Z=frameAt(E0,hb),T1=LB*.2,T2=LB*.76,DK=46,TP=178;
  const sag=y=>y<T1?mix(DK+6,TP,(y/T1)**1.25):y>T2?mix(TP,DK+6,((y-T2)/(LB-T2))**.8):DK+7+(TP-DK-7)*(abs(y-(T1+T2)/2)/((T2-T1)/2))**2;
  box(Z,-13,-60,DK-9,13,LB+90,DK,[.15,.062,.04],20);box(Z,-13.4,-60,DK-1.5,13.4,LB+90,DK+1.2,[.46,.25,.13],20);
  for(const y of [T1,T2]){for(const x of [-15,15]){for(let k=0;k<8;k++){const z0=-6+k*23,b=.5+.75*exp(-((k-2.3)**2)/5)+.2*(k>6);box(Z,x-5.2+k*.22,y-6+k*.2,z0,x+5.2-k*.22,y+6-k*.2,z0+23,mul([.47,.165,.085],b),20)}glow(Z(x,y,TP+5),[1.3,.13,.06],8,12e3)}
   for(const z of [72,104,134,160])box(Z,-12,y-3,z,12,y+3,z+8,[.42,.15,.08],20);box(Z,-24,y-13,-8,24,y+13,6,[.12,.115,.13],20);
   for(const x of [-15,15])for(const z of [DK+4,DK+34])glow(Z(x,y-8,z),[2.1,1.15,.55],9,12e3)}
  const N=84;for(let i=0;i<N;i++){const y0=-20+i*(LB+40)/N,y1=y0+(LB+40)/N;for(const x of [-14,14]){post(Z(x,y0,sag(y0)),Z(x,y1,sag(y1)),1.15,[.34,.13,.075],4,1.15,20);glow(Z(x,y0,sag(y0)+1),[2.1,1.6,.95],3,12e3)}
   if(i%2===0)glow(Z(i%4?13:-13,y0,DK+9),[2.3,1.7,1.05],4.4,12e3)}
  for(let i=0;i<22;i++)glow(Z(hsh(i,1)<.5?-6:6,hsh(i,2)*LB,DK+2),hsh(i,1)<.5?[2.2,2.1,1.8]:[1.6,.14,.07],2.4,12e3);
  put();
  // its lights lying on the water toward the eye
  for(let i=1;i<21;i++){const p=Z(0,i/21*LB,.6),a=P(0,0),o=unit([farL[0]-p[0],farL[1]-p[1],0]),s=[-o[1],o[0],0],l=170+170*hsh(i,5),tw=abs(i/21-.2)<.03||abs(i/21-.76)<.03;p[2]=farZ+.6;const w=tw?15:6,b=tw?.42:.2,e=add(p,mul(o,l));q(sub(p,mul(s,w)),add(p,mul(s,w)),add(e,mul(s,w*1.6)),sub(e,mul(s,w*1.6)),mul([1,.56,.26],b*(.6+.8*hsh(i,6))),109,[-1,0,1,1])}
  // shipping: a freighter at anchor, small craft, channel buoys
  {const S=frameAt(P(560,-560),farB+1.2);box(S,-9,-70,0,9,70,10,[.045,.05,.075],20);box(S,-8,44,10,8,62,28,[.11,.11,.13],20);for(let i=0;i<5;i++)glow(S(0,45+i*3,15+i*3),[1.6,1.25,.8],3.4,12e3);glow(S(0,-60,24),[1.7,1.6,1.4],4,12e3);for(let i=0;i<4;i++)glow(S(-9,-45+i*24,12),[1.2,.8,.45],2.8,12e3)}
  for(let i=0;i<15;i++){const p=P(-1100+hsh(i,90)*2400,-1150+hsh(i,91)*1150,4);glow(p,[[1.3,.16,.08],[.2,1.1,.45],[1.5,1.3,1]][i%3],2.8,12e3)}
 });
}

// Summit Gas: the last lights before the pass. Canopy, two pump islands, store, tow truck bay, a tall sign
function station(){
 const {q,post,box,frameAt,lamp,glow}=K,s0=545,o=at(s0,-25);o[2]=height(s0)+.02;const F=frameAt(o,heading(s0)),wh=[.62,.63,.6],red=[.55,.07,.06],dk=[.07,.075,.085];
 // forecourt follows the road edge
 for(let s=500;s<590;s+=5){const d=t=>at(t,-6.25,-.02),f=t=>{const p=at(t,-44);p[2]=height(s0)-.1;return p},m=t=>{const p=at(t,-13);p[2]=mix(height(t),height(s0),.7);return p};q(d(s),d(s+5),m(s+5),m(s),[.2,.2,.205],25);q(m(s),m(s+5),f(s+5),f(s),[.2,.2,.205],25)}
 // kerbed island between the two ways in
 for(let s=527;s<565;s+=2){q(at(s,-7,.16),at(s+2,-7,.16),at(s+2,-9.2,.16),at(s,-9.2,.16),[.6,.74,.64],14);for(const x of [-7,-9.2])q(at(s,x,.17),at(s+2,x,.17),at(s+2,x,-.5),at(s,x,-.5),[.5,.5,.47],5);if(s%4===3){const p=at(s,-8.1,.1);treeCard(p[0],p[1],p[2],1.2,'fern',[.5,.63,.6])}}
 // canopy
 box(F,-7,-9,5.0,5,9,5.75,wh,5);for(const [u0,v0,u1,v1] of [[-7.04,-9.04,-7,9.04],[5,-9.04,5.04,9.04],[-7,-9.04,5,-9],[-7,9,5,9.04]])box(F,u0,v0,5.2,u1,v1,5.55,[1.2,.16,.1],7,[.4,.4,.6,.6]);
 for(const u of [-4,2])for(const v of [-5,5]){box(F,u-.17,v-.17,0,u+.17,v+.17,5,wh,5);}
 for(const u of [-4,2]){box(F,u-.6,-3.6,0,u+.6,3.6,.16,[.5,.5,.47],5);for(const v of [-1.9,1.9]){box(F,u-.32,v-.55,.16,u+.32,v+.55,1.75,wh,5);box(F,u-.34,v-.5,1.25,u+.34,v+.5,1.6,[.75,1.0,1.1],7,[.3,.3,.7,.7]);box(F,u-.33,v-.56,1.75,u+.33,v+.56,2.02,red,5);post(F(u+.35,v+.3,1.4),F(u+.5,v+.45,.4),.03,dk,4)}}
 for(const u of [-5,-1,3])for(const v of [-6,0,6]){box(F,u-.5,v-.5,4.93,u+.5,v+.5,5,[1.25,1.3,1.3],7,[.3,.3,.7,.7]);lamp(F(u,v,4.6),[.86,.96,1],.85,13);glow(F(u,v,4.8),[.75,.85,.95],1.7,330)}
 // store: lit glass front toward the road (u positive), shelves behind
 box(F,-20,-11,-.4,-11,11,4.2,[.46,.44,.4],5);box(F,-20.3,-11.4,4.2,-10.4,11.4,4.75,red,5);q(F(-10.36,-9,4.62),F(-10.36,5,4.62),F(-10.36,5,4.3),F(-10.36,-9,4.3),[1.25,1.1,.8],7,[.4,.4,.6,.6]);
 q(F(-10.96,-9.5,3),F(-10.96,3.5,3),F(-10.96,3.5,.45),F(-10.96,-9.5,.45),[.98,.94,.74],7,[.2,.2,.8,.8]);
 for(let i=0;i<9;i++){const v=-9.3+i*1.45,h=.6+.35*hsh(i,40);q(F(-10.94,v,.45+h*1.4),F(-10.94,v+1.1,.45+h*1.4),F(-10.94,v+1.1,.45),F(-10.94,v,.45),mul([[.35,.1,.08],[.1,.2,.28],[.3,.24,.08],[.12,.24,.12]][i%4],1.1),20)}
 for(let i=0;i<=6;i++)box(F,-11,-9.55+i*2.17,.3,-10.88,-9.45+i*2.17,3.1,dk,5);box(F,-11,-9.6,3,-10.86,3.6,3.15,dk,5);box(F,-11,-9.6,.2,-10.86,3.6,.45,[.3,.3,.3],18,[0,0,13,.3]);
 q(F(-10.95,5.2,3.4),F(-10.95,9.8,3.4),F(-10.95,9.8,-.1),F(-10.95,5.2,-.1),[.22,.23,.25],8);for(let z=.5;z<3.2;z+=.55)post(F(-10.92,5.2,z),F(-10.92,9.8,z),.03,[.12,.12,.13],3);
 lamp(F(-8.6,-3,2.4),[1,.92,.7],1.5,14);glow(F(-10,-3,2.2),[.8,.72,.5],2.6,260);lamp(F(-9.5,7.5,3.8),ORANGE,1.1,11);glow(F(-10.4,7.5,3.9),ORANGE,1.4,280);
 // drinks machines, ice chest, tyres, phone box
 for(const [v,c] of [[4,[.75,.1,.08]],[4.95,[.1,.28,.75]]]){box(F,-10.9,v-.4,0,-10.2,v+.4,1.95,mul(c,.5),5);q(F(-10.18,v-.34,1.85),F(-10.18,v+.34,1.85),F(-10.18,v+.34,.7),F(-10.18,v-.34,.7),c,7,[.3,.3,.7,.7]);glow(F(-9.9,v,1.3),mul(c,.6),.9,160)}
 for(let i=0;i<3;i++)post(F(-10.4,10.5,i*.24),F(-10.4,10.5,i*.24+.22),.36,[.05,.05,.055],10);
 // air and water stand, ice chest, gas cage, bins, oil drums, a string of lamps to the sign, pole lamp at the far end
 {const A0=(u,v)=>(x,y,z)=>F(u+x,v+y,z);let G=A0(-3,11.6);box(G,-.3,-.25,0,.3,.25,1.5,[.6,.12,.08],5);q(G(.31,-.2,1.4),G(.31,.2,1.4),G(.31,.2,1),G(.31,-.2,1),[1.1,1.1,.95],7,[.3,.3,.7,.7]);post(G(.2,.3,1.2),G(.5,.7,.2),.03,dk,5);glow(G(.5,0,1.2),[.8,.78,.65],1,180);
  G=A0(-10.2,-7.6);box(G,-.45,-1,0,.45,1,1.25,[.7,.74,.78],5);q(G(.46,-.9,1.1),G(.46,.9,1.1),G(.46,.9,.55),G(.46,-.9,.55),[.2,.5,1],7,[.3,.3,.7,.7]);
  G=A0(-10.2,12.4);for(let i=0;i<3;i++)for(let j=0;j<2;j++)post(G(-.3+j*.5,-.6+i*.5,.1),G(-.3+j*.5,-.6+i*.5,.95),.17,[.72,.72,.68],8,.15);for(let i=0;i<=6;i++)post(G(.5,-.95+i*.3,0),G(.5,-.95+i*.3,1.5),.02,STEEL,4);for(const z of [.05,.75,1.5])post(G(.5,-.95,z),G(.5,.85,z),.025,STEEL,4);
  for(const [u,v] of [[-4,-4.6],[2,-4.6],[-4,4.6],[2,4.6]])post(F(u+.9,v,0),F(u+.9,v,.95),.09,[.8,.62,.08],7);for(const [u,v] of [[-1,-8.2],[-1,8.2],[-10,2.9]]){post(F(u,v,0),F(u,v,.85),.26,[.16,.2,.2],10,.28);post(F(u,v,.85),F(u,v,1.02),.3,[.1,.12,.12],10,.1)}
  for(let i=0;i<4;i++)post(F(-13+i*.75,13.4+.3*hsh(i,2),0),F(-13+i*.75,13.4+.3*hsh(i,2),.88),.3,[[.12,.24,.36],[.4,.12,.07],[.12,.24,.36],[.3,.3,.28]][i],11,.3);
  const a=F(5,-9,5.5),b=at(512,-11.5,9);for(let i=0;i<14;i++){const g=t=>{const p=lerp(a,b,t);p[2]-=sin(t*PI)*1.6;return p},p=g(i/14);post(p,g((i+1)/14),.015,dk,3);if(i){glow(add(p,[0,0,-.12]),WARM,.45,240);if(i%3===0)lamp(p,WARM,.7,9)}}
  const L0=F(-6,17,0);post(L0,add(L0,[0,0,7]),.1,STEEL,7,.06);post(add(L0,[0,0,7]),add(L0,[0,0,7.2]),.35,[1.2,1.25,1.25],8,.2,7);glow(add(L0,[0,0,6.9]),ICE,2.6,360);lamp(add(L0,[0,0,6.6]),ICE,1.5,21)}
 // the sign
 const P=frameAt(at(512,-11.5),heading(512));post(P(0,0,-.5),P(0,0,9.5),.16,STEEL,8);post(P(1.1,0,-.5),P(1.1,0,9.5),.16,STEEL,8);box(P,-1.5,-.2,9.2,2.6,.2,11.8,[1.15,.17,.1],7,[.35,.35,.65,.65]);box(P,-1.5,-.2,6.6,2.6,.2,9,[.08,.08,.09],5);
 for(const v of [-.23,.23]){const a=v<0?-1.35:2.45,b=v<0?2.45:-1.35;q(P(a,v,11.6),P(b,v,11.6),P(b,v,9.4),P(a,v,9.4),[1.25,1.2,1.1],6,rowUV(12));q(P(a,v,8.9),P(b,v,8.9),P(b,v,6.7),P(a,v,6.7),[1.2,1.15,1],6,rowUV(13))}
 glow(P(.5,-.6,10.5),[1,.2,.12],4.2,420);glow(P(.5,-.6,8.2),[.8,.8,.75],2.6,320);lamp(P(.5,-2,8),[1,.6,.45],.9,15);
 PARKED.push({mesh:'suv',paint:'burgundy',p:F(-.9,.6,.02),h:heading(s0)},{mesh:'sedan',paint:'grey',p:F(-8,-7.2,.02),h:heading(s0)+PI/2});
 K.put()
}
// Timber railway trestle high over the road, with a signal lamp
function trestle(){
 const {q,post,box,frame,lamp,glow}=K,s0=1062,F=frame(s0,0),c=[.23,.155,.105],top=13.5;
 for(const u of [-46,-36,-27,-18.5,-10,10,18.5,27,36,46]){const p=F(u,0,0),g=min(ground(p[0],p[1]),p[2]+9)-p[2]-1;
  for(const [a,b] of [[-3.4,-1.5],[-1.3,-.6],[1.3,.6],[3.4,1.5]]){post(F(u,a*(1+(top-g)/40),g),F(u,b,top-1),.2,c,5,.17)}
  box(F,u-.2,-2.1,top-1,u+.2,2.1,top-.55,mul(c,1.1),8);for(let z=g+3;z<top-2;z+=3.6){const w=1.5+(top-z)*.17;box(F,u-.1,-w,z,u+.1,w,z+.28,mul(c,.9),8);const w2=1.5+(top-z-3.2)*.17;if(z+3.4<top-1)post(F(u,-w,z),F(u,w2,z+3.4),.08,c,4)}}
 for(const v of [-1.25,1.25])box(F,-60,v-.22,top-.55,60,v+.22,top+.1,c,8);for(let u=-60;u<60;u+=.9)box(F,u,-1.9,top+.1,u+.34,1.9,top+.28,mul(c,.7+.5*hsh(u,3)),8);
 for(const v of [-.72,.72])post(F(-60,v,top+.36),F(60,v,top+.36),.055,[.4,.38,.36],4);
 for(const v of [-2.3,2.3]){for(const z of [.75,1.2])post(F(-46,v,top+z),F(46,v,top+z),.045,mul(c,1.2),4);for(let u=-46;u<=46;u+=4)post(F(u,v*.8,top),F(u,v,top+1.25),.06,mul(c,1.2),4)}
 for(const e of [-1,1])for(const v of [-2.2,2.2])post(F(e*10,v,top-5),F(e*4,v*.7,top-.6),.15,c,5);
 q(F(-1.5,-1.62,top-.0),F(1.5,-1.62,top),F(1.5,-1.62,top-.75),F(-1.5,-1.62,top-.75),[.95,.75,.25],6,[.26,(11*228+60)/3192,.9,(11*228+200)/3192]);
 for(const e of [-1,1]){const p=F(e*7.6,-3,3.4);post(F(e*7.6,-3,-.5),p,.06,ASH,5);post(p,add(p,[0,0,.25]),.14,[1.3,.9,.5],6,.1,7);glow(p,ORANGE,1.8,320);lamp(add(p,[0,0,.3]),ORANGE,1.9,17)}
 post(F(13,-2.4,top),F(13,-2.4,top+4),.08,ASH,5);box(F,12.7,-2.75,top+3.1,13.3,-2.4,top+4.3,[.05,.05,.05],5);glow(F(13,-2.9,top+3.9),[1,.12,.06],2.8,420);post(F(13,-2.78,top+3.9),F(13,-2.74,top+3.9),.12,[1.4,.2,.1],8,.12,7);
 K.put()
}
