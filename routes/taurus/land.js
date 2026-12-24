// ---------- TAURUS: the land. Golden hills and valley oaks along the county road; inside the gate, vines, rows north to south ----------
// Every row of vines lies at x = 2.6 k + 1.3 (world metres) and runs north to south, so near the road the rows are built (sides and top), a little further one card each,
// and beyond that they are the ground's own pattern (k 25 in day.js), all in the same places.
const table=(T,s)=>{let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[i],b=T[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],q))};
const ROW=2.6,rowX=k=>k*ROW+1.3;
// ----- the roads' points: every four metres, in cells of forty. [x, y, z, right x, right y, s, kind: 0 county road, 1 estate, 2 the county road on past the gate]
const GS=new Map(),GC=40,ROADPTS=[],CORR=[];
{const put=e=>{const k=floor(e[0]/GC)*4096+floor(e[1]/GC);GS.has(k)||GS.set(k,[]);GS.get(k).push(e);ROADPTS.push(e)};
 for(let s=roadStart+2;s<finish;s+=4){if(s>=-A.fork&&s<0)continue;const p=at(s),h=heading(s);put([p[0],p[1],p[2],cos(h),-sin(h),s,s<A.gate+6?0:1])}
 for(let i=0;i<STUB.length;i+=2){const [x,y,z,h]=STUB[i];put([x,y,z,cos(h),-sin(h),-1e4-i,2])}
}
let gNear=0,gS=0,gE=0,zNear=0,gKind=0;
// nearest point of a road to (x, y): distance and the point
function nearest(x,y,wide=false){let dn=1e9,best=null;
 if(!wide){const ci=floor(x/GC),cj=floor(y/GC);for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=GS.get(i*4096+j);if(L)for(const p of L){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}}}
 if(!best)return farNear(ROADPTS,x,y);
 return [dn,best]}
// the nearest of a list of points, the same answer as going through them all but quicker (w3-valley, load time): the list in runs of 8 in its own order,
// each run a circle; runs taken nearest first and left once no point in them can be nearer. Built the first time it is asked, again if the list has grown
function farNear(P,x,y){let R=P.__runs;if(!R||R.n!==P.length){R=[];R.n=P.length;for(let i=0;i<P.length;i+=8){const e=min(P.length,i+8);let cx=0,cy=0;for(let k=i;k<e;k++){cx+=P[k][0];cy+=P[k][1]}cx/=e-i;cy/=e-i;let r=0;for(let k=i;k<e;k++)r=max(r,hypot(P[k][0]-cx,P[k][1]-cy));R.push([cx,cy,r,i,e])}Object.defineProperty(P,'__runs',{value:R,writable:true,configurable:true})}
 const n=R.length,LB=R.lb||(R.lb=new Float64Array(n));let m=0;for(let r=0;r<n;r++){const q=R[r],dx=x-q[0],dy=y-q[1];LB[r]=Math.sqrt(dx*dx+dy*dy)-q[2]-1e-6;if(LB[r]<LB[m])m=r}
 let dn=1e9,best=null,bi=1e9;const scan=r=>{for(let k=R[r][3],e=R[r][4];k<e;k++){const p=P[k],d=hypot(x-p[0],y-p[1]);if(d<dn||d===dn&&k<bi){dn=d;best=p;bi=k}}};
 scan(m);for(let r=0;r<n;r++)if(r!==m&&LB[r]<=dn)scan(r);
 return [dn,best]}
// the hills as they would be without the roads; the roads cut into them and lift them, and the difference is spread smoothly between (Shepard)
// Blackwell's Mountain: its south-west shoulder stands over the first half of the road in, on the right; the road has come round it from the coast
// and drops off it into the valley. A ridge of three summits, gullied; seen from the yard across the vines to the south-west
const MTN=[[-930,-1400,520,420],[-1500,-1560,430,380],[-520,-1480,260,330]];   // [x,y,height,spread]: 10-25 m over the road at its foot, ~600 m at the top
const mountain0=(x,y)=>{let h=0;for(const [a,b,z,r] of MTN)h+=z*exp(-((x-a)**2+(y-b)**2)/(2*r*r));return h*(.82+.30*vn(x*.0045+2,y*.0045+5))+h*.10*(vn(x*.017,y*.017+3)-.5)};
// w4-vineyard: a real mountain, not a cone. Above ~90 m the flanks are cut by ridges and gullies running down from the summit (ridged noise), the top is a
// defined rocky peak, and a saddle joins the three summits. Only the upper slopes change: the county road at the foot (10-25 m of mountain) is as before
const ridged=(x,y,f=.0042,n=3)=>{let s=0,a=1,t=0;for(let o=0;o<n;o++){s+=a*(1-abs(2*vn(x*f+o*5.1,y*f+o*2.3)-1));t+=a;a*=.5;f*=2.2}return s/t};
const mountain=(x,y)=>{const h=mountain0(x,y),t=sm(90,380,h);if(t<=0)return h;const [a,b]=MTN[0],r=hypot(x-a,y-b);
 return h+t*(120*(ridged(x,y)-.58)+30*(ridged(x+311,y-97,.013,2)-.5))+t*t*55*max(0,1-r/420)**2};
const HILL=(x,y)=>{const far=sm(260,1400,hypot(x-380,y-120));return mountain(x,y)+9*vn(x*.0031+.5,y*.0031)+3.2*vn(x*.011,y*.011+7)+.8*vn(x*.045,y*.045)+far*(70*vn(x*.0013+3,y*.0013+1)-8)+far*far*60
 // w4-vineyard (Taurus only; Sagittarius's land is its own): the valley's walls in folds, spurs and gullies a few hundred metres across, so they model in the low sun
 +(typeof TAURUS_LAND!=='undefined'?far*far*(95*(ridged(x+2000,y-700,.0024,3)-.55)+22*(vn(x*.009+3,y*.009+8)-.5))+far*30*(ridged(x-900,y+400,.0034,2)-.55):0)};
for(const p of ROADPTS)if(p[6]!==2&&((floor(p[5])%8)+8)%8===2||p[6]===2&&(-p[5])%8<2)CORR.push([p[0],p[1],p[2]-.28-HILL(p[0],p[1])]);
const CX=new Float64Array(CORR.map(c=>c[0])),CY=new Float64Array(CORR.map(c=>c[1])),CZ=new Float64Array(CORR.map(c=>c[2]));
function lift(x,y){let a=0,b=0;for(let i=0;i<CX.length;i++){const dx=x-CX[i],dy=y-CY[i],d=dx*dx+dy*dy+30,w=1/(d*d);a+=w*CZ[i];b+=w}return a/b}
// the vineyard: inside the lap and up to ninety metres round it, both sides of the estate drive; not the yard, nor the county road outside the gate
const LAPPOLY=(()=>{const o=[];for(let s=0;s<finish;s+=12)o.push(at(s));return o})();
function inLap(x,y){let c=0;for(let i=0,j=LAPPOLY.length-1;i<LAPPOLY.length;j=i++){const a=LAPPOLY[i],b=LAPPOLY[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c^=1}return c}
const YARD={s:[-62,82],x:[-3,-74]};
function vineyard(x,y){
 if(x<YARD.x[0]&&x>YARD.x[1]&&y>YARD.s[0]&&y<YARD.s[1])return 0;
 const [dn,p]=nearest(x,y);if(p&&p[6]!==1&&dn<70)return 0;
 if(inLap(x,y))return 1;
 let d=1e9;for(const q of LAPPOLY)d=min(d,hypot(x-q[0],y-q[1]));const drive=p&&p[6]===1&&p[5]<0?1-sm(70,110,dn):0;return max(1-sm(70,105,d),drive)}
const VC=new Map();const vin=(x,y)=>{const k=round(x/4)*65536+round(y/4);let v=VC.get(k);if(v===undefined){v=vineyard(round(x/4)*4,round(y/4)*4);VC.set(k,v)}return v};
// height of the land at a world point
function ground(x,y){
 let [dn,p]=nearest(x,y);if(dn>150)[dn,p]=nearest(x,y,true);
 gNear=dn;gS=p[5];gE=(x-p[0])*p[3]+(y-p[1])*p[4];zNear=p[2];gKind=p[6];
 let h=HILL(x,y)+lift(x,y);
 // close to a road the land is level across it, a little below it
 const flat=p[2]-.28;h=mix(flat,h,sm(6.5,22,dn));
 // the yard (parking, table, barn) is level with the road there
 const yl=yardLevel(x,y);if(yl)h=mix(h,yl[0],yl[1]);
 if(typeof stCreekCut==='function')h-=stCreekCut(x,y);   // w4-vineyard: the creek's channel at the dip (sterling.js)
 return h}
// w4-vineyard: what covers the hills (routes/shared/hills.js), and on Blackwell's Mountain more: oak and bay woodland on the lower and middle flanks,
// chaparral above, sandstone crags round the summit
function hillCover(x,y){const c=typeof HILLS==='object'?HILLS.cover(HILL,x,y):[0,0,0,.5],m=mountain(x,y);if(m<40)return c;
 const fl=sm(40,150,m)*(1-sm(330,470,m)),up=sm(260,420,m),q=vn(x*.011+5,y*.011+1);
 c[2]*=1-.6*fl;c[0]=clamp(max(c[0],fl*(.62+.55*q)-.15*c[2]));c[1]=clamp(max(c[1],up*(.55+.5*q)*(1-c[0])));c[2]=clamp(max(c[2],sm(400,560,m)*(.6+.6*q)+up*c[2]));return c}
// how wooded it is (here: open country), haze, light
function woodOf(s){return [0,.95,1,0]}
const airOf=s=>[.00022,.90,.82,1];   // w4-vineyard: thinner again (was .00030, .92, .86), the blue-violet does the distance   // w3-valley: clearer (was .00046, 1, .92): the hills keep their gold   // inland in October: warm dust in the air over the valley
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
 // the two clumps: a dome of five to seven smaller clusters, twigs underneath
 for(const [ox,seed] of [[0,11],[512,29]]){sd=seed;const cx=ox+256,cy=290;
  for(let i=0;i<7;i++)twig(cx+(R()-.5)*60,500,cx+(R()-.5)*320,cy+(R()-.5)*120,3+R()*3);
  const B=[[0,0,150]];for(let i=0;i<6;i++){const a=-Math.PI*(.1+.8*R()),d=90+60*R();B.push([Math.cos(a)*d*1.2,Math.sin(a)*d*.8+40,70+50*R()])}
  B.sort((a,b)=>b[1]-a[1]);for(const [x,y,r] of B)blob(cx+x,cy+y,r,Math.round(r*r*.17),7,(-y/200)*.2)}
 // whole oaks: a short trunk forking low into heavy limbs, a crown wider than it is tall (cw: half its width, ch: half its height, top: where its middle is), its lower edge flat-ish
 const whole=(ox,oy,seed,cw,ch,top,lean=0)=>{sd=seed;const cx=ox+256,base=oy+505;g.fillStyle='#2f261e';
  const limb=(x0,y0,x1,y1,w0,w1)=>{g.beginPath();const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;g.moveTo(x0+nx*w0,y0+ny*w0);g.quadraticCurveTo((x0+x1)/2+nx*w0*.6+(R()-.5)*20,(y0+y1)/2+ny*w0*.6,x1+nx*w1,y1+ny*w1);g.lineTo(x1-nx*w1,y1-ny*w1);g.quadraticCurveTo((x0+x1)/2-nx*w0*.6,(y0+y1)/2-ny*w0*.6,x0-nx*w0,y0-ny*w0);g.fill()};
  const fk=oy+top+ch*.75;limb(cx,base,cx+lean*.3,fk,22,15);for(let i=0;i<6;i++){const x=(i%2?1:-1)*cw*(.25+.5*R())+lean,y=oy+top+ch*(.1-.5*R());limb(cx+lean*.3,fk,cx+x,y,13,6);limb(cx+x,y,cx+x*1.05+(R()-.5)*30,y-40-30*R(),6,2)}
  const B=[];for(let i=0;i<34;i++){const a=Math.PI*(1.02+.96*R()),d=R()**.55,r=40+34*R();B.push([Math.max(-250+r,Math.min(250-r,Math.cos(a)*d*cw+lean*(1-d))),oy+top+20+Math.sin(a)*d*ch,r])}
  B.sort((a,b)=>b[1]-a[1]);for(const [x,y,r] of B)blob(cx+x,y,r,Math.round(r*r*.22),5,(oy+top-y)/400)};
 whole(1024,0,5,215,180,250);whole(1536,0,6,165,165,265,-20);whole(0,512,7,190,150,290,30);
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
const BARK=[.50,.47,.44],OAKLEAF=[.50,.58,.36];
// cells of the trees' picture (k 28): two clumps of leaves, a whole oak, a cypress
const CELL=(i,j)=>[i*.25+.0015,j*.5+.003,(i+1)*.25-.0015,(j+1)*.5-.003],OAKC=[CELL(0,0),CELL(1,0)],OAKW=[CELL(2,0),CELL(3,0),CELL(0,1)],CYPW=CELL(1,1),BUSH=CELL(2,1);
// a card of the trees' picture centred at o, w wide and h high, facing az; N at its four corners (spherical, from the crown's middle); col: tint and, in alpha, how much open sky it sees
function leafCard(o,az,w,h,tilt,cell,col,N){const U=[cos(az)*w/2,sin(az)*w/2,0],V=[-sin(az)*sin(tilt)*h/2,cos(az)*sin(tilt)*h/2,cos(tilt)*h/2];
 K.q4(add(sub(o,U),V),add(add(o,U),V),sub(add(o,U),V),sub(sub(o,U),V),[cell[0],cell[1]],[cell[2],cell[1]],[cell[2],cell[3]],[cell[0],cell[3]],col,28,N)}
// a valley oak: a short thick trunk forking low into three to five heavy limbs that climb and then reach out level; a broad dome of clumps of small leaves on them.
// r: how far the crown reaches; hero: more of everything (the two over the table)
function oak(x,y,z,r,hero=false){
 // fix-trees: the shared oaks (routes/shared/trees.js): coast live oaks on the slopes that face north and in the hollows, valley oaks out in the open
 if(typeof TREES!=='undefined'&&r>2){if(hero)return TREES.valleyOak(x,y,z,r*1.1);const n=ground(x,y-8)-ground(x,y+8);return (n>.6||hsh(x*.31,y*.17)<.3?TREES.liveOak:TREES.valleyOak)(x,y,z,r*1.05)}
 const {post}=K,h1=hero?2.9:max(1.8,r*.24),lean=[(hsh(x,y)-.5)*.7,(hsh(y,x)-.5)*.7],fork=[x+lean[0]*.4,y+lean[1]*.4,z+h1],tr=r*.05+.24;
 // the trunk, wider at the foot, and the roots spreading into the ground
 post([x,y,z-.5],[x,y,z+.5],tr*1.35,BARK,10,tr*1.05,3);post([x,y,z+.5],fork,tr*1.05,BARK,10,tr*.9,3);
 for(let i=0;i<5;i++){const a=i/5*TAU+hsh(i,x)*.8;post([x+cos(a)*tr*.4,y+sin(a)*tr*.4,z+.55],[x+cos(a)*tr*2.6,y+sin(a)*tr*2.6,z-.12],tr*.42,BARK,5,tr*.12,3)}
 const L=hero?5:3+floor(hsh(x,y)*2.99),C=[x+lean[0],y+lean[1],z+h1+r*.34],RX=r*.92,RZ=r*.42,tips=[];
 for(let i=0;i<L;i++){const a=i/L*TAU+hsh(x,i)*1.1,out=r*(.55+.25*hsh(i,y)),up=r*(.30+.16*hsh(y,i));let p=fork,rad=tr*(L>3?.62:.7);
  for(let j=1;j<=4;j++){const q=j/4,d=out*q,b=a+.18*sin(j*1.7+i),np=[fork[0]+cos(b)*d,fork[1]+sin(b)*d,z+h1+up*(1-(1-q)**2.2)-r*.05*q*q];post(p,np,rad,BARK,j<3?7:5,rad*.74,3);
   if(j===2||j===3){const c=a+(hsh(i,j)-.5)*2.2,l=r*(.22+.12*hsh(j,i));post(np,[np[0]+cos(c)*l,np[1]+sin(c)*l,np[2]+l*.45],rad*.5,BARK,4,rad*.2,3)}
   p=np;rad*=.74}tips.push(p)}
 // the crown: clumps over the outside of a flattened dome, more of them up top; the ones inside see less sky
 const n=round((hero?2.2:1.3)*(r*r*.9+20)),M=hero?14:6+floor(r*.6),sub=[];
 for(let i=0;i<M;i++){let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*1.2-.3}while(u*u+v*v+w*w>1||u*u+v*v+w*w<.45);sub.push([u*.8,v*.8,w*.8,.28+.22*rnd()])}
 for(let i=0;i<n;i++){const S_=sub[i%M];let u,v,w;do{u=rnd()*2-1;v=rnd()*2-1;w=rnd()*2-1}while(u*u+v*v+w*w>1);u=S_[0]+u*S_[3];v=S_[1]+v*S_[3];w=S_[2]+w*S_[3]*.8;
  const o=[C[0]+u*RX,C[1]+v*RX,C[2]+w*RZ],sz=r*(.17+.11*rnd()),Nn=unit([u*.75+(u-S_[0])*.8,v*.75+(v-S_[1])*.8,(w*1.4+.3)*.75+(w-S_[2])*.8]),sky=clamp(.25+.5*hypot(u,v,w)+.3*w+.25*hypot(u-S_[0],v-S_[1],w-S_[2])/S_[3]),tint=mul([.94,.96,.86],.9+.2*rnd());
  tint[3]=sky;leafCard(o,rnd()*PI,sz,sz*.86,(rnd()-.5)*.6,OAKC[i&1],tint,Nn)}
 // a few clumps low down round the limbs' ends, where the crown hangs over
 for(const t of tips){for(let k=0;k<3;k++){const o=add(t,[(rnd()-.5)*r*.3,(rnd()-.5)*r*.3,.2+rnd()*.6]),sz=r*(.18+.08*rnd()),Nn=unit([o[0]-C[0],o[1]-C[1],(o[2]-C[2])*.6]);const tint=[.86,.88,.8,.36];leafCard(o,rnd()*PI,sz,sz*.86,0,OAKC[k&1],tint,Nn)}}}
// trees on the hills, too far to need building: two cards of the picture across each other. kind 0 a valley oak, 1 a cypress; w wide and h high
function standIn(x,y,z,w,h,kind=0,t=1){const cell=kind?CYPW:OAKW[floor(hsh(x+3,y)*3)],base=kind?.06:.03,a=hsh(x,y)*PI;
 for(const b of [a,a+PI/2]){const U=[cos(b)*w/2,sin(b)*w/2,0],o=[x,y,z-h*base];const tint=kind?[.95*t,1.0*t,.88*t,.75]:[.92*t,.94*t,.84*t,.8],fl=hsh(y,x)<.5;
  const c0=fl?cell[2]:cell[0],c2=fl?cell[0]:cell[2];K.q4(add(sub(o,U),[0,0,h]),add(add(o,U),[0,0,h]),add(o,U),sub(o,U),[c0,cell[1]],[c2,cell[1]],[c2,cell[3]],[c0,cell[3]],tint,28,[[-U[0]/w*1.2,-U[1]/w*1.2,.8],[U[0]/w*1.2,U[1]/w*1.2,.8],[U[0]/w*1.6,U[1]/w*1.6,-.2],[-U[0]/w*1.6,-U[1]/w*1.6,-.2]].map(unit))}}
// an Italian cypress close by: four cards of the picture round a dark core, so it is round from every side
function cypress(x,y,z,h){const w=h*.27,a=hsh(x,y)*PI;K.post([x,y,z-.2],[x,y,z+h*.78],w*.19,[.10,.12,.08],7,w*.025,5);K.post([x,y,z+h*.1],[x,y,z+h*.62],w*.27,[.12,.15,.09],7,w*.11,5);
 for(let i=0;i<6;i++){const b=a+i*PI/6,U=[cos(b)*w/2,sin(b)*w/2,0],o=[x,y,z-h*.02];const tint=[.95,1.0,.88,.7];
  K.q4(add(sub(o,U),[0,0,h]),add(add(o,U),[0,0,h]),add(o,U),sub(o,U),[CYPW[0],CYPW[1]],[CYPW[2],CYPW[1]],[CYPW[2],CYPW[3]],[CYPW[0],CYPW[3]],tint,28,[[-cos(b),-sin(b),.5],[cos(b),sin(b),.5],[cos(b),sin(b),0],[-cos(b),-sin(b),0]].map(unit))}}
const GOLD=[[1.02,.86,.62],[.92,.80,.58],[.80,.78,.55],[1.10,.95,.70]];
// places that keep the ground clear for themselves: [x, y, radius]
const CLEAR=[];
// (w3-valley, load time) the same test through cells of 64 m, each holding the circles that reach into it; made again whenever CLEAR has grown
let CLG=null;const keepOff=(x,y)=>{if(!CLG||CLG.n!==CLEAR.length){CLG=new Map();CLG.n=CLEAR.length;for(const c of CLEAR){const [a,b,r]=c;for(let i=floor((a-r)/64);i<=floor((a+r)/64);i++)for(let j=floor((b-r)/64);j<=floor((b+r)/64);j++){const k=i*65536+j;CLG.has(k)||CLG.set(k,[]);CLG.get(k).push(c)}}}
 const L=CLG.get(floor(x/64)*65536+floor(y/64));return !!L&&L.some(([a,b,r])=>hypot(x-a,y-b)<r)};
// ----- the country: grass, scrub, oaks and rock where there are no vines -----
function country(){
 K.group({far:520},()=>{const seen=new Set();for(const p of ROADPTS){const cell=floor(p[0]/24)*4096+floor(p[1]/24);
  for(let i=0;i<5;i++){const e=rnd()<.5?-1:1,d=7.5+70*rnd()**1.6,x=p[0]+p[3]*e*d+(rnd()-.5)*4,y=p[1]+p[4]*e*d+(rnd()-.5)*4;if(keepOff(x,y)||vin(x,y)>.3)continue;const z=ground(x,y);if(gNear<7.2)continue;const q=rnd();
   if(q<.62){const n=3+floor(rnd()*6),c=GOLD[floor(rnd()*4)];for(let j=0;j<n;j++){const u=x+(rnd()-.5)*2.6,v=y+(rnd()-.5)*2.6;tuft(u,v,ground(u,v),.45+rnd()*.6,mul(c,.8+.4*rnd()))}}
   else if(q<.86)shrub(x,y,z-.1,.5+rnd()**2*1.2,rnd()<.4?[.80,.74,.50]:[.50+.2*rnd(),.62,.42]);
   else if(q<.95)boulder(x,y,z-.25,.3+rnd()**2*.9,floor(rnd()*9999));
   else if(!seen.has(cell)&&d>14){seen.add(cell);oak(x,y,z,5+rnd()*5)}}
  if(p[5]%40===2)K.put()}});
 // valley oaks on the hills beyond: thicker on the slopes that face north and in the hollows, open grass on the ridges; in clumps, alone, or in twos and threes.
 // Built in full within a hundred and forty metres of a road, further off two cards of the trees' picture
 const dens=typeof TAURUS_LAND!=='undefined'?(x,y)=>hillCover(x,y)[0]:(x,y)=>{const n=HILL(x,y-15)-HILL(x,y+15);return clamp(sm(.36,.80,vn(x*.0048+4,y*.0048+9))*.9+clamp(n*.22,-.35,.45)+.06*vn(x*.03,y*.03))};
 const spots=[];for(let i=0;i<14000;i++){const a=rnd()*TAU,R=150+rnd()**.85*2300,x=380+cos(a)*R,y=120+sin(a)*R;if(rnd()>dens(x,y)**1.6||vin(x,y)>.12||keepOff(x,y))continue;
  const k=rnd()<.35?1+floor(rnd()*4):0;for(let j=0;j<=k;j++){const u=x+(rnd()-.5)*26*sign(j),v=y+(rnd()-.5)*26*sign(j);if(j&&vin(u,v)>.12)continue;const z=ground(u,v);if(gNear<15)continue;spots.push([u,v,z,gNear,5+rnd()*6])}}
 let built=0;K.group({far:1600},()=>{for(const t of spots)if(t[3]<140&&built<70){built++;t.b=1;oak(t[0],t[1],t[2],t[4]);if(built%6===0)K.put()}});
 const cells=new Map();for(const t of spots)if(!t.b){const c=floor(t[0]/320)*4096+floor(t[1]/320);cells.has(c)||cells.set(c,[]);cells.get(c).push(t)}
 // fix-trees: out to 650 m from a road the far oaks are solid low domes (TREES.farOak), beyond that the painted cards
 const mid=typeof TREES!=='undefined';let nm=0;if(mid)K.group({far:2200},()=>{for(const L of cells.values()){for(const t of L)if(t[3]<650&&nm<1400){nm++;t.m=1;const [x,y,z,dn,r]=t;TREES.farOak(x,y,z,r*1.1,hsh(x*.31,y*.17)<.45||ground(x,y-8)-ground(x,y+8)>.6?1:0)}K.put()}});
 K.group({far:3600},()=>{for(const L of cells.values()){for(const [x,y,z,dn,r,,m] of L.map(t=>[...t,t.m]))if(!m)standIn(x,y,z,r*(1.55+.4*hsh(y,x)),r*(1.35+.45*hsh(x,y)),0,.8+.35*hsh(x,y));K.put()}});
 // fix-trees: blue-gum windbreaks along the farm road, a row of them on one side for a few hundred metres at a time, as on any Napa or Sonoma ranch
 if(typeof TREES!=='undefined')K.group({far:1600},()=>{let n=0;for(const p of ROADPTS){const s=p[5],seg=floor(s/360);if(p[6]===2||hsh(seg,7.7)>.34||round(s/4)%2)continue;const e=hsh(seg,3.1)<.5?-1:1,d=15+4*hsh(s,2.2),x=p[0]+p[3]*e*d,y=p[1]+p[4]*e*d;
  if(keepOff(x,y)||vin(x,y)>.3)continue;ground(x,y);if(gNear<12)continue;(typeof stGum==='function'?stGum:TREES.eucalyptus)(x,y,ground(x,y),26+14*hsh(s,5.5));if(++n%8===0)K.put()}});
 country.trees=spots.length}
// ----- the vines -----
// leaves of late October: mostly gold, some rust, a little green left; a row's colour drifts slowly along it
// the vineyard's blocks, 24 rows by 90 m, each its own grape: 0 a red one turning crimson and rust, 1 gold, 2 still green-gold (the same sum in the shader, k 25 and 27)
const blockOf=(x,y)=>{const h=((floor((x-1.3)/62.4)*.7548776+floor(y/90)*.5698403+.31)%1+1)%1;return h<.3?0:h<.75?1:2};
// w4-vineyard: less orange. The tint now only nudges the leaf picture (day.js picks the block's own leaf cells): crimson and rust for the red grapes,
// warm gold for the white, a cooler green-gold for the late ones; older rows a little darker, the colour drifting along each row
function leafCol(x,y){const n=vn(x*.021+1,y*.009),m=vn(x*.13,y*.05+3),b=blockOf(x,y),age=.86+.2*vn(floor((x-1.3)/62.4)*3.1,floor(y/90)*1.7);
 const o=b===0?[1.10,.60,.58]:b===2?[.84,.98,.80]:[.96,.90,.64];const k=(.84+.24*n)*(.9+.18*m)*age;return [o[0]*k,o[1]*k,o[2]*k]}
function vines(){if(typeof TAURUS_LAND!=='undefined')return vinesB();   // w4-vineyard: Taurus plants its blocks each its own way (vinesB); Sagittarius still the old north-south rows
 // which parts of each row lie near a road (built in full), further (one card), or far (the ground's pattern): [k, y0, y1, near]
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS)if(p[6]===1){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 const k0=floor((lo[0]-110)/ROW),k1=Math.ceil((hi[0]+110)/ROW),T=new Map(),tile=(x,y)=>{const k=floor(x/64)*4096+floor(y/64);T.has(k)||T.set(k,[]);return T.get(k)};
 for(let k=k0;k<=k1;k++){const x=rowX(k);let run=null;
  let was=0;for(let y=lo[1]-110;y<hi[1]+110;y+=2){const v=vin(x,y);let dn=1e9;if(v>.5){const [d,p]=nearest(x,y);dn=d;if(p&&p[6]!==1&&d<40)dn=-1}
   // fix-clipping: rows stop 9 m from the road's middle (was 7.6): sampled every 2 m along a row that the road crosses at a slant, the end post
   // and its anchor wire came as close as 4.7 m, inside a car on the rail (half 4.25 + 0.92)
   const band=v<=.5||dn<9||keepOff(x,y)?0:dn<30?2:dn<120?1:0,road=v>.5&&dn>=0&&dn<9;
   if(run&&(run.band!==band||y-run.y0>=(band===2?16:32))){tile(x,run.y0).push([x,run.y0,y,run.band,run.e0,road&&!band]);run=null}
   if(band&&!run)run={y0:y,band,e0:was};was=road}
  if(run)tile(x,run.y0).push([x,run.y0,hi[1]+110,run.band,run.e0,0])}
 const {post}=K;let made=0;
 for(const list of T.values()){K.group({far:list.some(r=>r[3]===2)?380:700},()=>{
  for(const [x,y0,y1,band,e0,e1] of list){
   // the end of a row at the road: a thicker post, and the wire anchoring it into the ground
   for(const [e,y,d] of [[e0,y0,-1],[e1,y1,1]])if(e){const z=ground(x,y);post([x,y,z-.2],[x,y+d*.06,z+1.95],.055,[.44,.40,.35],5,.045);post([x,y+d*.04,z+1.7],[x,y+d*1.35,z-.05],.008,[.25,.25,.26],3);made+=8;
    // w3-valley: a rose at the head of the row, as the old growers planted them (the first sign of mildew); every other row
    if(typeof EST!=='undefined'&&(round((x-1.3)/ROW)&1)===0){const ry=y+d*.9,rz=ground(x,ry),sk=seed;shrub(x,ry,rz-.05,.42,EST.rose,2,7);seed=sk;for(let j=0;j<5;j++){const a=j*1.3+x;card(x+cos(a)*.22,ry+sin(a)*.22,rz+.35+.25*hsh(j,x),.22,.16,j%2?[1.9,.30,.36]:[1.8,.62,.66],FL(1,1),a)}made+=26}}
   const n=max(1,round((y1-y0)/(band===2?4:8))),P=i=>{const y=mix(y0,y1,i/n);return [x,y,ground(x,y)]};
   for(let i=0;i<n;i++){const a=P(i),b=P(i+1),c=leafCol(x,a[1]),c2=leafCol(x,b[1]),ya=a[1]-y0,yb=b[1]-y0;
    if(band===2){const lo_=.78,hi_=1.78,w=.27;
     for(const e of [-1,1])K.q4([x+e*w,a[1],a[2]+hi_],[x+e*w,b[1],b[2]+hi_],[x+e*w*.7,b[1],b[2]+lo_],[x+e*w*.7,a[1],a[2]+lo_],[ya,1],[yb,1],[yb,0],[ya,0],[c,c2,c2,c],27,[[e,0,.25],[e,0,.25],[e,0,.25],[e,0,.25]]);
     K.q4([x-w,a[1],a[2]+hi_-.06],[x-w,b[1],b[2]+hi_-.06],[x+w,b[1],b[2]+hi_-.06],[x+w,a[1],a[2]+hi_-.06],[ya+.45,.86],[yb+.45,.86],[yb+.45,.70],[ya+.45,.70],[c,c2,c2,c],27,[0,0,1]);made+=3}
    else{K.q4([x,a[1],a[2]+1.72],[x,b[1],b[2]+1.72],[x,b[1],b[2]+.70],[x,a[1],a[2]+.70],[ya,1],[yb,1],[yb,0],[ya,0],[c,c2,c2,c],27,[[1,0,.4],[1,0,.4],[1,0,.4],[1,0,.4]]);made++}}
   // stakes and the old trunks under the leaves, close to the road only
   // w3-valley: the trellis posts stand clear of the leaves, a cross-arm on every other one carrying the catch wires
   if(band===2)for(let y=ceil6(y0);y<y1;y+=6){const z=ground(x,y);post([x,y,z-.3],[x,y,z+2.12],.04,[.52,.48,.42],4);made+=4;if(round(y/6)%2===0){post([x-.34,y,z+1.62],[x+.34,y,z+1.62],.022,[.50,.46,.40],4);made+=4}
    for(const u of [1.5,3,4.5]){const yy=y+u;if(yy>=y1)break;const zz=ground(x,yy);post([x,yy,zz-.1],[x+(hsh(x,yy)-.5)*.12,yy,zz+.78],.045,[.42,.34,.27],4,.035);made+=4}}
  }});}
 return made}
const ceil6=y=>Math.ceil(y/6)*6;
// ----- w4-vineyard: the blocks, each planted its own way -----
// The same blocks as before (62.4 m by 90 m, from x = 1.3, y = 0), but the rows in each run their own way: most north to south, many east to west,
// some at a slant to follow the fall of the land, with a headland of bare earth and grass round every block where the tractors turn.
// VBLK(i, j) and the GLSL of the same name in day.js (k 25) must agree.
const VB={W:62.4,H:90,head:3.2};
function VBLK(i,j){const bh=(((i*.7548776+j*.5698403+.31)%1)+1)%1,t=(((bh*13.73)%1)+1)%1,a=t<.38?0:t<.62?PI/2:t<.75?.38:t<.88?-.30:.79;
 const c=[1.3+VB.W*(i+.5),VB.H*(j+.5)],d=[sin(a),cos(a)],n=[cos(a),-sin(a)];return {a,c,d,n,x0:1.3+VB.W*i,x1:1.3+VB.W*(i+1),y0:VB.H*j,y1:VB.H*(j+1)}}
function vinesB(){
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS)if(p[6]===1){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 const T=new Map(),tile=(x,y)=>{const k=floor(x/64)*4096+floor(y/64);T.has(k)||T.set(k,[]);return T.get(k)};
 const I0=floor((lo[0]-110-1.3)/VB.W),I1=floor((hi[0]+110-1.3)/VB.W),J0=floor((lo[1]-110)/VB.H),J1=floor((hi[1]+110)/VB.H);
 for(let i=I0;i<=I1;i++)for(let j=J0;j<=J1;j++){const B=VBLK(i,j),h=VB.head,R=hypot(VB.W,VB.H)/2;
  // is any of the block near a road at all? (its centre within 140 m + half its diagonal)
  if(nearest(B.c[0],B.c[1])[0]>140+R)continue;
  for(let k=-floor(R/ROW);k<=floor(R/ROW);k++){const o=[B.c[0]+B.n[0]*k*ROW,B.c[1]+B.n[1]*k*ROW];
   // the part of the row's line inside the block, less the headland: b from bl to bh along d
   let bl=-1e9,bh=1e9;for(const [dc,o0,lo_,hi_] of [[B.d[0],o[0],B.x0+h,B.x1-h],[B.d[1],o[1],B.y0+h,B.y1-h]]){if(abs(dc)<1e-6){if(o0<lo_||o0>hi_){bl=1;bh=0}continue}let t0=(lo_-o0)/dc,t1=(hi_-o0)/dc;if(t0>t1)[t0,t1]=[t1,t0];bl=max(bl,t0);bh=min(bh,t1)}
   if(bh-bl<4)continue;
   let run=null,was=0;const P=b=>[o[0]+B.d[0]*b,o[1]+B.d[1]*b];
   for(let b=bl;b<=bh;b+=2){const [x,y]=P(b),v=vin(x,y);let dn=1e9;if(v>.5){const [d,p]=nearest(x,y);dn=d;if(p&&p[6]!==1&&d<40)dn=-1}
    const band=v<=.5||dn<9||keepOff(x,y)?0:dn<30?2:dn<120?1:0,road=v>.5&&dn>=0&&dn<9;
    if(run&&(run.band!==band||b-run.b0>=(band===2?16:32))){tile(x,y).push([B,o,run.b0,b,run.band,run.e0,road&&!band]);run=null}
    if(band&&!run)run={b0:b,band,e0:was||b-2<bl};was=road}
   if(run)tile(...P(run.b0)).push([B,o,run.b0,bh,run.band,run.e0,1])}}
 const {post}=K;let made=0;
 for(const list of T.values()){K.group({far:list.some(r=>r[4]===2)?380:700},()=>{
  for(const [B,o,b0,b1,band,e0,e1] of list){const d=B.d,n=B.n,at_=b=>{const x=o[0]+d[0]*b,y=o[1]+d[1]*b;return [x,y,ground(x,y)]};
   // the end of a row: a thicker post leaning out, its anchor wire into the ground, and at the road a rose
   for(const [e,b,sg] of [[e0,b0,-1],[e1,b1,1]])if(e&&band){const p=at_(b);post([p[0],p[1],p[2]-.2],[p[0]+d[0]*sg*.06,p[1]+d[1]*sg*.06,p[2]+1.95],.055,[.44,.40,.35],5,.045);
    post([p[0]+d[0]*sg*.04,p[1]+d[1]*sg*.04,p[2]+1.7],[p[0]+d[0]*sg*1.35,p[1]+d[1]*sg*1.35,p[2]-.05],.008,[.25,.25,.26],3);made+=8;
    if(band===2&&typeof EST!=='undefined'&&(((round(b0*7+o[0]*3))&1)===0)&&nearest(p[0],p[1])[0]<14){const ry=b+sg*.9,q=at_(ry),sk=seed;shrub(q[0],q[1],q[2]-.05,.42,EST.rose,2,7);seed=sk;
     for(let jj=0;jj<5;jj++){const a=jj*1.3+q[0];card(q[0]+cos(a)*.22,q[1]+sin(a)*.22,q[2]+.35+.25*hsh(jj,q[0]),.22,.16,jj%2?[1.9,.30,.36]:[1.8,.62,.66],FL(1,1),a)}made+=26}}
   const nseg=max(1,round((b1-b0)/(band===2?4:8)));
   for(let i=0;i<nseg;i++){const ba=mix(b0,b1,i/nseg),bb=mix(b0,b1,(i+1)/nseg),a=at_(ba),c2p=at_(bb),c=leafCol(a[0],a[1]),c2=leafCol(c2p[0],c2p[1]),ya=ba-b0,yb=bb-b0;
    const S=(p,e,w,z)=>[p[0]+n[0]*e*w,p[1]+n[1]*e*w,p[2]+z];
    if(band===2){const lo_=.78,hi_=1.78,w=.27;
     for(const e of [-1,1])K.q4(S(a,e,w,hi_),S(c2p,e,w,hi_),S(c2p,e,w*.7,lo_),S(a,e,w*.7,lo_),[ya,1],[yb,1],[yb,0],[ya,0],[c,c2,c2,c],27,[[n[0]*e,n[1]*e,.25],[n[0]*e,n[1]*e,.25],[n[0]*e,n[1]*e,.25],[n[0]*e,n[1]*e,.25]]);
     K.q4(S(a,-1,w,hi_-.06),S(c2p,-1,w,hi_-.06),S(c2p,1,w,hi_-.06),S(a,1,w,hi_-.06),[ya+.45,.86],[yb+.45,.86],[yb+.45,.70],[ya+.45,.70],[c,c2,c2,c],27,[0,0,1]);
     // the catch wires either side of the canopy and the fruiting wire under it, readable close up
     for(const [e,z] of [[-1,1.30],[1,1.30],[0,.80]])post(S(a,e,.33,z),S(c2p,e,.33,z),.006,[.30,.30,.31],3);made+=12}
    else{K.q4(S(a,0,0,1.72),S(c2p,0,0,1.72),S(c2p,0,0,.70),S(a,0,0,.70),[ya,1],[yb,1],[yb,0],[ya,0],[c,c2,c2,c],27,[[n[0],n[1],.4],[n[0],n[1],.4],[n[0],n[1],.4],[n[0],n[1],.4]]);made++}}
   // stakes, cross-arms and the old trunks under the leaves, close to the road only
   if(band===2)for(let b=Math.ceil(b0/6)*6;b<b1;b+=6){const p=at_(b);post([p[0],p[1],p[2]-.3],[p[0],p[1],p[2]+2.12],.04,[.52,.48,.42],4);made+=4;if(round(b/6)%2===0){post([p[0]-n[0]*.34,p[1]-n[1]*.34,p[2]+1.62],[p[0]+n[0]*.34,p[1]+n[1]*.34,p[2]+1.62],.022,[.50,.46,.40],4);made+=4}
    for(const uu of [1.5,3,4.5]){const bb=b+uu;if(bb>=b1)break;const q=at_(bb),j=(hsh(q[0],q[1])-.5)*.12;post([q[0],q[1],q[2]-.1],[q[0]+n[0]*j,q[1]+n[1]*j,q[2]+.78],.045,[.42,.34,.27],4,.035);made+=4}}
  }});}
 return made}


// ----- the ground itself, and the hills far off -----
function terrain(){
 const T=5,tiles=new Map(),V=new Map(),R=130;
 for(const p of ROADPTS){for(let i=floor((p[0]-R)/T);i<=(p[0]+R)/T;i++)for(let j=floor((p[1]-R)/T);j<=(p[1]+R)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<R)tiles.set(i*65536+j,[i,j])}
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){const x=i*T+(hsh(i,j)-.5)*1.6,y=j*T+(hsh(j,i)-.5)*1.6;let z=ground(x,y);const dn=gNear;if(dn<11)z=min(z,zNear-.22*sm(11,6,dn)-.05);else z-=.6*sm(R-12,R+4,dn);v=[x,y,z];
   const dry=.55+.45*vn(x*.03,y*.03),vy=vin(x,y)*sm(5.5,9,dn);v.vy=vy;v.c=vy>.02?[sqrt(vy),0,sqrt(.95),0]:[sqrt(dry),sqrt(.22+.3*vn(x*.05+3,y*.05)),sqrt(typeof TAURUS_LAND!=='undefined'?.72:.92),0];V.set(k,v)}return v};
 const N=(i,j)=>{const v=vtx(i,j);if(!v.N){const a=vtx(i-1,j),b=vtx(i+1,j),c=vtx(i,j-1),d=vtx(i,j+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/12)*4096+floor(j/12);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 K.group({far:1600},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1),NN=[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)];
   const vy=max(a.vy,b.vy,c.vy,d.vy)>.02;if(vy){const cv=[a,b,c,d].map(v=>[sqrt(v.vy),0,sqrt(.95),0]);K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],cv,25,NN)}else K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[a.c,b.c,c.c,d.c],10,NN)}K.put()}});
 // beyond, in larger pieces: the hills, grass and oaks, far into the haze; the vineyard goes on in its pattern
 const M=40,C=new Map(),cv=(i,j)=>{const k=i*4096+j;let v=C.get(k);if(!v){const x=i*M+(hsh(i,j+50)-.5)*14,y=j*M+(hsh(j,i+50)-.5)*14;const z=ground(x,y);v=[x,y,z-.6-.9*(1-sm(R-50,R-10,gNear))];v.c=hillCover(x,y);v.dn=gNear;   // w4-vineyard: co = [oak wood, chaparral, rock, tone] (routes/shared/hills.js; day.js k 15)
v.vy=vin(x,y);C.set(k,v)}return v};
 const cn=(i,j)=>{const v=cv(i,j);return v.N=v.N||unit(cross(sub(cv(i+1,j),cv(i-1,j)),sub(cv(i,j+1),cv(i,j-1))))};
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 const I0=floor((lo[0]-1800)/M),I1=Math.ceil((hi[0]+1800)/M),J0=floor((lo[1]-1800)/M),J1=Math.ceil((hi[1]+1800)/M);
 K.group({far:5200,flat:1},()=>{for(let a=I0;a<I1;a+=8)for(let b=J0;b<J1;b+=8){for(let i=a;i<a+8;i++)for(let j=b;j<b+8;j++){const p=[cv(i,j),cv(i+1,j),cv(i+1,j+1),cv(i,j+1)];if(max(...p.map(v=>v.dn))<R-30)continue;
   if(max(...p.map(v=>v.vy))>.3)K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>[sqrt(v.vy),0,sqrt(.9),0]),25,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)]);
   else K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>v.c),15,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)])}K.put()}});
}
// the ranges beyond, all round: the near one golden with dark oak woods in its folds, then blue ridges, then the high ones faint; the haze does the rest.
// Each is a wall of columns from below the land up to its ridge; a face of a peak turned to the sun is lighter
function far(){if(typeof FARWORLD==='object')return;   // w3-farworld: the shared far world draws the real land beyond (routes/shared/farworld.js)
 K.group({far:3e4,flat:1},()=>{const O=[380,120],SH=[sin(SUNH),cos(SUNH)];
  for(const [R0,h0,n,gold,wood,base] of [[3300,330,5.5,[.50,.40,.22],[.13,.15,.08],[.42,.38,.28]],[5600,600,3.4,[.30,.32,.30],[.16,.20,.20],[.36,.40,.42]],[9400,1150,2.2,[.36,.42,.52],[.30,.36,.46],[.46,.52,.62]]]){
   const rid=t=>{let s=0,a=1,f=n;for(let o=0;o<4;o++){s+=a*(1-abs(2*vn(t*f+R0*.001+o*7.3,o*3.1)-1));a*=.5;f*=2.3}return s/1.875};
   const z=t=>h0*(.12+1.0*rid(t)**1.6*(.55+.45*vn(t*n*.31,R0*.002)))-20,P=(t,h)=>[O[0]+sin(t)*R0,O[1]+cos(t)*R0,h],dt=.005;
   for(let t=0;t<TAU;t+=dt){const z0=z(t),z1=z(t+dt),sl=(z1-z(t-dt))/(2*dt*R0),T=[cos(t),-sin(t)],lit=clamp(.5-(T[0]*SH[0]+T[1]*SH[1])*clamp(sl*2.5,-1,1)*.5),w=vn(t*60+R0,2)*.6+vn(t*190,R0)*.4;
    const top=mul(lerp(gold,wood,sm(.35,.75,w)),.72+.56*lit),mid=mul(lerp(gold,wood,.55+.3*w),.8+.3*lit);
    const m0=z0*.55-10,m1=z1*.55-10;
    K.q4(P(t,z0),P(t+dt,z1),P(t+dt,m1),P(t,m0),[0,0],[0,0],[0,0],[0,0],[top,top,mid,mid],19,[0,0,1]);
    K.q4(P(t,m0),P(t+dt,m1),P(t+dt,-60),P(t,-60),[0,0],[0,0],[0,0],[0,0],[mid,mid,base,base],19,[0,0,1])}K.put()}})}

// ----- the roads and their edges -----
// the county road is asphalt with a yellow line; inside the gate the road is dirt (k 26); how wide each is paved
const paved=s=>estate(s)?5.1:5.7,lanes=s=>estate(s)?0:4.1;
function carriageway(from,to){
 for(let s=from;s<to;s+=2){if(s%48===0)K.put();
  const b=s+2,w0=paved(s),w1=paved(b),n=6,k=estate(s)?26:1,C=t=>[0,0,estate(t)?1.05:lanes(t)/4,1];
  for(let i=0;i<n;i++){const f=-1+2*i/n,g=-1+2*(i+1)/n;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[C(s),C(s),C(b),C(b)],k,[0,0,1])}}
 K.put()}
// the county road on past the gate, east: its own points
function stubRoad(){K.group({far:900},()=>{for(let i=0;i<STUB.length-1;i++){const [x,y,z,h]=STUB[i],[x2,y2,z2,h2]=STUB[i+1],R=[cos(h),-sin(h)],R2=[cos(h2),-sin(h2)],w=5.7,n=6,t=i*2,C=[0,0,lanes(-1000)/4,1];
  for(let j=0;j<n;j++){const f=-1+2*j/n,g=-1+2*(j+1)/n;K.q4([x+R[0]*f*w,y+R[1]*f*w,z],[x+R[0]*g*w,y+R[1]*g*w,z],[x2+R2[0]*g*w,y2+R2[1]*g*w,z2],[x2+R2[0]*f*w,y2+R2[1]*f*w,z2],[f*w,t],[g*w,t],[g*w,t+2],[f*w,t+2],C,1,[0,0,1])}
  for(const e of [-1,1]){const p=[x+R[0]*e*(w-.05),y+R[1]*e*(w-.05),z-.015],q=[x2+R2[0]*e*(w-.05),y2+R2[1]*e*(w-.05),z2-.015],P=[x+R[0]*e*(w+1.4),y+R[1]*e*(w+1.4),z-.09],Q=[x2+R2[0]*e*(w+1.4),y2+R2[1]*e*(w+1.4),z2-.09];K.q4(p,q,Q,P,[0,0],[0,0],[0,0],[0,0],[[.35,.25,1,0],[.35,.25,1,0],[.9,.62,.96,0],[.9,.62,.96,0]],10,[0,0,1])}
  if(i%24===0)K.put()}})}
// verges: a strip of earth and dry grass beside the road, sloping down to the ground
function edges(){
 for(let s=roadStart+4;s<finish-2;s+=4){if(s%48===0)K.put();if(s>=-A.fork&&s<0)continue;const b=s+4;
  for(const e of [-1,1]){const w=paved(s),w2=paved(b),O=(t,d,z)=>{const p=at(t,e*d);p[2]=min(ground(p[0],p[1]),p[2]+1.4)+z;return p};
   const c=estate(s)?[.85,.42,.95,0]:[.9,.62,.96,0],c0=estate(s)?[.8,.3,.92,0]:[.35,.25,1,0];
   if(estate(s))K.q4(at(s,e*(w-.05),-.005),at(b,e*(w2-.05),-.005),at(b,e*(w2+1.2),-.06),at(s,e*(w+1.2),-.06),[e*(w-.05),s],[e*(w2-.05),b],[e*(w2+1.2),b],[e*(w+1.2),s],[0,0,1.05,1],26,[0,0,1]);
   else K.q4(at(s,e*(w-.05),-.015),at(b,e*(w2-.05),-.015),at(b,e*(w2+1.2),-.07),at(s,e*(w+1.2),-.07),[0,0],[0,0],[0,0],[0,0],[c0,c0,c,c],10,[0,0,1]);
   const m=O(s,10,.02),n=O(b,10,.02);K.q4(at(s,e*(w+1.2),-.07),at(b,e*(w2+1.2),-.07),n,m,[0,0],[0,0],[0,0],[0,0],c,10,[0,0,1])}}
 K.put()}
// a ranch fence along the county road: grey posts and three wires (the wires as thin dark strips)
function fences(){K.group({far:500},()=>{for(let s=roadStart+30;s<A.gate-24;s+=4){if(s%96===0)K.put();for(const e of [-1,1]){const x=e*8.2,p=at(s,x),q=at(s+4,x);p[2]=ground(p[0],p[1]);q[2]=ground(q[0],q[1]);
  if(s%8===2)K.post([p[0],p[1],p[2]-.3],[p[0],p[1],p[2]+1.2],.06,[.66,.62,.56],5);for(const z of [.55,.85,1.12])K.q([p[0],p[1],p[2]+z+.012],[q[0],q[1],q[2]+z+.012],[q[0],q[1],q[2]+z-.012],[p[0],p[1],p[2]+z-.012],[.3,.3,.3],16)}}})}
