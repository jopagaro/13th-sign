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
 if(!best)for(const p of ROADPTS){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}
 return [dn,best]}
// the hills as they would be without the roads; the roads cut into them and lift them, and the difference is spread smoothly between (Shepard)
const HILL=(x,y)=>{const far=sm(260,1400,hypot(x-380,y-120));return 9*vn(x*.0031+.5,y*.0031)+3.2*vn(x*.011,y*.011+7)+.8*vn(x*.045,y*.045)+far*(70*vn(x*.0013+3,y*.0013+1)-8)+far*far*60};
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
 return h}
// how wooded it is (here: open country), haze, light
function woodOf(s){return [0,.95,1,0]}
const airOf=s=>[.00034,1,.92,1];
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
const BARK=[.50,.47,.44],OAKLEAF=[.50,.58,.36];
// a valley oak: a short thick trunk, limbs spreading wide, a broad dome of small dark leaves. r: how far the crown reaches; hero: more of everything (the two over the table)
function oak(x,y,z,r,hero=false){
 const {post}=K,h1=hero?3.5:max(2.1,r*.27),lean=[(hsh(x,y)-.5)*.6,(hsh(y,x)-.5)*.6],top=[x+lean[0],y+lean[1],z+h1];post([x,y,z-.6],top,r*.04+.17,BARK,7,r*.03+.12,3);
 const L=hero?8:5,c=mul(OAKLEAF,.78+.3*hsh(x+1,y)),pick=()=>FL(rnd()<.7?3:2,0);
 for(let i=0;i<L;i++){const a=i/L*TAU+hsh(x,i)*.8,e=.55+.4*hsh(i,y),end=[top[0]+cos(a)*r*e*.72,top[1]+sin(a)*r*e*.72,z+h1+r*(.16+.22*hsh(i,x))];post(top,end,r*.016+.07,BARK,5,r*.006+.03,3);
  const n=hero?30:11;for(let j=0;j<n;j++){const q=.3+.7*rnd(),b=a+(rnd()-.5)*2.6,o=add(lerp(top,end,q),[(rnd()-.5)*r*.22,(rnd()-.5)*r*.22,(rnd()-.35)*.9]);o[2]=max(o[2],z+h1-.15);
   bough(o,b,r*(.24+.2*rnd()),.08+.45*rnd()*rnd(),(rnd()-.5)*1.4,pick(),mul(c,.72+.42*rnd()))}}
 // the top of the dome
 for(let j=0;j<(hero?26:9);j++){const b=rnd()*TAU,q=rnd(),o=[top[0]+cos(b)*r*.38*q,top[1]+sin(b)*r*.38*q,z+h1+r*(.28+.16*rnd())];bough(o,b,r*(.26+.2*rnd()),.2+.4*rnd(),(rnd()-.5)*1.2,pick(),mul(c,.85+.35*rnd()))}}
const GOLD=[[1.02,.86,.62],[.92,.80,.58],[.80,.78,.55],[1.10,.95,.70]];
// places that keep the ground clear for themselves: [x, y, radius]
const CLEAR=[];const keepOff=(x,y)=>CLEAR.some(([a,b,r])=>hypot(x-a,y-b)<r);
// ----- the country: grass, scrub, oaks and rock where there are no vines -----
function country(){
 K.group({far:520},()=>{const seen=new Set();for(const p of ROADPTS){const cell=floor(p[0]/24)*4096+floor(p[1]/24);
  for(let i=0;i<5;i++){const e=rnd()<.5?-1:1,d=7.5+70*rnd()**1.6,x=p[0]+p[3]*e*d+(rnd()-.5)*4,y=p[1]+p[4]*e*d+(rnd()-.5)*4;if(keepOff(x,y)||vin(x,y)>.3)continue;const z=ground(x,y);if(gNear<7.2)continue;const q=rnd();
   if(q<.62){const n=3+floor(rnd()*6),c=GOLD[floor(rnd()*4)];for(let j=0;j<n;j++){const u=x+(rnd()-.5)*2.6,v=y+(rnd()-.5)*2.6;tuft(u,v,ground(u,v),.45+rnd()*.6,mul(c,.8+.4*rnd()))}}
   else if(q<.86)shrub(x,y,z-.1,.5+rnd()**2*1.2,rnd()<.4?[.80,.74,.50]:[.50+.2*rnd(),.62,.42]);
   else if(q<.95)boulder(x,y,z-.25,.3+rnd()**2*.9,floor(rnd()*9999));
   else if(!seen.has(cell)&&d>14){seen.add(cell);oak(x,y,z,5+rnd()*5)}}
  if(p[5]%40===2)K.put()}});
 // valley oaks on the hills beyond, alone and in twos and threes
 K.group({far:2400},()=>{for(let i=0;i<260;i++){const a=rnd()*TAU,R=140+rnd()**.7*1100,x=380+cos(a)*R,y=120+sin(a)*R;if(vin(x,y)>.2||keepOff(x,y))continue;const z=ground(x,y);if(gNear<16)continue;
  const n=rnd()<.4?1+floor(rnd()*3):1;for(let j=0;j<n;j++){const u=x+(rnd()-.5)*30*j,v=y+(rnd()-.5)*30*j;oak(u,v,ground(u,v),6+rnd()*6)}if(i%12===0)K.put()}})}
// ----- the vines -----
// leaves of late October: mostly gold, some rust, a little green left; a row's colour drifts slowly along it
function leafCol(x,y){const n=vn(x*.021+1,y*.009),m=vn(x*.13,y*.05+3);const c=mix(0,1,n);return [mix(1.08,.98,c)*(.9+.2*m),mix(.80,.92,c)*(.9+.2*m),mix(.42,.52,c)*(.85+.3*m)]}
function vines(){
 // which parts of each row lie near a road (built in full), further (one card), or far (the ground's pattern): [k, y0, y1, near]
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS)if(p[6]===1){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 const k0=floor((lo[0]-110)/ROW),k1=Math.ceil((hi[0]+110)/ROW),T=new Map(),tile=(x,y)=>{const k=floor(x/64)*4096+floor(y/64);T.has(k)||T.set(k,[]);return T.get(k)};
 for(let k=k0;k<=k1;k++){const x=rowX(k);let run=null;
  for(let y=lo[1]-110;y<hi[1]+110;y+=2){const v=vin(x,y);let dn=1e9;if(v>.5){const [d,p]=nearest(x,y);dn=d;if(p&&p[6]!==1&&d<40)dn=-1}
   const band=v<=.5||dn<7.6||keepOff(x,y)?0:dn<30?2:dn<120?1:0;
   if(run&&(run.band!==band||y-run.y0>=(band===2?16:32))){tile(x,run.y0).push([x,run.y0,y,run.band]);run=null}
   if(band&&!run)run={y0:y,band}}
  if(run)tile(x,run.y0).push([x,run.y0,hi[1]+110,run.band])}
 const {post}=K;let made=0;
 for(const list of T.values()){K.group({far:list.some(r=>r[3]===2)?380:700},()=>{
  for(const [x,y0,y1,band] of list){
   const n=max(1,round((y1-y0)/(band===2?4:8))),P=i=>{const y=mix(y0,y1,i/n);return [x,y,ground(x,y)]};
   for(let i=0;i<n;i++){const a=P(i),b=P(i+1),c=leafCol(x,a[1]),c2=leafCol(x,b[1]),ya=a[1]-y0,yb=b[1]-y0;
    if(band===2){const lo_=.78,hi_=1.78,w=.27;
     for(const e of [-1,1])K.q4([x+e*w,a[1],a[2]+hi_],[x+e*w,b[1],b[2]+hi_],[x+e*w*.7,b[1],b[2]+lo_],[x+e*w*.7,a[1],a[2]+lo_],[ya,1],[yb,1],[yb,0],[ya,0],[c,c2,c2,c],27,[[e,0,.25],[e,0,.25],[e,0,.25],[e,0,.25]]);
     K.q4([x-w,a[1],a[2]+hi_-.06],[x-w,b[1],b[2]+hi_-.06],[x+w,b[1],b[2]+hi_-.06],[x+w,a[1],a[2]+hi_-.06],[ya+.45,.86],[yb+.45,.86],[yb+.45,.70],[ya+.45,.70],[c,c2,c2,c],27,[0,0,1]);made+=3}
    else{K.q4([x,a[1],a[2]+1.72],[x,b[1],b[2]+1.72],[x,b[1],b[2]+.70],[x,a[1],a[2]+.70],[ya,1],[yb,1],[yb,0],[ya,0],[c,c2,c2,c],27,[[1,0,.4],[1,0,.4],[1,0,.4],[1,0,.4]]);made++}}
   // stakes and the old trunks under the leaves, close to the road only
   if(band===2)for(let y=ceil6(y0);y<y1;y+=6){const z=ground(x,y);post([x,y,z-.3],[x,y,z+1.86],.035,[.70,.62,.52],4);made+=4;
    for(const u of [1.5,3,4.5]){const yy=y+u;if(yy>=y1)break;const zz=ground(x,yy);post([x,yy,zz-.1],[x+(hsh(x,yy)-.5)*.12,yy,zz+.78],.045,[.42,.34,.27],4,.035);made+=4}}
  }});}
 return made}
const ceil6=y=>Math.ceil(y/6)*6;

// ----- the ground itself, and the hills far off -----
function terrain(){
 const T=5,tiles=new Map(),V=new Map(),R=130;
 for(const p of ROADPTS){for(let i=floor((p[0]-R)/T);i<=(p[0]+R)/T;i++)for(let j=floor((p[1]-R)/T);j<=(p[1]+R)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<R)tiles.set(i*65536+j,[i,j])}
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){const x=i*T+(hsh(i,j)-.5)*1.6,y=j*T+(hsh(j,i)-.5)*1.6;let z=ground(x,y);const dn=gNear;if(dn<11)z=min(z,zNear-.22*sm(11,6,dn)-.05);else z-=.6*sm(R-12,R+4,dn);v=[x,y,z];
   const dry=.55+.45*vn(x*.03,y*.03),vy=vin(x,y)*sm(5.5,9,dn);v.vy=vy;v.c=vy>.02?[sqrt(vy),0,sqrt(.95),0]:[sqrt(dry),sqrt(.22+.3*vn(x*.05+3,y*.05)),sqrt(.92),0];V.set(k,v)}return v};
 const N=(i,j)=>{const v=vtx(i,j);if(!v.N){const a=vtx(i-1,j),b=vtx(i+1,j),c=vtx(i,j-1),d=vtx(i,j+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/12)*4096+floor(j/12);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 K.group({far:1600},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1),NN=[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)];
   const vy=max(a.vy,b.vy,c.vy,d.vy)>.02;if(vy){const cv=[a,b,c,d].map(v=>[sqrt(v.vy),0,sqrt(.95),0]);K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],cv,25,NN)}else K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[a.c,b.c,c.c,d.c],10,NN)}K.put()}});
 // beyond, in larger pieces: the hills, grass and oaks, far into the haze; the vineyard goes on in its pattern
 const M=40,C=new Map(),cv=(i,j)=>{const k=i*4096+j;let v=C.get(k);if(!v){const x=i*M+(hsh(i,j+50)-.5)*14,y=j*M+(hsh(j,i+50)-.5)*14;const z=ground(x,y);v=[x,y,z-.6-.9*(1-sm(R-50,R-10,gNear))];v.c=[.55+.4*vn(x*.01,y*.01),1,1,1];v.dn=gNear;v.vy=vin(x,y);C.set(k,v)}return v};
 const cn=(i,j)=>{const v=cv(i,j);return v.N=v.N||unit(cross(sub(cv(i+1,j),cv(i-1,j)),sub(cv(i,j+1),cv(i,j-1))))};
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 const I0=floor((lo[0]-1800)/M),I1=Math.ceil((hi[0]+1800)/M),J0=floor((lo[1]-1800)/M),J1=Math.ceil((hi[1]+1800)/M);
 K.group({far:5200,flat:1},()=>{for(let a=I0;a<I1;a+=8)for(let b=J0;b<J1;b+=8){for(let i=a;i<a+8;i++)for(let j=b;j<b+8;j++){const p=[cv(i,j),cv(i+1,j),cv(i+1,j+1),cv(i,j+1)];if(max(...p.map(v=>v.dn))<R-30)continue;
   if(max(...p.map(v=>v.vy))>.3)K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>[sqrt(v.vy),0,sqrt(.9),0]),25,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)]);
   else K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>v.c),15,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)])}K.put()}});
}
// the coast range far to the west and the mountains north and east, paler as they go
function far(){
 K.group({far:3e4,flat:1},()=>{const O=[380,120];for(const [R0,h0,n,c] of [[3600,260,5,[.42,.46,.40]],[6400,520,3.4,[.52,.58,.64]],[10500,900,2.2,[.62,.70,.82]]]){const z=t=>h0*(.25+.8*vn(t*n+R0,1)+.25*vn(t*n*4.1,R0))-20,P=(t,h)=>[O[0]+sin(t)*R0,O[1]+cos(t)*R0,h];
  for(let t=0;t<TAU;t+=.02){const k=.97+.06*vn(t*40,R0);K.q4(P(t,z(t)),P(t+.02,z(t+.02)),P(t+.02,-60),P(t,-60),[0,0],[0,0],[0,0],[0,0],[mul(c,k),mul(c,k),mul(c,1.1),mul(c,1.1)],19,[0,0,1])}K.put()}})}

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
