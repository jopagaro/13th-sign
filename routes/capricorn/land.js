// ---------- CAPRICORN: the land. Blackwell's Mountain: dry gold grass, chaparral and oaks in its folds, rock where it is steep; the sea to the south-west,
// the city's hill and the bay to the north-east, ranges all round in the haze ----------
// The flora and the trees' picture are Taurus's (../taurus/land.js: card, bough, shrub, boulder, oakArt, oak, standIn, cypress, copied as they are).
const table=(T,s)=>{let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[i],b=T[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],q))};
// ----- the road's points: every four metres, in cells of forty. [x, y, z, right x, right y, s, kind (kindAt)]
const GS=new Map(),GC=40,ROADPTS=[],FARPTS=[];
{const put=e=>{const k=floor(e[0]/GC)*4096+floor(e[1]/GC);GS.has(k)||GS.set(k,[]);GS.get(k).push(e);ROADPTS.push(e);if(ROADPTS.length%6===1)FARPTS.push(e)};
 for(let s=roadStart+2;s<roadEnd-1;s+=4){const p=at(s),h=heading(s);put([p[0],p[1],p[2],cos(h),-sin(h),s,kindAt(s)])}
 for(const e of AVPTS)put(e)}                          // the school's avenue past the road's start (gates.js)
let gNear=0,gS=0,gE=0,zNear=0,gKind=0,gBank=0;   // gBank (w3-mountain): how much the last ground() point was lifted into a cut bank
function nearest(x,y,wide=false){let dn=1e9,best=null;
 if(!wide){const ci=floor(x/GC),cj=floor(y/GC);for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=GS.get(i*4096+j);if(L)for(const p of L){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}}}
 if(!best)for(const p of FARPTS){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}
 return [dn,best]}
// ----- the mountain's own shape, away from the road: a ridge from the foot by the sea (the gatehouse) up to the top and down to the city's hill, falling away
// on both flanks to a plain; south-west of the foot the plain goes down to the sea. Spurs and gullies down the flanks
const SW=[sin(PI*1.222),cos(PI*1.222)];                                   // the way down the face, towards the sea
const RIDGE=(()=>{const g=at(0),t=MTN.top,e=at(M.end),f=[e[0]+sin(.78)*2600,e[1]+cos(.78)*2600];return [[g[0]-SW[0]*-500,g[1]-SW[1]*-500,8],[g[0],g[1],40],[t[0],t[1],MTN.top[2]+18],[e[0],e[1],110],[f[0],f[1],12]]})();
function ridgeAt(x,y){let best=1e9,z=0,tt=0;for(let i=0;i<RIDGE.length-1;i++){const a=RIDGE[i],b=RIDGE[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/l2),d=hypot(x-a[0]-dx*t,y-a[1]-dy*t);
 if(d<best){best=d;z=mix(a[2],b[2],i===2?1-(1-t)**1.4:t);tt=i+t}}return [best,z,tt]}
// the sea: past this distance south-west of the gatehouse (wavering), the land is under water
const coastD=(x,y)=>x*SW[0]+y*SW[1]-(720+140*(vn(x*.0009+3,y*.0009)-.5)*2+40*(vn(x*.004,y*.004)-.5));
const BC=new Map();
function baseRaw(x,y){const [d,zr,t]=ridgeAt(x,y),W=(420+260*sm(1,2,t)+300*sm(3,4,t))*(1-.55*exp(-(((t-2)/.22)**2)));
 const plain=22+10*(vn(x*.0011,y*.0011)-.5),fall=1/(1+(d/W)**2.2);
 const n1=vn(x*.0035+.5,y*.0035)-.5,n2=vn(x*.012,y*.012+7)-.5,n3=vn(x*.0009+3,y*.0009+1)-.5;
 // spurs and gullies running down the flanks: ridged noise across the fall line
 const g=1-abs(2*vn(x*.006+y*.004,y*.006-x*.004)-1);
 let h=plain+(zr-plain)*fall+(n1*70+g*38-14)*sm(60,400,d)*fall*1.2+n3*60*sm(1500,4000,d)+n2*6;
 const c=coastD(x,y);if(c>-200)h=mix(h,-4-min(40,c*.03),sm(-200,60,c));
 // fix-sunday (the atlas): the school's mountain the road comes down from (route.js SCHOOLHILL), and past Ascension Head the strait, Ascension Bridge
 // over it, and Port Aurelia on the far shore: Harbour Heights over the Marina, downtown on the left, the Presidio's woods and the ocean on the right
 h+=SCHOOLHILL(x,y);
 const [u,v]=strait(x,y);if(u>-300){const n=vn(x*.003+5,y*.003)-.5,s1=-60+60*n,s2=1560+60*n;   // w3-head: the piece is the headland (was s1 250, s2 1880): the far shore where its bridge lands
  if(u<s2-200)h=mix(h,-16,sm(s1-90,s1+120,u));                                       // the headland falls to the water
  else{const city=10+16*sm(s2-60,s2+500,u)+92*exp(-(((u-s2-650)/430)**2+((v+250)/620)**2))+40*exp(-(((u-s2-1500)/700)**2+((v+1500)/900)**2))+24*(vn(x*.002,y*.002)-.5);
   h=mix(-16,city,sm(s2-180,s2+40,u))*(1-sm(1900,2400,v+180*n))+(-16)*sm(1900,2400,v+180*n)}}
 return h}
// where a point is from the road's end at Ascension Head: u ahead across the strait, v to the right
const STRAIT=(()=>{const {e,A}=CAPHEAD;return {e,A,B:[A[1],-A[0]]}})();   // w3-head: along the shared piece's bridge, from the head (head.js; was the last straight's line)
function strait(x,y){const {e,A,B}=STRAIT,dx=x-e[0],dy=y-e[1];return [dx*A[0]+dy*A[1],dx*B[0]+dy*B[1]]}
const inStrait=(x,y)=>{const [u,v]=strait(x,y);return u>420&&(u<1700||v>2500)}
function base(x,y){const i=floor(x/20),j=floor(y/20),u=x/20-i,v=y/20-j,g=(a,b)=>{const k=a*65536+b;let z=BC.get(k);if(z===undefined){z=baseRaw(a*20,b*20);BC.set(k,z)}return z};
 return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)}
// the places that stand level: [x, y, radius, height] (filled in by places.js: the forecourt, the top, the dome's rise, the street)
const LEVEL=[];
function placeLevel(x,y){let w=0,z=0;for(const [a,b,r,h,soft] of LEVEL){const d=hypot(x-a,y-b),q=1-sm(r,r+(soft||14),d);if(q>w){w=q;z=h}}return w>0?[z,w]:null}
// height of the land at a world point: the mountain lifted or cut to the road (the road's heights spread smoothly round it), level across the road itself
function ground(x,y){
 let [dn,p]=nearest(x,y);if(dn>150)[dn,p]=nearest(x,y,true);
 gNear=dn;gS=p[5];gE=(x-p[0])*p[3]+(y-p[1])*p[4];zNear=p[2];gKind=p[6];
 let a=0,b=0,dmin=1e9,far2=1e9;const ci=floor(x/GC),cj=floor(y/GC);
 if(dn<240)for(let i=ci-4;i<=ci+4;i++)for(let j=cj-4;j<=cj+4;j++){const L=GS.get(i*4096+j);if(L)for(let k=0;k<L.length;k+=2){const q=L[k],dx=x-q[0],dy=y-q[1],d2=dx*dx+dy*dy+30,w=1/(d2*d2);if(d2<dmin)dmin=d2;if(d2<far2&&abs(q[5]-p[5])>60)far2=d2;a+=w*(q[2]-.3-base(q[0],q[1]));b+=w}}
 const B=base(x,y),lift=b?a/b*(1-sm(120,190,sqrt(dmin))):0,n1=vn(x*.05,y*.05)-.5,n2=vn(x*.17+9,y*.17)-.5;
 let h=B+lift+(n1*3+n2*1)*sm(12,40,dn);
 // w3-mountain: the road benched into the hill. On the uphill side the land is no longer drawn down flat to the road for 19 m: it rises from the ditch
 // in a cut bank (faced with rock by slopes.js), steepest on the climb and the far side, gentler on the hills road. Nothing changes where another
 // leg of the road is within 60 m (inside the hairpins: far2), so the land is continuous where the nearest leg changes
 const dz=h-p[2],kb=p[6]===2||p[6]===4?1:p[6]===0&&p[5]>M.fork+40?.55:0,fac=dz>0&&kb?kb*sm(900,3600,far2):0;gBank=0;
 h=mix(p[2]-.28,h,mix(sm(5.5,19,dn),sm(5,9.5,dn),fac));
 if(fac>0){const wi=sm(5,9.5,dn)*(1-sm(20,34,dn));gBank=wi*fac;h+=(dz*.9+1.3*sm(0,1.5,dz))*gBank}
 const pl=placeLevel(x,y);if(pl)h=mix(h,pl[0],pl[1]);
 return headGround(x,y,h)}   // w3-head: under the shared head's land, and up to it at its edges
// how wooded it is (open country), the air, no leaves falling
function woodOf(s){const f=1-sm(WOODS_END-150,WOODS_END+120,s);return [.30*f,.95-.32*f,1-.16*f,0]}   // w3-mountain: under the redwoods of School Hill the shade is deeper and the sky's light less
const leavesAt=()=>0,litter=()=>0,drift=()=>0;
// ----- what grows here: cards and boughs from the flora picture -----
const FL=(i,j=0)=>[i*.25+.003,j*.5+.004,i*.25+.247,j*.5+.496];
function card(x,y,z,h,w,col,cell,ang=rnd()*PI,k=4){for(const a of [ang,ang+PI/2]){const u=[cos(a)*w,sin(a)*w,0],N=[-sin(a),cos(a),.25];K.q([x-u[0],y-u[1],z+h],[x+u[0],y+u[1],z+h],[x+u[0],y+u[1],z],[x-u[0],y-u[1],z],col,k,cell,N)}}
function bough(o,az,len,rise,roll,cell,col,k=4){const u=[cos(az),sin(az),rise],l=hypot(...u),U=mul(u,len/l),side=[-sin(az),cos(az),0],v=add(mul(cross(side,mul(U,1/len)),-cos(roll)),mul(side,sin(roll))),V=mul(v,len*.5),N=unit(add(cross(mul(U,1/len),v),[0,0,.7]));
 K.q(add(o,V),add(add(o,U),V),sub(add(o,U),V),sub(o,V),col,k,cell,N)}
const tuft=(x,y,z,h,c)=>card(x,y,z-.04,h,h*.55,c,FL(3,1),rnd()*PI);
function shrub(x,y,z,r,c,cell=2,n=12){for(let i=0;i<n;i++){const a=i*2.4+rnd(),e=rnd();bough([x+cos(a)*r*.18*e,y+sin(a)*r*.18*e,z+r*.10],a,r*(.75+.5*rnd()),.15+1.5*e*e,(rnd()-.5)*2.2,FL(cell,1),mul(c,.62+.5*rnd()))}}
function boulder(x,y,z,r,id,c=[.80,.76,.68],k=8){const P=(a,b)=>{const t=a/6*TAU+hsh(id,9),f=b/3*PI/2,g=r*(.82+.36*hsh(id+(a%6)*3,b+1));return {p:[x+cos(t)*cos(f)*g*1.15,y+sin(t)*cos(f)*g,z+sin(f)*g*.72],N:[cos(t)*cos(f),sin(t)*cos(f),sin(f)]}};
 for(let b=0;b<3;b++)for(let a=0;a<6;a++){const A1=P(a,b+1),B=P(a+1,b+1),C=P(a+1,b),D=P(a,b);K.q4(A1.p,B.p,C.p,D.p,[a/6*r,b*.3*r],[(a+1)/6*r,b*.3*r],[(a+1)/6*r,(b+1)*.3*r],[a/6*r,(b+1)*.3*r],c,k,[A1.N,B.N,C.N,D.N])}}
// ----- the trees' own picture, painted when the page starts: 1024 x 1024, four cells of 512 -----
// 2048 x 1024, cells of 512: (0,0) and (1,0) clumps of valley-oak leaves, lit from above, for the crowns built close by; (2,0), (3,0) and (0,1) whole oaks, for the hills; (1,1) an Italian cypress; (2,1) a round bush
function oakArt(){
 const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;const g=cv.getContext('2d');let sd=77;const R=()=>((sd=Math.imul(1664525,sd)+1013904223|0)>>>0)/4294967296;
 const col=(r,gg,b,k)=>`rgb(${Math.min(255,r*k)|0},${Math.min(255,gg*k)|0},${Math.min(255,b*k)|0})`;
 // a leaf: a small lobed oval, its colour from the palette, lighter where the light falls (l from 0 to 1)
 const PAL=[[60,68,40],[72,78,46],[52,60,34],[82,86,52],[94,90,58],[104,98,62],[66,74,40],[48,54,34]];
 const leaf=(x,y,s,a,l,autumn=.12)=>{const p=R()<autumn?[128+30*R(),108+24*R(),66+16*R()]:PAL[(R()*PAL.length)|0],k=.38+1.05*l+.12*(R()-.5);g.fillStyle=col(...p,k);g.save();g.translate(x,y);g.rotate(a);g.beginPath();
  g.ellipse(0,0,s,s*.55,0,0,6.283);g.ellipse(-s*.45,s*.35,s*.45,s*.3,.5,0,6.283);g.ellipse(s*.2,-s*.4,s*.45,s*.3,-.4,0,6.283);g.fill();g.restore()};
 // a cluster of leaves on a sphere seen from the side: (cx, cy) centre, r radius; leaves further back are painted first and darker
 const blob=(cx,cy,r,n,s,lift=0)=>{const L=[];for(let i=0;i<n;i++){let u,v,w;do{u=R()*2-1;v=R()*2-1}while(u*u+v*v>1);w=Math.sqrt(1-u*u-v*v);
   // the edge is ragged: some leaves stand out past it
   const k=1+.18*(R()-.3);L.push([cx+u*r*k,cy+v*r*k*.86,w,u,v])}
  L.sort((a,b)=>a[2]-b[2]);for(const [x,y,w,u,v] of L){const l=Math.max(0,Math.min(1,.12+.30*w+.42*(-v*.75-u*.3)+lift+.22*(R()-.5)));leaf(x,y,s*(.7+.6*R()),R()*6.283,l,.06)}};
 const twig=(x0,y0,x1,y1,w,c='#3a2e24')=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+(R()-.5)*40,(y0+y1)/2+(R()-.5)*30,x1,y1);g.stroke()};
 // the two clumps: a ball of five to seven smaller clusters (a live oak's crown is a mass of them, round, no daylight under each)
 for(const [ox,seed] of [[0,11],[512,29]]){sd=seed;const cx=ox+256,cy=260;
  const B=[[0,0,150]];for(let i=0;i<7;i++){const a=Math.PI*2*R(),d=70+50*R();B.push([Math.cos(a)*d*1.1,Math.sin(a)*d*.9,70+45*R()])}
  B.sort((a,b)=>b[1]-a[1]);for(const [x,y,r] of B)blob(cx+x,cy+y,r,Math.round(r*r*.17),7,(-y/200)*.2)}
 // whole oaks: a short trunk forking low into heavy limbs, a crown wider than it is tall (cw: half its width, ch: half its height, top: where its middle is), its lower edge flat-ish
 const whole=(ox,oy,seed,cw,ch,top,lean=0)=>{sd=seed;const cx=ox+256,base=oy+505;g.fillStyle='#2f261e';
  const limb=(x0,y0,x1,y1,w0,w1)=>{g.beginPath();const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;g.moveTo(x0+nx*w0,y0+ny*w0);g.quadraticCurveTo((x0+x1)/2+nx*w0*.6+(R()-.5)*20,(y0+y1)/2+ny*w0*.6,x1+nx*w1,y1+ny*w1);g.lineTo(x1-nx*w1,y1-ny*w1);g.quadraticCurveTo((x0+x1)/2-nx*w0*.6,(y0+y1)/2-ny*w0*.6,x0-nx*w0,y0-ny*w0);g.fill()};
  const fk=oy+top+ch*.75;limb(cx,base,cx+lean*.3,fk,22,15);for(let i=0;i<6;i++){const x=(i%2?1:-1)*cw*(.25+.5*R())+lean,y=oy+top+ch*(.1-.5*R());limb(cx+lean*.3,fk,cx+x,y,13,6);limb(cx+x,y,cx+x*1.05+(R()-.5)*30,y-40-30*R(),6,2)}
  const B=[];for(let i=0;i<40;i++){const a=Math.PI*2*R(),d=R()**.55,r=40+34*R(),dy=Math.sin(a)*d*ch*(Math.sin(a)>0?.62:1);B.push([Math.max(-250+r,Math.min(250-r,Math.cos(a)*d*cw+lean*(1-d))),oy+top+20+dy,r])}
  B.sort((a,b)=>b[1]-a[1]);for(const [x,y,r] of B)blob(cx+x,y,r,Math.round(r*r*.22),5,(oy+top-y)/400)};
 whole(1024,0,5,205,190,215);whole(1536,0,6,170,180,225,-20);whole(0,512,7,195,170,240,30);
 // an Italian cypress: tall, narrow, a rounded point; made of upright sprays, each lit on the side towards the light, dark in the gaps between them
 {sd=9;const cx=512+256,top=512+14,bot=512+506;const W=y=>{const t=(y-top)/(bot-top);return 70*Math.pow(Math.sin(Math.min(1,t*1.25)*Math.PI*.5),.6)*(1-.28*t)+3};
  g.fillStyle='#141c10';g.beginPath();g.moveTo(cx,top+6);for(let y=top+6;y<=bot;y+=6)g.lineTo(cx+W(y)*.72,y);for(let y=bot;y>=top+6;y-=6)g.lineTo(cx-W(y)*.72,y);g.fill();
  const CP=[[46,62,32],[58,74,38],[40,54,28],[66,82,42],[78,90,48],[52,64,30]];
  const L=[];for(let i=0;i<1500;i++){const y=top+(bot-top)*R()**.85,w=W(y),u=(R()*2-1)*1.04;L.push([cx+u*w,y,Math.sqrt(Math.max(0,1-u*u)),u])}L.sort((a,b)=>a[2]-b[2]);
  for(const [x,y,d,u] of L){const p=CP[(R()*CP.length)|0],len=16+16*R(),lean=u*.35+(R()-.5)*.3,l=Math.max(0,.18+.62*d+.30*(-u)-.12*(y-top)/(bot-top));
   // a spray: a dark underside, then a few lit strokes from its foot up
   g.save();g.translate(x,y);g.rotate(lean);g.fillStyle=col(...p,.35+.4*l);g.beginPath();g.ellipse(0,-len*.4,5.5,len*.62,0,0,6.283);g.fill();
   for(let k=0;k<5;k++){g.fillStyle=col(...CP[(R()*CP.length)|0],.55+.95*l*(.7+.5*R()));g.beginPath();g.ellipse((R()-.5)*6,-len*(.2+.5*R()),1.6+R(),len*(.18+.14*R()),(R()-.5)*.5,0,6.283);g.fill()}g.restore()}}
 // a round bush: coyote brush, dull green, on the hills and by the road
 {sd=13;blob(1024+256,512+330,170,4200,5,.05);blob(1024+170,512+380,110,1800,5,0);blob(1024+350,512+390,100,1500,5,0)}
 return cv}
const BARK=[.30,.27,.24],OAKLEAF=[.50,.58,.36];
// cells of the trees' picture (k 28): two clumps of leaves, a whole oak, a cypress
const CELL=(i,j)=>[i*.25+.0015,j*.5+.003,(i+1)*.25-.0015,(j+1)*.5-.003],OAKC=[CELL(0,0),CELL(1,0)],OAKW=[CELL(2,0),CELL(3,0),CELL(0,1)],CYPW=CELL(1,1),BUSH=CELL(2,1);
// a card of the trees' picture centred at o, w wide and h high, facing az; N at its four corners (spherical, from the crown's middle); col: tint and, in alpha, how much open sky it sees
function leafCard(o,az,w,h,tilt,cell,col,N){const U=[cos(az)*w/2,sin(az)*w/2,0],V=[-sin(az)*sin(tilt)*h/2,cos(az)*sin(tilt)*h/2,cos(tilt)*h/2];
 K.q4(add(sub(o,U),V),add(add(o,U),V),sub(add(o,U),V),sub(sub(o,U),V),[cell[0],cell[1]],[cell[2],cell[1]],[cell[2],cell[3]],[cell[0],cell[3]],col,28,N)}
// a valley oak: a short thick trunk forking low into three to five heavy limbs that climb and then reach out level; a broad dome of clumps of small leaves on them.
// r: how far the crown reaches; hero: more of everything (the two over the table)
function oak(x,y,z,r,hero=false){
 if(typeof TREES!=='undefined'&&!hero&&r>2){const n=ground(x,y-8)-ground(x,y+8);return (n>.6||hsh(x*.31,y*.17)<.45?TREES.liveOak:TREES.valleyOak)(x,y,z,r*1.05)}   // fix-trees: shared oaks (limbs, attached clumps)
 const {post}=K,h1=hero?2.9:max(1.8,r*.24),lean=[(hsh(x,y)-.5)*.7,(hsh(y,x)-.5)*.7],fork=[x+lean[0]*.4,y+lean[1]*.4,z+h1],tr=r*.05+.24;
 // the trunk, wider at the foot, and the roots spreading into the ground
 post([x,y,z-.5],[x,y,z+.5],tr*1.35,BARK,10,tr*1.05,3);post([x,y,z+.5],fork,tr*1.05,BARK,10,tr*.9,3);
 for(let i=0;i<5;i++){const a=i/5*TAU+hsh(i,x)*.8;post([x+cos(a)*tr*.4,y+sin(a)*tr*.4,z+.55],[x+cos(a)*tr*2.6,y+sin(a)*tr*2.6,z-.12],tr*.42,BARK,5,tr*.12,3)}
 const L=hero?5:3+floor(hsh(x,y)*2.99),C=[x+lean[0],y+lean[1],z+h1+r*.50],RX=r*.80,RZ=r*.64,tips=[];
 for(let i=0;i<L;i++){const a=i/L*TAU+hsh(x,i)*1.1,out=r*(.45+.2*hsh(i,y)),up=r*(.42+.2*hsh(y,i));let p=fork,rad=tr*(L>3?.62:.7);
  for(let j=1;j<=4;j++){const q=j/4,d=out*q,b=a+.18*sin(j*1.7+i),np=[fork[0]+cos(b)*d,fork[1]+sin(b)*d,z+h1+up*(1-(1-q)**2.2)-r*.05*q*q];post(p,np,rad,BARK,j<3?7:5,rad*.74,3);
   if(j===2||j===3){const c=a+(hsh(i,j)-.5)*2.2,l=r*(.22+.12*hsh(j,i));post(np,[np[0]+cos(c)*l,np[1]+sin(c)*l,np[2]+l*.45],rad*.5,BARK,4,rad*.2,3)}
   p=np;rad*=.74}tips.push(p)}
 // the crown: clumps over the outside of a flattened dome, more of them up top; the ones inside see less sky
 const n=round((hero?3.4:3.0)*(r*r*.9+20)),M=hero?7:3+floor(r*.25),sub=[];
 for(let i=0;i<M;i++){let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*1.2-.3}while(u*u+v*v+w*w>1||u*u+v*v+w*w<.45);sub.push([u*.5,v*.5,w*.5,.6+.25*rnd()])}
 for(let i=0;i<n;i++){const S_=sub[i%M];let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*2-1}while(u*u+v*v+w*w>1);u=S_[0]+u*S_[3];v=S_[1]+v*S_[3];w=S_[2]+w*S_[3]*.8;
  const o=[C[0]+u*RX,C[1]+v*RX,C[2]+w*RZ],sz=r*(.32+.14*rnd()),Nn=unit([u*.75+(u-S_[0])*.8,v*.75+(v-S_[1])*.8,(w*1.4+.3)*.75+(w-S_[2])*.8]),sky=clamp(.25+.5*hypot(u,v,w)+.3*w+.25*hypot(u-S_[0],v-S_[1],w-S_[2])/S_[3]),tint=mul([.80,.86,.72],.9+.2*rnd());
  tint[3]=sky;leafCard(o,rnd()*PI,sz,sz*.86,(rnd()-.5)*.6,OAKC[i&1],tint,Nn)}
 // a few clumps low down round the limbs' ends, where the crown hangs over
 for(const t of tips){for(let k=0;k<3;k++){const o=add(t,[(rnd()-.5)*r*.3,(rnd()-.5)*r*.3,.2+rnd()*.6]),sz=r*(.18+.08*rnd()),Nn=unit([o[0]-C[0],o[1]-C[1],(o[2]-C[2])*.6]);const tint=[.86,.88,.8,.36];leafCard(o,rnd()*PI,sz,sz*.86,0,OAKC[k&1],tint,Nn)}}}
// trees on the hills, too far to need building: two cards of the picture across each other. kind 0 a valley oak, 1 a cypress; w wide and h high
function standIn(x,y,z,w,h,kind=0,t=1){const cell=kind===2?BUSH:kind?CYPW:OAKW[floor(hsh(x+3,y)*3)],base=kind===2?.12:kind?.06:.03,a=hsh(x,y)*PI;
 for(const b of [a,a+PI/2]){const U=[cos(b)*w/2,sin(b)*w/2,0],o=[x,y,z-h*base];const tint=kind===2?[.27*t,.33*t,.20*t,.7]:kind?[.62*t,.72*t,.60*t,.75]:[.80*t,.86*t,.72*t,.8],fl=hsh(y,x)<.5;
  const c0=fl?cell[2]:cell[0],c2=fl?cell[0]:cell[2];K.q4(add(sub(o,U),[0,0,h]),add(add(o,U),[0,0,h]),add(o,U),sub(o,U),[c0,cell[1]],[c2,cell[1]],[c2,cell[3]],[c0,cell[3]],tint,28,[[-U[0]/w*1.2,-U[1]/w*1.2,.8],[U[0]/w*1.2,U[1]/w*1.2,.8],[U[0]/w*1.6,U[1]/w*1.6,-.2],[-U[0]/w*1.6,-U[1]/w*1.6,-.2]].map(unit))}}
// an Italian cypress close by: four cards of the picture round a dark core, so it is round from every side
// a redwood or a fir in a gully, close by: the cypress's sprays, broader, darker, on a tall straight trunk
// a redwood or a fir in a gully, close by: a straight red-brown trunk and tiers of dark boughs, each a cone, smaller up to the point
function fir(x,y,z,h){if(typeof TREES!=='undefined')return TREES.fir(x,y,z,h,{lod:1});const w=h*.30;K.post([x,y,z-.3],[x,y,z+h*.95],w*.08,[.30,.17,.11],7,w*.02,6);
 for(let i=0;i<6;i++){const t=i/6,z0=z+h*(.16+.80*t),r0=w*(1-t*.82)*(.9+.2*hsh(x+i,y));K.post([x,y,z0],[x,y,z0+h*.22],r0,mul([.075,.10,.06],.85+.3*hsh(i,x)),7,r0*.12,7)}}
function cypress(x,y,z,h){const w=h*.27,a=hsh(x,y)*PI;K.post([x,y,z-.2],[x,y,z+h*.78],w*.19,[.10,.12,.08],7,w*.025,5);K.post([x,y,z+h*.1],[x,y,z+h*.62],w*.27,[.12,.15,.09],7,w*.11,5);
 for(let i=0;i<6;i++){const b=a+i*PI/6,U=[cos(b)*w/2,sin(b)*w/2,0],o=[x,y,z-h*.02];const tint=[.95,1.0,.88,.7];
  K.q4(add(sub(o,U),[0,0,h]),add(add(o,U),[0,0,h]),add(o,U),sub(o,U),[CYPW[0],CYPW[1]],[CYPW[2],CYPW[1]],[CYPW[2],CYPW[3]],[CYPW[0],CYPW[3]],tint,28,[[-cos(b),-sin(b),.5],[cos(b),sin(b),.5],[cos(b),sin(b),0],[-cos(b),-sin(b),0]].map(unit))}}
const GOLD=[[1.02,.86,.62],[.92,.80,.58],[.80,.78,.55],[1.10,.95,.70]];
// places that keep the ground clear for themselves: [x, y, radius]
const CLEAR=[];const keepOff=(x,y)=>CLEAR.some(([a,b,r])=>hypot(x-a,y-b)<r);

// ----- the ground itself: tiles of five metres within 130 m of the road, further off of forty -----
// k 10 by the road: co.r dry grass, g green (in the folds and on the side away from the sun), b brightness; k 15 the hills beyond (gold grass and oaks)
function terrain(){
 const T=5,tiles=new Map(),V=new Map(),R=130;
 ROADPTS.forEach((p,i)=>{if(i%2)return;for(let i=floor((p[0]-R)/T);i<=(p[0]+R)/T;i++)for(let j=floor((p[1]-R)/T);j<=(p[1]+R)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<R)tiles.set(i*65536+j,[i,j])});
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){const x=i*T+(hsh(i,j)-.5)*1.6,y=j*T+(hsh(j,i)-.5)*1.6;let z=ground(x,y);const dn=gNear,cr=gBank>.02?7.5:11;if(dn<cr)z=min(z,zNear-.22*sm(cr,6,dn)-.05);   /* w3-mountain: a cut bank's land comes up to 7.5 m (slopes.js faces the step) */else z-=.6*sm(R-12,R+4,dn);v=[x,y,z];
   const dry=.62+.38*vn(x*.03,y*.03),L=max(lawnAt(x,y),typeof summitAt==='function'?summitAt(x,y)*.85:0),Wd=woodsAt(x,y)*(1-L),cu=(base(x+14,y)+base(x-14,y)+base(x,y+14)+base(x,y-14))/4-base(x,y),hol=sm(.12,1.1,cu)*(1-L)*(1-Wd),rdg=sm(.1,.9,-cu)*(1-L)*(1-Wd);   /* w3-mountain: the hollows stay greener and darker into summer, the spurs burn paler */v.c=[sqrt(dry*(1-L)*(1-Wd)*(1-.5*hol)),sqrt(mix(mix(.12+.32*vn(x*.05+3,y*.05),.95,L),.5,Wd)+.42*hol),sqrt((.92+.1*vn(x*.07,y*.07))*(1-.3*Wd)*(1-.22*hol+.07*rdg)),Wd*.85];/* Wd: the redwoods' floor (fix-sunday) */V.set(k,v)}return v};   // L: the school's lawns (gates.js)
 const N=(i,j)=>{const v=vtx(i,j);if(!v.N){const a=vtx(i-1,j),b=vtx(i+1,j),c=vtx(i,j-1),d=vtx(i,j+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/12)*4096+floor(j/12);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 K.group({far:6000},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1);if(max(a[2],b[2],c[2],d[2])<-2)continue;
   K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[a.c,b.c,c.c,d.c],10,[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)])}K.put()}});
 // beyond, in larger pieces, far into the haze
 const MM=40,C=new Map(),cv=(i,j)=>{const k=i*4096+j;let v=C.get(k);if(!v){const x=i*MM+(hsh(i,j+50)-.5)*14,y=j*MM+(hsh(j,i+50)-.5)*14;const z=ground(x,y);v=[x,y,z-.6-.9*(1-sm(R-50,R-10,gNear))-7*(1-sm(R-75,R-28,gNear))];   /* w3-mountain (land pass): deeper under the near ground */v.c=typeof HILLS==='object'?HILLS.cover(base,x,y):[0,0,0,.5];   /* w3-mountain (land pass): the shared hills' cover (oak wood, chaparral, rock, tone) for k 15 */v.dn=gNear;C.set(k,v)}return v};
 const cn=(i,j)=>{const v=cv(i,j);return v.N=v.N||unit(cross(sub(cv(i+1,j),cv(i-1,j)),sub(cv(i,j+1),cv(i,j-1))))};
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 {const {e,A,B}=STRAIT;for(const [a,b] of [[3600,-2600],[3600,2600]]){const q=[e[0]+A[0]*a+B[0]*b,e[1]+A[1]*a+B[1]*b];lo[0]=min(lo[0],q[0]+2200);lo[1]=min(lo[1],q[1]+2200);hi[0]=max(hi[0],q[0]-2200);hi[1]=max(hi[1],q[1]-2200)}}   // the far shore (fix-sunday)
 const I0=floor((lo[0]-2200)/MM),I1=Math.ceil((hi[0]+2200)/MM),J0=floor((lo[1]-2200)/MM),J1=Math.ceil((hi[1]+2200)/MM);
 K.group({far:6500,flat:1},()=>{for(let a=I0;a<I1;a+=8)for(let b=J0;b<J1;b+=8){for(let i=a;i<a+8;i++)for(let j=b;j<b+8;j++){const p=[cv(i,j),cv(i+1,j),cv(i+1,j+1),cv(i,j+1)];if(max(...p.map(v=>v.dn))<R-30||max(...p.map(v=>v[2]))<-2)continue;
   K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>v.c),15,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)])}K.put()}});
 // the sea, and the bay beyond the city: one sheet where the land is under water, in squares of 250 m, larger out to the horizon
 K.group({far:5e4,flat:1},()=>{const E=[];let v=-30000;while(v<30000){E.push(v);const a=abs(v);v+=a<6000?250:a<12000?600:2000}E.push(30000);
  for(let i=0;i<E.length-1;i++){for(let j=0;j<E.length-1;j++){const xs=[E[i],E[i+1]],ys=[E[j],E[j+1]],far=hypot((xs[0]+xs[1])/2-1000,(ys[0]+ys[1])/2-1500)>7000;
   const dry=far?((E[i]+E[i+1])/2*SW[0]+(E[j]+E[j+1])/2*SW[1]<300&&!inBay((E[i]+E[i+1])/2,(E[j]+E[j+1])/2)&&!inStrait((E[i]+E[i+1])/2,(E[j]+E[j+1])/2)):[[0,0],[1,0],[1,1],[0,1]].every(([a,b])=>base(xs[a],ys[b])>1.5);if(dry)continue;
   K.q4([xs[0],ys[1],0],[xs[1],ys[1],0],[xs[1],ys[0],0],[xs[0],ys[0],0],[0,0],[0,0],[0,0],[0,0],[.15,1,1,1],14,[0,0,1])}if(i%6===0)K.put()}});
}
// the bay, north-east past the city: far off it is water too
const inBay=(x,y)=>{const e=RIDGE[4];return hypot(x-e[0]-2500,y-e[1]-1800)<5200};

// ----- what grows here: gold grass in tufts, chaparral (dark, round, close together on the steep faces), oaks in the folds, rock -----
function country(){
 K.group({far:520},()=>{const seen=new Set();for(const p of ROADPTS){if(p[6]===5)continue;const cell=floor(p[0]/26)*4096+floor(p[1]/26);
  for(let i=0;i<5;i++){const e=rnd()<.5?-1:1,d=6.5+70*rnd()**1.6,x=p[0]+p[3]*e*d+(rnd()-.5)*4,y=p[1]+p[4]*e*d+(rnd()-.5)*4;if(keepOff(x,y))continue;const z=ground(x,y);if(gNear<6.2)continue;const q=rnd();
   if(q<.50){const n=3+floor(rnd()*6),c=GOLD[floor(rnd()*4)];for(let j=0;j<n;j++){const u=x+(rnd()-.5)*2.6,v=y+(rnd()-.5)*2.6;tuft(u,v,ground(u,v),.40+rnd()*.55,mul(c,.8+.4*rnd()))}}
   else if(q<.82)shrub(x,y,z-.1,.6+rnd()**2*1.4,rnd()<.3?[.62,.62,.42]:[.40+.15*rnd(),.50,.34]);
   else if(q<.95)boulder(x,y,z-.3,.35+rnd()**2*1.3,floor(rnd()*9999),[.74,.71,.66]);
   else if(!seen.has(cell)&&d>12){seen.add(cell);oak(x,y,z,4+rnd()*4.5)}}
  if(floor(p[5])%40===2)K.put()}});
 // oaks on the flanks beyond: in the gullies and on the slopes that face north, open grass on the spurs; built near the road, two cards of the picture further off
 const dens=(x,y)=>{const n=base(x,y-15)-base(x,y+15),cu=(base(x+24,y)+base(x-24,y)+base(x,y+24)+base(x,y-24))/4-base(x,y);return clamp(sm(.36,.80,vn(x*.0048+4,y*.0048+9))*.7+clamp(n*.06,-.35,.5)+.6*sm(.04,.7,cu)-.15*sm(.05,.7,-cu)+.06*vn(x*.03,y*.03))};   // w3-mountain (land pass): woods down the folds, open on the spurs
 // Northern California in October: the grass gold, the oaks dark and round (coast live oaks, in woods down the gullies and on the slopes that face north,
 // alone or in twos and threes out on the grass), a few redwoods and firs deep in the gullies, chaparral in dark patches on the steep sunny faces
 const C0=MTN.top,spots=[];for(let i=0;i<40000;i++){const a=rnd()*TAU,R=150+rnd()**.8*3600,x=C0[0]+cos(a)*R,y=C0[1]+sin(a)*R,dd=dens(x,y);if(rnd()>dd**1.5||keepOff(x,y))continue;
  const k=rnd()<.55?2+floor(rnd()*(2+dd*6)):0,sp=10+8*(1-dd);for(let j=0;j<=k;j++){const u=x+(rnd()-.5)*sp*sign(j)*2,v=y+(rnd()-.5)*sp*sign(j)*2;const z=ground(u,v);if(gNear<14||z<3)continue;if(gNear<24&&z>zNear+3.5)continue;   // w3-mountain: none up on a bank over the road (their crowns hung over it with the trunk out of sight)
   const fir=dd>.78&&rnd()<.07;spots.push([u,v,z,gNear,fir?5+rnd()*3:4.5+rnd()*5,fir])}}
 let built=0;K.group({far:1500},()=>{for(const t of spots)if(t[3]<120&&built<130){built++;t.b=1;if(t[5])fir(t[0],t[1],t[2],t[4]*4.2);else oak(t[0],t[1],t[2],t[4]);if(built%6===0)K.put()}});
 const cells=new Map();for(const t of spots)if(!t.b){const c=floor(t[0]/320)*4096+floor(t[1]/320);cells.has(c)||cells.set(c,[]);cells.get(c).push(t)}
 K.group({far:4200},()=>{let nfo=0;for(const L of cells.values()){for(const [x,y,z,dn,r,f] of L){if(!f&&typeof TREES!=='undefined'&&dn<650&&nfo<2400){nfo++;TREES.farOak(x,y,z,r*1.1,hsh(x*.31,y*.17)<.5?1:0);continue}   // fix-trees: solid low far oaks near the roads
  if(f){const h=r*(4+hsh(x,y)*1.6);standIn(x,y,z,h*.46,h,1,.85+.3*hsh(y,x));continue}
   const w=r*(1.7+.4*hsh(y,x));standIn(x,y,z,w*.88,w*(.92+.16*hsh(x,y)),0,.8+.35*hsh(x,y))}K.put()}});
 // chaparral: dark low scrub in patches where the face is steep and takes the afternoon sun
 K.group({far:3600},()=>{let n=0;for(let i=0;i<26000;i++){const a=rnd()*TAU,R=60+rnd()**.7*3200,x=C0[0]+cos(a)*R,y=C0[1]+sin(a)*R;if(keepOff(x,y))continue;
  const gx=base(x+12,y)-base(x-12,y),gy=base(x,y+12)-base(x,y-12),st=hypot(gx,gy)/24,sun=-(gx*SW[0]+gy*SW[1])/24;if(st<.22||vn(x*.006+7,y*.006+2)<.5+(sun>0?0:.12)||rnd()>.8)continue;
  const z=ground(x,y);if(gNear<9||z<4)continue;const w=2.4+rnd()*3.2;standIn(x,y,z,w,w*(.55+.2*rnd()),2,.75+.4*rnd());if(++n%400===0)K.put()}});
 // rock: outcrops where the face is steep, close to the road
 K.group({far:700},()=>{let n=0;for(const p of ROADPTS){if(p[6]!==2&&p[6]!==4||rnd()>.35)continue;const e=rnd()<.5?-1:1,d=9+30*rnd(),x=p[0]+p[3]*e*d,y=p[1]+p[4]*e*d;if(keepOff(x,y))continue;
  const z=ground(x,y),z2=ground(x+p[3]*e*3,y+p[4]*e*3);if(abs(z2-z)<1.6)continue;const r=.8+rnd()*1.8;for(let k=0;k<3;k++)boulder(x+(rnd()-.5)*r*1.5,y+(rnd()-.5)*r*1.5,z-r*.3+k*.2,r*(.6+.5*rnd()),floor(rnd()*9999),[.70,.66,.60]);if(++n%20===0)K.put()}});
 // w3-mountain (land pass): granite breaking through on the ridges and the spurs round the top: weathered grey tors, a few blocks each, sunk in the grass
 K.group({far:1400},()=>{let n=0;for(let i=0;i<9000&&n<170;i++){const a=rnd()*TAU,R=50+rnd()**.9*1300,x=C0[0]+cos(a)*R,y=C0[1]+sin(a)*R;if(keepOff(x,y))continue;
  const cu=(base(x+20,y)+base(x-20,y)+base(x,y+20)+base(x,y-20))/4-base(x,y);if(cu>-.25||rnd()>.55)continue;const z=ground(x,y);if(gNear<12||z<20)continue;
  const m=2+floor(rnd()*5),r0=1.2+rnd()**1.5*2.6,ang=rnd()*TAU;for(let j=0;j<m;j++){const d=j?r0*(.6+rnd()*.9):0,u=x+cos(ang+j*2.1)*d,v=y+sin(ang+j*2.1)*d,r=r0*(j?.45+.4*rnd():1);
   boulder(u,v,ground(u,v)-r*.45,r,floor(rnd()*9999),mul([.64,.62,.58],.85+.25*rnd()),37)}
  if(rnd()<.6)for(let j=0;j<3;j++){const u=x+(rnd()-.5)*r0*5,v=y+(rnd()-.5)*r0*5;TREES&&TREES.shrub(u,v,ground(u,v)-.1,.5+rnd()*.7,rnd()<.6?'manzanita':'coyote')}
  if(++n%20===0)K.put()}});
 country.trees=spots.length}

// ----- far off: ranges all round but over the sea, lit by the low sun (k 31: a face from its foot up to a crest, the spurs catch the sun); the city and its lights -----
function farRange(P,B,n,H,deep,col,hz,id,z0=-30,dp=()=>1){
 const U=[0,.035,.16,.40,.70,1],sp=t=>(vn(t*n/7+id,id*1.3)-.5)+.5*(vn(t*n/2.6+id*3,id)-.5),G=[];
 for(let i=0;i<=n;i++){const t=i/n,f=P(t),b=B(t),h=H(t),s=sp(t),row=[],dd=deep*dp(t);
  for(const u of U){const bulge=sin(PI*min(1,u*1.25)),d=u*dd+s*dd*.32*bulge,zz=u===0?z0:h*(.30+.70*(1-(1-(u-.035)/.965)**1.6))+s*h*.16*bulge;row.push([f[0]+b[0]*d,f[1]+b[1]*d,zz])}G.push(row)}
 const nrm=(i,j)=>{const a=G[max(0,i-1)][j],b=G[min(n,i+1)][j],c=G[i][max(0,j-1)],d=G[i][min(U.length-1,j+1)];let N=unit(cross(sub(b,a),sub(d,c)));if(N[2]<0)N=mul(N,-1);return N};
 const NN=G.map((r,i)=>r.map((_,j)=>nrm(i,j)));
 for(let i=0;i<n;i++)for(let j=0;j<U.length-1;j++){const k=.90+.2*vn(i*.7+id,j*1.3),dk=j<2?.82:1,cA=[...mul(col,k*dk),hz],cB=[...mul(col,k*(j+1<2?.82:1)),hz];
  K.q4(G[i][j+1],G[i+1][j+1],G[i+1][j],G[i][j],[0,U[j+1]],[0,U[j+1]],[0,U[j]],[0,U[j]],[cB,cB,cA,cA],31,[NN[i][j+1],NN[i+1][j+1],NN[i+1][j],NN[i][j]])}}
// a building of the city far off: a box, its west face in the last light, windows (k 32) that light as the evening comes on
function cityBlock(x,y,w,dpt,h,c,id,hz=.35){const {q}=K;
 q([x,y,h],[x+w,y,h],[x+w,y,-2],[x,y,-2],[...c,hz],31,[0,0,0,0],[0,-1,0]);q([x,y+dpt,h],[x,y,h],[x,y,-2],[x,y+dpt,-2],[...mul(c,1.05),hz],31,[0,0,0,0],[-1,0,0]);
 q([x+w,y+dpt,h],[x,y+dpt,h],[x,y+dpt,-2],[x+w,y+dpt,-2],[...mul(c,.9),hz],31,[0,0,0,0],[0,1,0]);q([x+w,y,h],[x+w,y+dpt,h],[x+w,y+dpt,-2],[x+w,y,-2],[...mul(c,.95),hz],31,[0,0,0,0],[1,0,0]);
 q([x,y+dpt,h],[x+w,y+dpt,h],[x+w,y,h],[x,y,h],[...mul(c,.85),hz],31,[0,0,0,0],[0,0,1]);
 // windows: rows of them on every face, some lit (warm), some not
 const rows=floor(h/3.6),cols=max(2,floor(w/5));for(const [A,B,o] of [[[x,y],[x+w,y],[0,-.3]],[[x,y+dpt],[x,y],[-.3,0]],[[x+w,y+dpt],[x,y+dpt],[0,.3]],[[x+w,y],[x+w,y+dpt],[.3,0]]]){
  for(let r=0;r<rows;r++){if(hsh(id+r,o[0]*7+o[1]*3)<.25)continue;const z=2+r*3.6,a=hsh(r,id),lit=a<.55;if(!lit)continue;const tint=a<.2?[1.6,1.25,.80]:a<.4?[1.4,1.3,1.1]:[1.7,1.15,.62];
   const u0=.1+hsh(id,r*3)*.4,u1=min(.95,u0+.2+.4*hsh(r,id*2));const P0=lerp(A,B,u0),P1=lerp(A,B,u1);q([P0[0]+o[0],P0[1]+o[1],z+1.4],[P1[0]+o[0],P1[1]+o[1],z+1.4],[P1[0]+o[0],P1[1]+o[1],z],[P0[0]+o[0],P0[1]+o[1],z],[...tint,hz],32,[0,0,0,0],[o[0],o[1],0])}}}
function far(){if(typeof FARWORLD==='object')return;   // w3-farworld: the shared far world draws the real land beyond (routes/shared/farworld.js)
 K.group({far:6e4,flat:1},()=>{
  // the ranges: inland all round to the north, east and south-east; over the sea nothing
  const O=MTN.top;for(const [R0,h0,n,c,hz] of [[7200,420,4,[.58,.46,.34],.55],[10500,700,3,[.52,.48,.50],.40],[15000,1150,2,[.52,.54,.64],.30]]){const a0=-.55,a1=2.75;
   farRange(t=>{const a=mix(a0,a1,t);return [O[0]+sin(a)*R0,O[1]+cos(a)*R0]},t=>{const a=mix(a0,a1,t);return [sin(a),cos(a)]},round((a1-a0)/.016),t=>{const a=mix(a0,a1,t);return h0*(.25+.8*vn(a*n+R0,1)+.25*vn(a*n*4.1,R0))*sm(a0,a0+.3,a)*sm(a1,a1-.3,a)-20},h0*2.2,c,hz,R0,-60);K.put()}
  // the headlands down the coast to the south, one behind the other into the haze
  for(const [d,len,h,c,hz,id] of [[3800,2600,200,[.56,.44,.34],.6,3],[7000,4200,320,[.54,.48,.48],.45,5],[11000,6000,480,[.54,.52,.60],.32,7]]){const o=[RIDGE[1][0]+SW[0]*300+(-SW[1])*d,RIDGE[1][1]+SW[1]*300+SW[0]*d];
   const dir=atan2(SW[0],SW[1])+.35,A=[sin(dir),cos(dir)],B=[cos(dir),-sin(dir)];
   farRange(t=>[o[0]+A[0]*len*t,o[1]+A[1]*len*t],()=>[-B[0],-B[1]],80,t=>h*(.35+.6*sm(1,.4,t)+.15*vn(t*9+id,id))*(.15+.85*sm(1,.9,t))+2,h*2.6,c,hz,id,-30,t=>.2+.8*sm(1,.9,t));K.put()}
 });
 // fix-sunday (the atlas): Port Aurelia, across the strait from Ascension Head. The Marina at the water's edge (Elysium is there, by the bridge's
 // foot), Harbour Heights straight up from it, downtown's towers to the left, the Presidio's dark woods to the right and the ocean past them.
 // Every street has its lamps (a grid in two orientations), the waterfront a brighter string, the freeway a ribbon of sodium from the bridge to downtown
 K.group({far:3e4,flat:1},()=>{const {e,A,B}=STRAIT,W=(u,v)=>[e[0]+A[0]*u+B[0]*v,e[1]+A[1]*u+B[1]*v],S2=1900;
  const lamp=(p,z,c,sz)=>{K.q([p[0]-sz,p[1],z+sz],[p[0]+sz,p[1],z+sz],[p[0]+sz,p[1],z-sz],[p[0]-sz,p[1],z-sz],[...c,.45],32,[0,0,0,0],[-A[0],-A[1],0]);K.q([p[0],p[1]-sz,z+sz],[p[0],p[1]+sz,z+sz],[p[0],p[1]+sz,z-sz],[p[0],p[1]-sz,z-sz],[...c,.45],32,[0,0,0,0],[-A[0],-A[1],0])};
  const presidio=(u,v)=>v>500&&u<S2+1500;
  for(let i=0;i<950;i++){const u=S2+90+rnd()**.85*4300,v=-4300+rnd()*6200;if(presidio(u,v))continue;const p=W(u,v),z=base(p[0],p[1]);if(z<2)continue;
   const dt=hypot((u-S2-1900)/900,(v+1900)/750),core=exp(-dt*dt),hts=exp(-(((u-S2-650)/420)**2+((v+250)/600)**2));
   const h=hts>.35?7+rnd()*7:6+rnd()**2*(10+175*core),w=hts>.35?10+rnd()*8:14+rnd()*26;
   cityBlock(p[0],p[1],w,w*(.6+.5*hsh(i,3)),h+z,mul(hts>.35?[.80,.74,.66]:[.62,.58,.56],.75+.35*rnd()),i,.30);if(i%40===39)K.put()}
  // the street lamps: Harbour Heights and the Marina on the bridge's grid, downtown turned twenty degrees
  for(let u=S2+70;u<S2+4300;u+=85)for(let v=-4300;v<1900;v+=105){if(presidio(u,v))continue;const dn=v<-1000&&u>S2+800,uu=dn?u+.34*(v+1000):u,p=W(uu,v),z=base(p[0],p[1]);if(z<2||rnd()<.18)continue;
   lamp(p,z+6,[1.9,1.2,.55],2.2+(u-S2)*.0011)}
  K.put();
  // the waterfront: a string of lamps along the shore and the Marina's piers; the freeway from the bridge's end to downtown
  for(let v=-4300;v<1600;v+=26){const p=W(S2+45+18*sin(v*.004),v),z=max(3,base(p[0],p[1]));lamp(p,z+5,[2.,1.5,.9],2.4)}
  for(let t=0;t<1;t+=.004){const u=S2+380+t*1700,v=-t*t*2100-t*300,p=W(u,v),z=base(p[0],p[1])+14;for(const o of [-12,12]){const q=W(u,v+o);lamp(q,z+3,[2.,1.1,.45],2.0)}}
  K.put();
  // the Presidio: a dark wood of cypress and eucalyptus, and a few lamps on its roads
  for(let i=0;i<500;i++){const u=S2+60+rnd()*1400,v=500+rnd()*1500,p=W(u,v),z=base(p[0],p[1]);if(z<3)continue;standIn(p[0],p[1],z,14+rnd()*10,12+rnd()*10,1,.5+.3*rnd())}
  K.put()})}
