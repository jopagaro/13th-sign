// ---------- CANCER: the land by the sea, the road and its edges ----------
// Sea level is z = 0. The sea lies to the left of the way out (west); inland the dry hills of October climb away to the right.
const table=(T,s)=>{let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[i],b=T[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],q))};
// [s, metres from the road to the water on the sea side, how steeply the land climbs on the other]
const SHORE=[[-1080,38,.30],[-900,30,.34],[-600,44,.28],[-300,52,.22],[-140,96,.12],[30,96,.12],[160,46,.26],[400,26,.40],[700,22,.52],[900,34,.44],[1100,24,.58],[1350,28,.46],[1600,30,.36],[1800,34,.28],[A.k,34,.2]];
const shoreAt=s=>table(SHORE,s);
// the light stands in the middle of the loop
const LIGHT=(()=>{let c=[0,0,0];for(let s=A.j;s<A.k;s++)c=add(c,at(s));c=mul(c,1/A.lp);return c})();
const LR0=hypot(LIGHT[0]-at(A.j+A.lp/2)[0],LIGHT[1]-at(A.j+A.lp/2)[1]);
// the road's points, every four metres, in cells of forty: [x, y, z, right x, right y, s]
const GS=new Map(),GC=40,ROADPTS=[];
for(let s=roadStart+4;s<=A.k;s+=4){const p=at(s),h=heading(s),k=floor(p[0]/GC)*4096+floor(p[1]/GC);GS.has(k)||GS.set(k,[]);const e=[p[0],p[1],p[2],cos(h),-sin(h),s];GS.get(k).push(e);if(s%40===0)ROADPTS.push(e)}
let gNear=0,gS=0,gE=0,zNear=0;
// nearest point of the road to (x, y): distance, s, signed distance to the right of it
function nearest(x,y,wide=false){let dn=1e9,best=null;
 if(!wide){const ci=floor(x/GC),cj=floor(y/GC);for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=GS.get(i*4096+j);if(L)for(const p of L){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}}}
 if(!best)for(const p of ROADPTS){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}
 return [dn,best]}
// height of the land at a world point
function ground(x,y){
 let [dn,p]=nearest(x,y);if(dn>150)[dn,p]=nearest(x,y,true);
 const u=(x-p[0])*p[3]+(y-p[1])*p[4],s=p[5],z0=p[2],[sh,climb]=shoreAt(s);gNear=dn;gS=s;gE=u;zNear=z0;
 const n1=vn(x*.05,y*.05)-.5,n2=vn(x*.17+9,y*.17)-.5;
 // round the lighthouse: the point is a flat lawn inside the loop, with rocks and the sea all round outside it
 const dl=hypot(x-LIGHT[0],y-LIGHT[1]);
 if(dl<LR0-6)return z0-.25+n2*.15+.4*sm(LR0-6,0,dl);
 let h;
 if(u<0){const e=-u,c=dl<LR0+80?LR0+26:sh;   // the sea side: a verge, then the bluff down to the water
  h=e<7?z0-.3:mix(z0-.6,-3,sm(7,c,e+n1*10))+n2*1.4*sm(9,20,e)*sm(c+8,c-6,e)-sm(c,c+60,e)*6}
 else{const e=max(0,u-8.5);h=z0-.3+(climb>0?70*(1-exp(-e*climb/70)):0)+(n1*7+n2*2)*sm(12,40,u)}
 if(dn>130){const far=u<0?-8:z0+70*(1-exp(-(dn-8)*.28/70))+(vn(x*.004,y*.004)-.5)*120*sm(150,400,dn);h=mix(h,far,sm(130,260,dn))}
 // the Solarium: deck and parking level with the road, the beach under the deck, then the water
 const so=SOLAREA(x,y);if(so)h=mix(h,so[0],so[1]);
 return h}
// how wooded it is (here: not at all), haze, light
function woodOf(s){return [0,.95,1,0]}
const airOf=s=>[.00028,1,.92,1];
const leavesAt=()=>0,litter=()=>0,drift=()=>0;

// ----- what grows by the sea: cards from the game's own forest picture -----
const FOR={red:[.01,0,.46,1],top:[.01,0,.46,.46],fir:[.57,0,.92,.609],fern:[.48,.61,.99,1]};
const FL=(i,j=0)=>[i*.25+.003,j*.5+.004,i*.25+.247,j*.5+.496];
function card(x,y,z,h,kind,col,cross=true,ang=rnd()*PI,k=2,uv=FOR[kind]){const w=h*(kind==='red'?.35:kind==='top'?.76:kind==='fir'?.42:1.0)*.5*(kind==='fern'?1.1:1);
 for(const a of cross?[ang,ang+PI/2]:[ang]){const u=[cos(a)*w,sin(a)*w,0],N=[-sin(a),cos(a),.25];K.q([x-u[0],y-u[1],z+h],[x+u[0],y+u[1],z+h],[x+u[0],y+u[1],z],[x-u[0],y-u[1],z],col,k,uv,N)}}
function bough(o,az,len,rise,roll,cell,col,k=4){const u=[cos(az),sin(az),rise],l=hypot(...u),U=mul(u,len/l),side=[-sin(az),cos(az),0],v=add(mul(cross(side,mul(U,1/len)),-cos(roll)),mul(side,sin(roll))),V=mul(v,len*.5),N=unit(add(cross(mul(U,1/len),v),[0,0,.7]));
 K.q(add(o,V),add(add(o,U),V),sub(add(o,U),V),sub(o,V),col,k,cell,N)}
const NEEDLE=[1.06,1.02,.95];
const tuft=(x,y,z,h,c=[1.15,1.05,.85])=>card(x,y,z-.04,h,'fern',c,false,rnd()*PI,4,FL(3,1));
function shrub(x,y,z,r,c=[.74,.80,.60],cell=2,n=15){for(let i=0;i<n;i++){const a=i*2.4+rnd(),e=rnd();bough([x+cos(a)*r*.18*e,y+sin(a)*r*.18*e,z+r*.10],a,r*(.75+.5*rnd()),.15+1.5*e*e,(rnd()-.5)*2.2,FL(cell,1),mul(c,.62+.5*rnd()))}}
function boulder(x,y,z,r,id,c=[.80,.78,.72],k=8){const P=(a,b)=>{const t=a/6*TAU+hsh(id,9),f=b/3*PI/2,g=r*(.82+.36*hsh(id+(a%6)*3,b+1));return {p:[x+cos(t)*cos(f)*g*1.15,y+sin(t)*cos(f)*g,z+sin(f)*g*.72],N:[cos(t)*cos(f),sin(t)*cos(f),sin(f)]}};
 for(let b=0;b<3;b++)for(let a=0;a<6;a++){const A1=P(a,b+1),B=P(a+1,b+1),C=P(a+1,b),D=P(a,b);K.q4(A1.p,B.p,C.p,D.p,[a/6*r,b*.3*r],[(a+1)/6*r,b*.3*r],[(a+1)/6*r,(b+1)*.3*r],[a/6*r,(b+1)*.3*r],c,k,[A1.N,B.N,C.N,D.N])}}
// a Monterey cypress: a bent trunk and flat layers of dark green, leaning away from the wind off the sea
function cypress(x,y,z,h){const lean=[.25*h,-.12*h],t=[x+lean[0]*.6,y+lean[1]*.6,z+h*.62];K.post([x,y,z-.5],t,.18+h*.02,[.62,.52,.44],7,.1+h*.012,3);
 const c=mul([.62,.74,.55],.75+.3*hsh(x,y));for(let i=0;i<5;i++){const q=i/4,cz=z+h*(.48+.48*q),cx=x+lean[0]*(.4+.7*q),cy=y+lean[1]*(.4+.7*q),R=h*(.42-.16*q);
  for(let j=0;j<12;j++){const a=j*TAU/12+rnd()*.4;bough([cx,cy,cz],a,R*(.7+.5*rnd()),.05+.1*rnd(),(rnd()-.5)*.6,FL(2,1),mul(c,.8+.3*rnd()))}}}
const GOLD=[[1.02,.86,.62],[.92,.80,.58],[.80,.78,.55],[1.10,.95,.70]];
// dry grass, bushes and rock on both sides of the road, thinning out with distance
function slopes(){
 K.group({far:420},()=>{for(let s=roadStart+20;s<A.k-4;s+=5){if(s%25===0)K.put();
  for(const e of [-1,1])for(let i=0;i<(e>0?7:4);i++){const x=e*(7.5+(e>0?60:30)*rnd()**1.5),p=at(s+rnd()*5,x);if(keepOff(p[0],p[1]))continue;const z=ground(p[0],p[1]);if(gNear<7.4||z<1.2||gNear<abs(x)*.75)continue;const q=rnd();
   if(q<.55){const n=3+floor(rnd()*6),c=GOLD[floor(rnd()*4)];for(let j=0;j<n;j++){const u=p[0]+(rnd()-.5)*2.6,v=p[1]+(rnd()-.5)*2.6;tuft(u,v,ground(u,v),.45+rnd()*.7,mul(c,.8+.4*rnd()))}}
   else if(q<.84)shrub(p[0],p[1],z-.1,.5+rnd()**2*1.4,rnd()<.3?[.90,.80,.55]:[.58+.2*rnd(),.70,.48]);
   else if(q<.96)boulder(p[0],p[1],z-.25,.3+rnd()**2*1.1,floor(rnd()*9999),[.78,.74,.66]);
   else if(e>0&&abs(x)>14)cypress(p[0],p[1],z,6+rnd()*6)}}});
 // rocks at the foot of the bluff, in and out of the water
 K.group({far:900},()=>{for(let s=roadStart+20;s<A.k;s+=7){if(s%49===0)K.put();const [sh]=shoreAt(s);if(s>-150&&s<40)continue;const dl=hypot(at(s)[0]-LIGHT[0],at(s)[1]-LIGHT[1]);
  for(let i=0;i<2;i++){const x=-(dl<LR0+70?LR0*.2+24:sh)-rnd()*14,p=at(s+rnd()*7,x),z=ground(p[0],p[1]);if(gNear<abs(x)*.8||z>4)continue;boulder(p[0],p[1],min(z,0)-.6,1+rnd()**2*3.5,floor(rnd()*9999),[.62,.60,.56])}}});
}
// places that keep the ground clear for themselves: [x, y, radius]
const CLEAR=[];const keepOff=(x,y)=>CLEAR.some(([a,b,r])=>hypot(x-a,y-b)<r)||!!SOLAREA(x,y);

// ----- the ground itself, the sea and the far hills -----
function terrain(){
 const T=6,tiles=new Map(),V=new Map(),R=112;
 for(let s=roadStart+6;s<=A.k;s+=4){const p=at(s);for(let i=floor((p[0]-R)/T);i<=(p[0]+R)/T;i++)for(let j=floor((p[1]-R)/T);j<=(p[1]+R)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<R)tiles.set(i*65536+j,[i,j])}
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){const x=i*T+(hsh(i,j)-.5)*2.4,y=j*T+(hsh(j,i)-.5)*2.4;let z=ground(x,y);if(gNear<13&&!SOLAREA(x,y))z=min(z,zNear-.25*sm(13,6,gNear)-.05);else if(gNear>100)z-=3*sm(100,112,gNear);v=[x,y,z];
   const dry=.55+.45*vn(x*.03,y*.03);v.c=[sqrt(dry),sqrt(.25+.35*vn(x*.05+3,y*.05)),sqrt(.92),0];V.set(k,v)}return v};
 const N=(i,j)=>{const v=vtx(i,j);if(!v.N){const a=vtx(i-1,j),b=vtx(i+1,j),c=vtx(i,j-1),d=vtx(i,j+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/10)*4096+floor(j/10);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 K.group({far:1400},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1),top=max(a[2],b[2],c[2],d[2]);if(top<-2.5)continue;
   const NN=[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)];if((top<2.6||SOLAREA(a[0],a[1])&&top<SOLF.z0-1)&&min(a[2],b[2],c[2],d[2])>-2.5&&NN.every(n=>n[2]>.7))K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[.70,.64,.54],24,NN);else K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[a.c,b.c,c.c,d.c],10,NN)}K.put()}});
 // inland, in larger pieces: the hills, grass and scrub, far into the haze
 const M=40,C=new Map(),cv=(i,j)=>{const k=i*4096+j;let v=C.get(k);if(!v){const x=i*M+(hsh(i,j+50)-.5)*14,y=j*M+(hsh(j,i+50)-.5)*14;const z=ground(x,y);v=[x,y,gNear<100?z-4*sm(70,100,gNear):z];v.c=[.55+.4*vn(x*.01,y*.01),1,1,1];v.dn=gNear;C.set(k,v)}return v};
 const cn=(i,j)=>{const v=cv(i,j);return v.N=v.N||unit(cross(sub(cv(i+1,j),cv(i-1,j)),sub(cv(i,j+1),cv(i,j-1))))};
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 const I0=floor((lo[0]-1200)/M),I1=Math.ceil((hi[0]+1600)/M),J0=floor((lo[1]-1400)/M),J1=Math.ceil((hi[1]+1400)/M);
 K.group({far:4200,flat:1},()=>{for(let a=I0;a<I1;a+=8)for(let b=J0;b<J1;b+=8){for(let i=a;i<a+8;i++)for(let j=b;j<b+8;j++){const p=[cv(i,j),cv(i+1,j),cv(i+1,j+1),cv(i,j+1)];if(max(...p.map(v=>v.dn))<92||max(...p.map(v=>v[2]))<-1.5)continue;K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>v.c),15,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)])}K.put()}});
 // the sea: one sheet, in squares of twenty metres along the coast and ever larger ones out to the horizon. co.r: how shallow
 K.group({far:3e4,flat:1},()=>{const edge=(a,b,far)=>{const o=[];for(let v=a;v<b;v+=20)o.push(v);o.push(b);let d=20;for(let v=b;v<b+far;){d*=1.32;v+=d;o.push(v)}let u=a;d=20;const L=[];while(u>a-far){d*=1.32;u-=d;L.unshift(u)}return L.concat(o)};
  const X=edge(lo[0]-500,hi[0]+300,26000),Y=edge(lo[1]-700,hi[1]+700,26000),inBox=(x,y)=>x>=lo[0]-500&&x<=hi[0]+300&&y>=lo[1]-700&&y<=hi[1]+700;
  const D=new Map(),dep=(i,j)=>{const k=i*4096+j;let v=D.get(k);if(v===undefined){const x=X[i],y=Y[j];if(inBox(x,y)){const g=ground(x,y);v=[clamp(1+g/5),gNear<200&&g>0?1:0]}else{const [d,p]=nearest(x,y,true);v=[0,d<3000&&(x-p[0])*p[3]+(y-p[1])*p[4]>0?1:0]}D.set(k,v)}return v};
  for(let i=0;i<X.length-1;i++){for(let j=0;j<Y.length-1;j++){const c=[dep(i,j+1),dep(i+1,j+1),dep(i+1,j),dep(i,j)];if(c.every(v=>v[0]>=1)||c.every(v=>v[1]))continue;
    K.q4([X[i],Y[j+1],0],[X[i+1],Y[j+1],0],[X[i+1],Y[j],0],[X[i],Y[j],0],[0,0],[0,0],[0,0],[0,0],c.map(v=>[min(v[0],1),1,1,1]),14,[0,0,1])}if(i%5===0)K.put()}});
}
function far(){
 // across the water to the north: the coast going on, headland behind headland, paler as they go
 K.group({far:2.5e4,flat:1},()=>{const O=at(A.j);for(const [R0,h0,n,c] of [[3400,120,6,[.40,.52,.50]],[6200,260,4,[.50,.62,.70]],[9800,520,2.4,[.60,.72,.86]]]){const z=t=>h0*(.25+.8*vn(t*n+R0,1)+.25*vn(t*n*4.1,R0))*sm(-.55,-.2,t)*sm(1.9,1.5,t)-2,P=(t,h)=>[O[0]+sin(t)*R0,O[1]+cos(t)*R0,h];
  for(let t=-.55;t<1.9;t+=.025){const k=.97+.06*vn(t*40,R0);K.q4(P(t,z(t)),P(t+.025,z(t+.025)),P(t+.025,-30),P(t,-30),[0,0],[0,0],[0,0],[0,0],[mul(c,k),mul(c,k),mul(c,1.1),mul(c,1.1)],19,[0,0,1])}K.put()}})}

// ----- the road and its edges -----
const paved=s=>{const g=fold(s);return g>A.j-6&&g<A.k+6?5.4:5.9},lanes=s=>{const g=fold(s);return g>A.j-30?0:4.35};
function carriageway(from,to){
 for(let s=from;s<to;s+=2){if(s%48===0)K.put();
  const b=s+2,w0=paved(s),w1=paved(b),n=6,dz=s>A.k-44?-.012*sm(A.k-44,A.k-30,s):0,C=t=>[0,0,lanes(t)/4,1];
  for(let i=0;i<n;i++){const f=-1+2*i/n,g=-1+2*(i+1)/n;K.q4(at(s,f*w0,dz),at(s,g*w0,dz),at(b,g*w1,dz),at(b,f*w1,dz),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[C(s),C(s),C(b),C(b)],1,[0,0,1])}}
 K.put()}
const WALL=[.98,.92,.80],CAP=[1.1,1.04,.92],STEEL=[.82,.83,.84],ASH=[.42,.43,.45];
// low stone wall along the road, with a rough cap
function parapet(s0,s1,x,h=.8,w=.5,zb=-.5,c=WALL){
 const {q}=K,e=sign(x),a=abs(x),n=max(1,round((s1-s0)/2.5)),S=1.5;
 for(let i=0;i<n;i++){const s=mix(s0,s1,i/n),t=mix(s0,s1,(i+1)/n),j=h+(hsh(s,3)-.5)*.07,k=h+(hsh(t,3)-.5)*.07,o=mul(c,.9+.2*hsh(s,x));
  q(at(s,x,j),at(t,x,k),at(t,x,zb),at(s,x,zb),o,8,[s/S,-j/S,t/S,-zb/S]);q(at(s,e*(a+w),j),at(t,e*(a+w),k),at(t,e*(a+w),zb),at(s,e*(a+w),zb),o,8,[s/S,-j/S,t/S,-zb/S]);
  const c2=mul(CAP,.92+.16*hsh(i,s0)),g=.012;q(at(s+g,e*(a-.07),j+.13),at(t-g,e*(a-.07),k+.13),at(t-g,e*(a+w+.07),k+.13),at(s+g,e*(a+w+.07),j+.13),c2,8,[s/S,.1,t/S,.1+.64/S]);
  q(at(s+g,e*(a-.07),j+.13),at(t-g,e*(a-.07),k+.13),at(t-g,e*(a-.07),k-.01),at(s+g,e*(a-.07),j-.01),c2,8,[s/S,.02,t/S,.11]);q(at(s+g,e*(a+w+.07),j+.13),at(t-g,e*(a+w+.07),k+.13),at(t-g,e*(a+w+.07),k-.01),at(s+g,e*(a+w+.07),j-.01),c2,8,[s/S,.02,t/S,.11])}
 for(const s of [s0,s1])q(at(s,x,h+.1),at(s,e*(a+w),h+.1),at(s,e*(a+w),zb),at(s,x,zb),c,8,[0,-h/S,w/S,-zb/S])}
// white posts with a steel strip: the coast road's rail
function rail(s0,s1,x){const {q,post}=K,e=sign(x),a=abs(x);for(let s=s0;s<s1;s+=4){const t=min(s+4,s1);post(at(s,e*(a+.22),-.5),at(s,e*(a+.22),.78),.09,[.95,.94,.90],6,.085);
  for(const [z0,z1] of [[.40,.50],[.50,.62],[.62,.72]])q(at(s,e*(a+(z0===.5?.05:0)),z1),at(t,e*(a+(z0===.5?.05:0)),z1),at(t,e*(a+(z0===.5?.05:0)),z0),at(s,e*(a+(z0===.5?.05:0)),z0),STEEL,16);
  q(at(s,e*(a+.1),.72),at(t,e*(a+.1),.72),at(t,e*(a+.1),.40),at(s,e*(a+.1),.40),ASH,16)}}
const tileUV=(i,j)=>[j*.125+.004,i*.0625+.002,(j+1)*.125-.004,(i+1)*.0625-.002],rowUV=i=>[.002,i*.0625+.002,.998,(i+1)*.0625-.002];
// [from, to, side]: stretches with a wall on the sea side instead of the rail; where the parking is there is neither
const WALLS=[[420,600,-1],[1080,1300,-1],[-760,-560,-1]],OPEN=[[-150,42,-1],[A.j-40,A.k+40,1]];
function edges(){
 const walled=(s,e)=>WALLS.some(([a,b,x])=>s+4>a&&s<b&&x*e>0),open=(s,e)=>OPEN.some(([a,b,x])=>s+4>a&&s<b&&x*e>0)||s>A.j+30&&s<A.k-30&&e>0;
 for(let s=roadStart+4;s<A.k-2;s+=4){if(s%48===0)K.put();const b=s+4,inLoop=s>A.j-4&&s<A.k;
  for(const e of [-1,1]){if(inLoop&&((s<A.j+40||s>A.k-44)))continue;const w=paved(s),w2=paved(b),O=(t,d,z)=>{const p=at(t,e*d);p[2]=min(ground(p[0],p[1]),p[2]+1.4)+z;return p};
   const c=[.9,.62,.96,0],c0=[.35,.25,1,0];
   K.q4(at(s,e*(w-.05),-.015),at(b,e*(w2-.05),-.015),at(b,e*(w2+1.2),-.07),at(s,e*(w+1.2),-.07),[0,0],[0,0],[0,0],[0,0],[c0,c0,c,c],10,[0,0,1]);
   if(!SOLAREA(...at(s,e*9).slice(0,2))){const m=O(s,11.5,.02),n=O(b,11.5,.02);K.q4(at(s,e*(w+1.2),-.07),at(b,e*(w2+1.2),-.07),n,m,[0,0],[0,0],[0,0],[0,0],c,10,unit(add([0,0,1.4],mul(cross(sub(n,m),sub(m,at(s,e*(w+1.2)))),-.02*e))))}
   if(e<0&&!walled(s,e)&&!open(s,e))rail(s,b,e*6.25);
   const turn=heading(s+12)-heading(s);if(s%12===0&&e*turn<-.11&&s>200&&s<A.j-40&&!open(s,e)){const F=K.frame(s,e*6.65),z=.85;K.q(F(-.5,0,z+1),F(.5,0,z+1),F(.5,0,z),F(-.5,0,z),[1,1,1],6,tileUV(6,e>0?0:1));K.q(F(-.5,.03,z+1),F(.5,.03,z+1),F(.5,.03,z),F(-.5,.03,z),ASH,16);K.post(F(0,.07,-.5),F(0,.07,z+.95),.04,ASH,5)}
  }}
 K.put();for(const [a,b,x] of WALLS){parapet(a,b,x*6.3,.75);K.put()}
}
