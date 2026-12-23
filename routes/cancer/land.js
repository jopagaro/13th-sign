// ---------- CANCER: the land by the sea, the road and its edges ----------
// Sea level is z = 0. The sea lies to the left of the way out (west); inland the dry hills of October climb away to the right.
const table=(T,s)=>{let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[i],b=T[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],q))};
// [s, metres from the road to the water on the sea side, how steeply the land climbs on the other]
// (polish v2: from Ellery Cove along the bay's shore; at the bridge the land climbs steeply into Ascension Head; the Big Sur cliffs, the water close below and
// rock walls on the land side; then the gold hills from -1040 as before)
const SHORE=[[-3380,40,.28],[-2900,34,.30],[-2560,40,.36],[-2330,30,.9],[-2160,26,1.25],[-1900,22,1.4],[-1600,24,1.35],[-1300,26,1.2],[-1100,32,.5],[-1040,38,.30],[-900,30,.34],[-600,44,.28],[-300,52,.22],[-140,96,.12],[30,96,.12],[160,46,.26],[400,26,.40],[700,22,.52],[900,34,.44],[1100,24,.58],[1350,28,.46],[1600,30,.36],[1800,34,.28],[A.k,34,.2]];
const shoreAt=s=>table(SHORE,s);
// the light stands in the middle of the loop
const LIGHT=(()=>{let c=[0,0,0];for(let s=A.j;s<A.k;s++)c=add(c,at(s));c=mul(c,1/A.lp);return c})();
const LR0=hypot(LIGHT[0]-at(A.j+A.lp/2)[0],LIGHT[1]-at(A.j+A.lp/2)[1]);
// the road's points, every four metres, in cells of forty: [x, y, z, right x, right y, s]
const GS=new Map(),GC=40,ROADPTS=[];
for(let s=roadStart+4;s<=A.k;s+=4){const p=at(s),h=heading(s),k=floor(p[0]/GC)*4096+floor(p[1]/GC);GS.has(k)||GS.set(k,[]);const e=[p[0],p[1],p[2],cos(h),-sin(h),s];GS.get(k).push(e);if(s%40===0)ROADPTS.push(e)}
let gNear=0,gS=0,gE=0,zNear=0,gCo=null;
// the coast at a world point, c metres from the road to the water: [foot of the cliff, the cliff's width, the beach's width, the cliff's top, how sandy (0 rock shelf, 1 a cove of sand)]
// The cliffs are the bluffs of the coast north of the Gate: a terrace of grass, then a drop of layered sandstone and mudstone, then sand or a rock shelf
function coastAt(x,y,c,z0){const w1=vn(x*.011+3,y*.011+1.7)-.5,w2=vn(x*.047,y*.047+5.1)-.5,b=sm(.42,.8,vn(x*.018+11,y*.018-4));
 const w3=vn(x*.13+7,y*.13)-.5,C=max(10,c*.8+w1*18+w2*7+w3*4),bw=2.5+15*b,tz=max(1.1,z0-.9-.03*(C-7)),ce=clamp(1.3+(tz-1)*.3,1.3,7.5);return [C,ce,bw,tz,b]}
// nearest point of the road to (x, y): distance, s, signed distance to the right of it
function nearest(x,y,wide=false){let dn=1e9,best=null;
 if(!wide){const ci=floor(x/GC),cj=floor(y/GC);for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=GS.get(i*4096+j);if(L)for(const p of L){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}}}
 if(!best)for(const p of ROADPTS){const d=hypot(x-p[0],y-p[1]);if(d<dn){dn=d;best=p}}
 return [dn,best]}
// height of the land at a world point
function ground(x,y){
 let [dn,p]=nearest(x,y);if(dn>150)[dn,p]=nearest(x,y,true);
 const u=(x-p[0])*p[3]+(y-p[1])*p[4],s=p[5],z0=p[2],[sh,climb]=shoreAt(s);gNear=dn;gS=s;gE=u;zNear=z0;gCo=null;
 const n1=vn(x*.05,y*.05)-.5,n2=vn(x*.17+9,y*.17)-.5;
 // round the lighthouse: the point is a flat lawn inside the loop, with rocks and the sea all round outside it
 const dl=hypot(x-LIGHT[0],y-LIGHT[1]);
 if(dl<LR0-6)return z0-.25+n2*.15+.4*sm(LR0-6,0,dl);
 let h;
 if(u<0){const e=-u,c=dl<LR0+80?mix(26,sh,sm(LR0+20,LR0+80,dl)):sh,[C,ce,bw,tz,b]=coastAt(x,y,c,z0),f=C-ce;gCo=[C,ce,bw,e,tz,b];   // the sea side: a verge, the terrace, the cliff, the shore
  if(e<7)h=z0-.3;
  else if(e<f)h=mix(z0-.6,tz,sm(7,f,e))+n2*.9*sm(9,20,e)*sm(f,f-5,e);
  else if(e<C){const t=(e-f)/ce;h=mix(tz,.9,sm(0,1,t)*.75+t*.25)}
  else if(e<C+bw)h=mix(.9,-.45,(e-C)/bw);
  else h=mix(-.45,-7,sm(C+bw,C+bw+45,e));
  // a shelf of rock where there is no sand: reefs, ledges, rocks awash
  if(e>C-1)h+=(1-b)*max(0,vn(x*.21,y*.21)*.7+vn(x*.6,y*.6)*.3-.42)*4.2*sm(C+bw+16,C+bw+3,e)}
 else{const e=max(0,u-8.5);h=z0-.3+(climb>0?70*(1-exp(-e*climb/70)):0)+(n1*7+n2*2)*sm(12,40,u);
  const cg=sm(.75,1.2,climb)*sm(10.5,17,u);if(cg>0)h+=cg*((vn(x*.11+5,y*.11)-.5)*6+(vn(x*.37,y*.37+3)-.5)*2.2+max(0,vn(x*.06+1,y*.06)-.55)*9)}   // w3-coast: the Big Sur cut's face is crags and buttresses, not one smooth ramp
 if(dn>130){const far=u<0?-8:z0+70*(1-exp(-(dn-8)*.28/70))+(vn(x*.004,y*.004)-.5)*120*sm(150,400,dn);h=mix(h,far,sm(130,260,dn))}
 // the Solarium: deck and parking level with the road, the beach under the deck, then the water
 const so=SOLAREA(x,y);if(so)h=mix(h,so[0],so[1]);
 if(typeof headCut==='function')h=headCut(x,y,h,dn);   // Ascension Head and the bridge's approach in its cutting (bridge.js)
 return h}
// how wooded it is (here: not at all), haze, light
function woodOf(s){return [0,.95,1,0]}
const airOf=s=>{const f=sm(A.bs0-150,A.bs0+120,s)*(1-sm(A.bs1-220,A.bs1+40,s));return [.00042+.0004*f,1,.92-.05*f,1]};   // (polish: a little sea fog along the Big Sur cliffs)
//   // the coast in October: a thin marine haze that takes the far headlands (and the edge of the roadside detail) into the air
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
function boulder(x,y,z,r,id,c=[.80,.78,.72],k=8){const n=9,m=4,sq=.55+.4*hsh(id,3),P=(a,b)=>{const t=a/n*TAU+hsh(id,9),f=b/m*PI/2,g=r*(.80+.34*hsh(id+(a%n)*3,b+1))*(b===m?.6:1);return {p:[x+cos(t)*cos(f)*g*1.2,y+sin(t)*cos(f)*g*(.8+.3*hsh(id,5)),z+sin(f)*g*sq+(b===0?-r*.3:0)],N:[cos(t)*cos(f),sin(t)*cos(f),sin(f)*1.2]}};
 for(let b=0;b<m;b++)for(let a=0;a<n;a++){const A1=P(a,b+1),B=P(a+1,b+1),C=P(a+1,b),D=P(a,b);K.q4(A1.p,B.p,C.p,D.p,[a/n*r,b*.3*r],[(a+1)/n*r,b*.3*r],[(a+1)/n*r,(b+1)*.3*r],[a/n*r,(b+1)*.3*r],c,k,[unit(A1.N),unit(B.N),unit(C.N),unit(D.N)])}}
// a Monterey cypress: a bent trunk and flat layers of dark green, leaning away from the wind off the sea
// a Monterey cypress: a short trunk that forks into limbs, all leaning inland away from the wind off the sea, and the foliage in flat dark pads,
// shorn on the side to the sea. lean: the way it leans (a unit vector on the ground); cards from the conifer sprays of the flora picture
const CYP=[.50,.60,.44];
function cypress(x,y,z,h,lean=[1,0]){if(typeof TREES!=='undefined')return TREES.cypress(x,y,z,h,lean);   // fix-trees: the shared cypress (solid wind-shorn pads)
 const L=[lean[0],lean[1]],side=[-L[1],L[0]],B=[.30,.33,.36],c=mul(CYP,.8+.35*hsh(x,y)),pads=[];
 const tip=(f,u,v,zz)=>[x+L[0]*f+side[0]*u,y+L[1]*f+side[1]*u,z+zz];
 K.post([x,y,z-.6],tip(h*.12,0,0,h*.28),.16+h*.022,B,7,.13+h*.016,3);
 const nl=2+floor(hsh(x,y+1)*3);for(let i=0;i<nl;i++){const q=nl>1?i/(nl-1)-.5:0,o=tip(h*.12,0,0,h*.28),e=tip(h*(.30+.35*hsh(i,x)),q*h*.55,0,h*(.55+.30*hsh(y,i)));K.post(o,e,.10+h*.012,B,6,.05+h*.006,3);
  pads.push([e,h*(.30+.12*hsh(i,y))]);const e2=add(e,[L[0]*h*.18+side[0]*q*h*.2,L[1]*h*.18+side[1]*q*h*.2,h*.12]);K.post(e,e2,.05+h*.006,B,5,.03,3);pads.push([e2,h*.24])}
 pads.push([tip(h*.05,0,0,h*.62),h*.26]);
 for(const [o,R] of pads){const n=16;for(let j=0;j<n;j++){const a=j*TAU/n+rnd()*.35,dx=cos(a),dy=sin(a),wind=dx*L[0]+dy*L[1],len=R*(.55+.45*rnd())*(wind<-.3?.55:1);
   bough([o[0],o[1],o[2]+(rnd()-.4)*R*.25],a,len,.02+.14*rnd(),(rnd()<.5?1:-1)*(1.0+.5*rnd()),FL(floor(rnd()*4),0),mul(c,.75+.4*rnd()))}
  for(let j=0;j<5;j++){const a=rnd()*TAU;bough([o[0],o[1],o[2]+R*.2],a,R*(.5+.4*rnd()),.0,(rnd()-.5)*.8,FL(floor(rnd()*4),0),mul(c,.85+.3*rnd()))}}}
// a coast live oak: a dark rounded crown low over a short twisted trunk, in the hollows of the hills
function oak(x,y,z,h){if(typeof TREES!=='undefined')return TREES.liveOak(x,y,z,h*1.05);   // fix-trees: the shared coast live oak (limbs, a dark round crown)
 const c=mul([.30,.36,.22],.8+.3*hsh(x,y)),B=[.36,.32,.28];K.post([x,y,z-.4],[x+.3,y-.2,z+h*.35],.16+h*.03,B,6,.12+h*.02,3);
 for(let i=0;i<4;i++){const cz=z+h*(.45+.15*i),R=h*(.62-.12*i);for(let j=0;j<10;j++){const a=j*TAU/10+rnd()*.5;bough([x+(rnd()-.5)*h*.3,y+(rnd()-.5)*h*.3,cz],a,R*(.7+.4*rnd()),.10+.25*rnd(),(rnd()-.5)*1.4,FL(2,1),mul(c,.75+.35*rnd()))}}}
const GOLD=[[1.02,.86,.62],[.92,.80,.58],[.80,.78,.55],[1.10,.95,.70]];
// dry grass, bushes and rock on both sides of the road, thinning out with distance
function slopes(){
 K.group({far:420},()=>{for(let s=roadStart+20;s<A.k-4;s+=5){if(s%25===0)K.put();
  for(const e of [-1,1])for(let i=0;i<(e>0?7:4);i++){const x=e*(7.5+(e>0?60:30)*rnd()**1.5),p=at(s+rnd()*5,x);if(keepOff(p[0],p[1]))continue;const z=ground(p[0],p[1]);if(gNear<7.4||z<1.2||gNear<abs(x)*.75)continue;if(gCo&&gCo[3]>gCo[0]-gCo[1]-1.5)continue;const q=rnd();
   if(q<.55){const n=3+floor(rnd()*6),c=GOLD[floor(rnd()*4)];for(let j=0;j<n;j++){const u=p[0]+(rnd()-.5)*2.6,v=p[1]+(rnd()-.5)*2.6;tuft(u,v,ground(u,v),.45+rnd()*.7,mul(c,.8+.4*rnd()))}}
   else if(q<.84)shrub(p[0],p[1],z-.1,.5+rnd()**2*1.4,rnd()<.3?[.78,.72,.50]:[.40+.12*rnd(),.50,.32]);
   else if(q<.96)boulder(p[0],p[1],z-.25,.3+rnd()**2*1.1,floor(rnd()*9999),[.5,0,1,1],26);
   else if(e>0&&abs(x)>14){const h=heading(s);if(typeof TREES!=='undefined'){if(hsh(p[0]*.13,p[1]*.17)<.15)TREES.pine(p[0],p[1],z,12+rnd()*8);else{const n=2+floor(rnd()*3);for(let j=0;j<n;j++){const u=p[0]+(rnd()-.5)*9,v=p[1]+(rnd()-.5)*9;if(!keepOff(u,v))oak(u,v,ground(u,v),3.8+rnd()*3.2)}}}else if(rnd()<.6)oak(p[0],p[1],z,4+rnd()*3.5);else cypress(p[0],p[1],z,6+rnd()*6,[cos(h),-sin(h)])}}}});   // fix-trees: Monterey pines among the cypress
 groves();
 // rocks at the foot of the cliffs, fallen from them, in and out of the water; the shore's own material (26): wet and dark low down
 K.group({far:1100},()=>{for(let s=roadStart+20;s<A.k;s+=5){if(s%45===0)K.put();if(s>-150&&s<40)continue;const p0=at(s,-20);ground(p0[0],p0[1]);if(!gCo)continue;const [C,ce,bw,,,b]=gCo;
  for(let i=0;i<(b<.5?4:2);i++){const e=C-1+rnd()*(bw+(b<.5?22:10)),p=at(s+rnd()*5,-e),z=ground(p[0],p[1]);if(gNear<e*.8||z>3||z<-5)continue;const r=(.5+rnd()**2.2*3.2)*(e<C+2?1.2:1);boulder(p[0],p[1],min(z,.2)-r*.35,r,floor(rnd()*9999),[.5,0,1,1],26)}}});
}
// cypress where the coast has them: groves on the bluff at Cypress Point and round the lighthouse, windbreaks inland, a few by the Solarium; oaks in the hollows
function groves(){
 const R=(s)=>{const h=heading(s);return [cos(h),-sin(h)]};
 const put=(s,x,h)=>{const p=at(s,x);if(keepOff(p[0],p[1]))return;const z=ground(p[0],p[1]);if(gCo&&gCo[3]>gCo[0]-gCo[1]-2.5)return;if(z<.8)return;cypress(p[0],p[1],z,h,R(s))};
 K.group({far:1500},()=>{
  // Cypress Point: both sides of the road, thickest on the sea side
  for(let s=1110;s<1330;s+=5+rnd()*6){put(s,-(10+rnd()*24),7+rnd()*7);if(rnd()<.6)put(s+2,12+rnd()*30,8+rnd()*7);if(s%40<6)K.put()}K.put();
  // windbreaks: rows along the inland side
  for(const [a,b,x] of [[-860,-700,17],[-330,-240,22],[450,560,19],[1480,1620,18],[60,130,26]]){for(let s=a;s<b;s+=5+rnd()*6)if(rnd()<.85)put(s,x+(rnd()-.5)*6,6+rnd()*7);K.put()}
  // a few alone on the bluff top, bent right over
  for(const s of [-960,-610,-470,210,380,720,980,1430,1700,1790])put(s,-(11+rnd()*10),5+rnd()*4);K.put();
  // round the lighthouse and its houses
  // (the loop is longer than it is wide: a tree that would stand on or beside the road is moved in towards the light, 10.5 m clear of the road's middle)
  for(let i=0;i<9;i++){const a=2.2+i*.33+rnd()*.2;let r=LR0-14+rnd()*5,p=[LIGHT[0]+cos(a)*r,LIGHT[1]+sin(a)*r];while(r>12&&nearest(...p)[0]<10.5){r-=.5;p=[LIGHT[0]+cos(a)*r,LIGHT[1]+sin(a)*r]}const z=ground(...p);cypress(p[0],p[1],z,6+rnd()*5,unit([cos(a+1.6),sin(a+1.6)]))}K.put();
  // oaks in the folds of the hills inland
  for(let s=roadStart+60;s<A.j-60;s+=22){for(let i=0;i<2;i++){const x=40+rnd()*65,p=at(s+rnd()*20,x);if(keepOff(p[0],p[1]))continue;const z=ground(p[0],p[1]);if(gNear<x*.7)continue;
   if(vn(p[0]*.02,p[1]*.02)<.45)continue;const n=typeof TREES!=='undefined'?3+floor(rnd()*5):1+floor(rnd()*4);for(let j=0;j<n;j++){const u=p[0]+(rnd()-.5)*14,v=p[1]+(rnd()-.5)*14;oak(u,v,ground(u,v),4+rnd()*4)}}if(s%110<22)K.put()}});
 // the poles of the telephone and power line along the inland side, and their wires
 K.group({far:700},()=>{let last=null,np=0;for(let s=roadStart+30;s<A.j-30;s+=44){np++;const F=K.frame(s,8.6),b=F(0,0,0);b[2]=min(ground(b[0],b[1]),height(s)+.3);const top=add(b,[0,0,10.5]);
   if(keepOff(b[0],b[1])){last=null;continue}
   K.post(add(b,[0,0,-.8]),top,.15,[.30,.25,.20],6,.11,5);const arm=(u)=>{const p=F(u,0,0);p[2]=top[2]-.55;return p};
   K.q(add(arm(-1.25),[0,0,.09]),add(arm(1.25),[0,0,.09]),add(arm(1.25),[0,0,-.06]),add(arm(-1.25),[0,0,-.06]),[.34,.29,.23],5);
   const ends=[-1.1,0,1.1].map(u=>{const p=arm(u);K.post(p,add(p,[0,0,.22]),.04,[.55,.62,.58],6,.03,16);return add(p,[0,0,.22])});
   if(np%4===1)K.post(add(top,[0,0,-2.4]),add(top,[0,0,-1.3]),.28,[.38,.40,.42],8,.28,16);
   if(last)for(let i=0;i<3;i++){const A0=last[i],B0=ends[i],n=8;let pr=A0;for(let j=1;j<=n;j++){const t=j/n,p=lerp(A0,B0,t);p[2]-=.55*4*t*(1-t);const d=unit(sub(p,pr)),sd=mul(unit(cross(d,up)),.018);
     K.q(add(pr,sd),add(p,sd),sub(p,sd),sub(pr,sd),[.06,.06,.06],5);K.q(add(pr,[0,0,.018]),add(p,[0,0,.018]),sub(p,[0,0,.018]),sub(pr,[0,0,.018]),[.06,.06,.06],5);pr=p}}
   last=ends;if(np%6===0)K.put()}});
}
// places that keep the ground clear for themselves: [x, y, radius]
const CLEAR=[];const keepOff=(x,y)=>CLEAR.some(([a,b,r])=>hypot(x-a,y-b)<r)||!!SOLAREA(x,y);

// ----- the ground itself, the sea and the far hills -----
function terrain(){
 // in tiles of six metres; along the cliffs and the shore in tiles of two (FS a side), their edges kept on the large ones' where those are next to them
 const T=6,FS=3,tf=T/FS,tiles=new Map(),V=new Map(),VF=new Map(),R=112;
 for(let s=roadStart+6;s<=A.k;s+=4){const p=at(s);for(let i=floor((p[0]-R)/T);i<=(p[0]+R)/T;i++)for(let j=floor((p[1]-R)/T);j<=(p[1]+R)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<R)tiles.set(i*65536+j,[i,j])}
 // the ground's own colours (shader 26): r dry grass, g ice plant on the land or sand on the shore, b brightness, a the shore (below the cliff)
 const mk=(x,y)=>{let z=ground(x,y);const so=SOLAREA(x,y);if(gNear<13&&!so)z=min(z,zNear-.25*sm(13,6,gNear)-.05);else if(gNear>100)z-=3*sm(100,112,gNear);const v=[x,y,z];
  const dry=.5+.5*vn(x*.03,y*.03);let g=0,a=0;
  if(gCo){const [C,ce,bw,e,tz,b]=gCo,f=C-ce;a=sm(C-ce*.35,C+.4,e);g=a>.5?b*sm(C+bw+2,C+bw*.4,e)*.9+.1*b:sm(f-18,f-2.5,e)*(.2+.8*sm(.3,.62,vn(x*.04+2,y*.04)))+sm(6.5,8.5,e)*sm(13,9,e)*.5*sm(.5,.7,vn(x*.06,y*.06))}
  if(so){const [ss,uu]=SOLF.to(x,y);const bch=sm(-59,-64,uu)*so[1];a=mix(a,1,bch);g=mix(g,1,bch)}
  v.c=[dry,g,.92+.12*vn(x*.07,y*.07),a];return v};
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){v=mk(i*T+(hsh(i,j)-.5)*2.4,j*T+(hsh(j,i)-.5)*2.4);V.set(k,v)}return v};
 const N=(i,j)=>{const v=vtx(i,j);if(!v.N){const a=vtx(i-1,j),b=vtx(i+1,j),c=vtx(i,j-1),d=vtx(i,j+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 // which large tiles are cut finer: those on the cliff and the shore, and any steep one
 const FT=new Map(),fine=(i,j)=>{const k=i*65536+j;let f=FT.get(k);if(f===undefined){f=false;if(tiles.has(k)){const zs=[vtx(i,j),vtx(i+1,j),vtx(i+1,j+1),vtx(i,j+1)].map(v=>v[2]);ground((i+.5)*T,(j+.5)*T);
  if(max(...zs)>-3&&(gCo&&gCo[3]>gCo[0]-gCo[1]-12&&gCo[3]<gCo[0]+gCo[2]+18||max(...zs)-min(...zs)>2.6))f=true}FT.set(k,f)}return f};
 const lerpV=(A,B,q)=>{const v=lerp(A,B,q);v.c=lerp(A.c,B.c,q);v.N=unit(lerp(N(...A.ij),N(...B.ij),q));return v};
 const vf=(fi,fj)=>{const I=floor(fi/FS),J=floor(fj/FS),a=fi-I*FS,b=fj-J*FS;if(!a&&!b){const v=vtx(I,J);v.ij=[I,J];N(I,J);return v}
  const k=fi*100003+fj;let v=VF.get(k);if(v)return v;
  if(!a&&!(fine(I-1,J)&&fine(I,J))){const A=vf(fi,J*FS),B=vf(fi,J*FS+FS);v=lerpV(A,B,b/FS)}
  else if(!b&&!(fine(I,J-1)&&fine(I,J))){const A=vf(I*FS,fj),B=vf(I*FS+FS,fj);v=lerpV(A,B,a/FS)}
  else v=mk(fi*tf+(hsh(fi,fj+7)-.5)*.8,fj*tf+(hsh(fj,fi+3)-.5)*.8);
  VF.set(k,v);return v};
 const NF=(fi,fj)=>{const v=vf(fi,fj);if(!v.N){const a=vf(fi-1,fj),b=vf(fi+1,fj),c=vf(fi,fj-1),d=vf(fi,fj+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/10)*4096+floor(j/10);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 let nf=0;
 K.group({far:1400},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1),top=max(a[2],b[2],c[2],d[2]);if(top<-2.5)continue;
   if(fine(i,j)){nf++;for(let p=0;p<FS;p++)for(let q=0;q<FS;q++){const fi=i*FS+p,fj=j*FS+q,P=[vf(fi,fj),vf(fi+1,fj),vf(fi+1,fj+1),vf(fi,fj+1)];if(max(...P.map(v=>v[2]))<-2.5)continue;
     K.q4(...P,[0,0],[0,0],[0,0],[0,0],P.map(v=>v.c),26,[NF(fi,fj),NF(fi+1,fj),NF(fi+1,fj+1),NF(fi,fj+1)])}continue}
   const NN=[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)];K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[a.c,b.c,c.c,d.c],26,NN)}K.put()}});
 if(testing)console.log('fine tiles',nf);
 // inland, in larger pieces: the hills, grass and scrub, far into the haze
 const M=40,C=new Map(),cv=(i,j)=>{const k=i*4096+j;let v=C.get(k);if(!v){const x=i*M+(hsh(i,j+50)-.5)*14,y=j*M+(hsh(j,i+50)-.5)*14;const z=ground(x,y);v=[x,y,gNear<100?z-4*sm(70,100,gNear):z];v.c=[.55+.4*vn(x*.01,y*.01),1,1,1];if(typeof headH==='function'){const [hu,hv]=brUV(x,y),hh=headH(hu,hv);if(hh>25)v.c[0]=mix(v.c[0],.15+.55*vn(x*.03+2,y*.03),sm(25,70,hh))}/* (polish) coyote brush and cypress on Ascension Head */v.dn=gNear;v.sea=gE<0&&gNear<400;C.set(k,v)}return v};
 const cn=(i,j)=>{const v=cv(i,j);return v.N=v.N||unit(cross(sub(cv(i+1,j),cv(i-1,j)),sub(cv(i,j+1),cv(i,j-1))))};
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 const I0=floor((lo[0]-1200)/M),I1=Math.ceil((hi[0]+1600)/M),J0=floor((lo[1]-1400)/M),J1=Math.ceil((hi[1]+1400)/M);
 K.group({far:4200,flat:1},()=>{for(let a=I0;a<I1;a+=8)for(let b=J0;b<J1;b+=8){for(let i=a;i<a+8;i++)for(let j=b;j<b+8;j++){const p=[cv(i,j),cv(i+1,j),cv(i+1,j+1),cv(i,j+1)];if(max(...p.map(v=>v.dn))<92||max(...p.map(v=>v[2]))<-1.5||p.every(v=>v.sea))continue;K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>v.c),15,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)])}K.put()}});
 // the sea: one sheet, in squares of twenty metres along the coast and ever larger ones out to the horizon. co.r: how shallow
 K.group({far:3e4,flat:1},()=>{const edge=(a,b,far)=>{const o=[];for(let v=a;v<b;v+=20)o.push(v);o.push(b);let d=20;for(let v=b;v<b+far;){d*=1.32;v+=d;o.push(v)}let u=a;d=20;const L=[];while(u>a-far){d*=1.32;u-=d;L.unshift(u)}return L.concat(o)};
  const X=edge(lo[0]-500,hi[0]+300,26000),Y=edge(lo[1]-700,hi[1]+700,26000),inBox=(x,y)=>x>=lo[0]-500&&x<=hi[0]+300&&y>=lo[1]-700&&y<=hi[1]+700;
  const D=new Map(),dep=(i,j)=>{const k=i*4096+j;let v=D.get(k);if(v===undefined){const x=X[i],y=Y[j];if(inBox(x,y)){const g=ground(x,y);v=[clamp(1+g/5),gNear<200&&g>0?1:0]}else{const [d,p]=nearest(x,y,true);v=[0,d<3000&&(x-p[0])*p[3]+(y-p[1])*p[4]>0?1:0]}D.set(k,v)}return v};
  for(let i=0;i<X.length-1;i++){for(let j=0;j<Y.length-1;j++){const c=[dep(i,j+1),dep(i+1,j+1),dep(i+1,j),dep(i,j)];if(c.every(v=>v[0]>=1)||c.every(v=>v[1]))continue;
    K.q4([X[i],Y[j+1],0],[X[i+1],Y[j+1],0],[X[i+1],Y[j],0],[X[i],Y[j],0],[0,0],[0,0],[0,0],[0,0],c.map(v=>[min(v[0],1),1,1,1]),14,[0,0,1])}if(i%5===0)K.put()}});
}
// the surf all along the shore: the water's edge is found under every third metre of the road, and a strip forty metres wide laid out from it
// on which the air pass draws the waves breaking (shader 3 of airPr in day.js). Where the shore is rock the foam is wider and more broken
function surfLine(){
 const X=[-3,0,1.5,3.5,6,9,13,18,24,31,40],W=[];let along=0,last=null;
 for(let s=roadStart+10;s<=A.k+1;s+=3){const o=at(s),h=heading(s),L=[-cos(h),sin(h)],g=e=>ground(o[0]+L[0]*e,o[1]+L[1]*e);let prev=g(6),found=null;
  for(let e=7;e<240;e+=1){const z=g(e);if(z<0&&prev>=0){let a=e-1,b=e;for(let i=0;i<8;i++){const m=(a+b)/2;g(m)>=0?a=m:b=m}found=(a+b)/2;break}prev=z}
  if(found===null){W.push(null);last=null;continue}
  const x=o[0]+L[0]*found,y=o[1]+L[1]*found;g(found+4);const rk=gCo?1-gCo[5]:.4;if(last)along+=hypot(x-last[0],y-last[1]);last=[x,y];W.push([x,y,L[0],L[1],rk,along])}
 // the line itself smoothed a little, and the direction out to sea, smoothed more
 for(let pass=0;pass<2;pass++)for(let i=1;i<W.length-1;i++){const a=W[i-1],w=W[i],b=W[i+1];if(a&&w&&b&&hypot(a[0]-b[0],a[1]-b[1])<14){w[0]=(a[0]+2*w[0]+b[0])/4;w[1]=(a[1]+2*w[1]+b[1])/4}}
 // the direction out to sea, smoothed along the shore
 const D=W.map((w,i)=>{if(!w)return null;let a=[0,0];for(let j=-3;j<=3;j++){const u=W[i+j];if(u)a=add(a,[u[2],u[3]])}return unit(a)});
 K.group({far:3200,flat:1,blend:1},()=>{for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1];if(!a||!b||hypot(a[0]-b[0],a[1]-b[1])>14)continue;if(i%16===0)K.put();
  const P=(w,d,x)=>[w[0]+d[0]*x,w[1]+d[1]*x,.05];
  for(let r=0;r<X.length-1;r++){const x0=X[r],x1=X[r+1];K.q4(P(a,D[i],x0),P(b,D[i+1],x0),P(b,D[i+1],x1),P(a,D[i],x1),[x0,a[5]],[x0,b[5]],[x1,b[5]],[x1,a[5]],[[a[4]*2,1,1,1],[b[4]*2,1,1,1],[b[4]*2,1,1,1],[a[4]*2,1,1,1]],3,[0,0,1])}}});
}
// a stack of rock standing in the sea, the cliffs' own stone: rings of points, wider at the foot, a ragged top with a little grass; foam round it
function stack(x,y,r,h,id){const n=11,R=[],rings=7;for(let j=0;j<=rings;j++){const t=j/rings,z=-3+(h+3)*t,ring=[];for(let i=0;i<n;i++){const a=i/n*TAU+hsh(id,i)*.3,rr=r*(1.25-.45*t+(hsh(id+j*7,i)-.5)*.45)*(t>.9?.85:1);ring.push([x+cos(a)*rr,y+sin(a)*rr*.8,z+(hsh(i,id+j)-.5)*.6*t])}R.push(ring)}
 for(let j=0;j<rings;j++)for(let i=0;i<n;i++){const a=R[j][i],b=R[j][(i+1)%n],c=R[j+1][(i+1)%n],d=R[j+1][i];K.q4(d,c,b,a,[0,0],[0,0],[0,0],[0,0],[.5,0,1,1],26)}
 const top=R[rings],m=mul(top.reduce((s,p)=>add(s,p),[0,0,0]),1/n);m[2]+=r*.25;for(let i=0;i<n;i++)K.tri(top[i],top[(i+1)%n],m,[0,0],[0,0],[0,0],[.75,.25,1,.2],26,[0,0,1]);
 K.group({blend:1,flat:1,far:3200},()=>{const X=[0,2,5,9,14];for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,o=(t,x)=>[x0+cos(t)*(r*1.2+x),y0+sin(t)*(r*.96+x),.05],x0=x,y0=y;for(let k=0;k<X.length-1;k++)K.q4(o(a,X[k]),o(b,X[k]),o(b,X[k+1]),o(a,X[k+1]),[X[k],a*r],[X[k],b*r],[X[k+1],b*r],[X[k+1],a*r],[1.2,1,1,.55],3,[0,0,1])}})}
function stacks(){K.group({far:5000},()=>{for(const [s,e,r,h] of [[262,14,4.5,13],[300,30,2.6,8],[640,10,3.4,11],[1010,18,5,16],[1062,36,2.2,6],[1420,16,3.8,10],[1960,22,4.2,12],[2040,40,2.5,7],[-420,26,3.5,9],[-880,18,2.8,8],[-2050,55,5,18],[-1940,82,3.5,12],[-1720,48,6,22],[-1650,96,3,9],[-1480,62,4.5,15],[-1300,44,3.2,10],[-1180,70,5,17],[-2860,30,2.6,7]]){
  let w=8;while(w<300&&ground(...at(s,-w).slice(0,2))>-1.2)w+=2;const p=at(s,-w-e);stack(p[0],p[1],r,h,s);K.put()}})}
function far(){if(typeof FARWORLD==='object')return;   // w3-farworld: the shared far world draws the real land beyond (routes/shared/farworld.js)
 // across the water to the north: the coast going on, headland behind headland, each paler and bluer in the haze; the near ones keep a little of the hills' gold.
 // Each ridge ends in steep bluffs where the headlands drop to the sea, and the foot of each is lost in the marine layer (paler at the bottom)
 K.group({far:2.5e4,flat:1},()=>{const O=at(A.j);for(const [R0,h0,n,c] of [[3400,130,6,[.42,.44,.32]],[4700,190,5,[.44,.52,.48]],[6200,270,4,[.50,.60,.64]],[8000,380,3.2,[.56,.66,.76]],[9800,540,2.4,[.62,.72,.86]]]){
  const hd=t=>{const q=t*n*.9+R0*.001,f=q-floor(q);return sm(0,.08,f)*sm(1,.86,f)*.35+.65},z=t=>h0*(.25+.8*vn(t*n+R0,1)+.25*vn(t*n*4.1,R0)+.06*vn(t*n*17,R0+3))*hd(t)*sm(-.55,-.2,t)*sm(1.9,1.5,t)-2,P=(t,h)=>[O[0]+sin(t)*R0,O[1]+cos(t)*R0,h];
  for(let t=-.55;t<1.9;t+=.0125){const k=.94+.12*vn(t*60,R0),t2=t+.0125,ha=[.80,.84,.88];K.q4(P(t,z(t)),P(t2,z(t2)),P(t2,h0*.12),P(t,h0*.12),[0,0],[0,0],[0,0],[0,0],[mul(c,k),mul(c,k),mul(c,1.04),mul(c,1.04)],19,[0,0,1]);
   K.q4(P(t,h0*.12),P(t2,h0*.12),P(t2,-30),P(t,-30),[0,0],[0,0],[0,0],[0,0],[mul(c,1.04),mul(c,1.04),mix3(c,ha,.6),mix3(c,ha,.6)],19,[0,0,1])}K.put()}})}
const mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
// grass along the road: tufts close on both sides so the verge reads at speed (drawn only near)
function verge(){K.group({far:240},()=>{let n=0;for(let s=roadStart+6;s<A.k-2;s+=1.1){if(++n%20===0)K.put();
 for(const e of [-1,1]){const w=paved(s);for(let i=0;i<(e>0?4:3);i++){const d=w+1.05+rnd()**1.6*(e>0?10:6),p=at(s+rnd()*1.1,e*d);if(keepOff(p[0],p[1])||SOLAREA(p[0],p[1]))continue;const z=ground(p[0],p[1]);
  if(gCo&&gCo[3]>gCo[0]-gCo[1]-1.2)continue;if(z<1.0||abs(z-height(s))>2.5)continue;const c=mul(GOLD[floor(rnd()*4)],.50+.35*rnd()),m=2+floor(rnd()*3);
  // the verge strip drawn by edges() lies over the ground near the road: stand the grass on whichever is higher
  const r0=at(s,e*(w+1.2),-.07)[2],q11=at(s,e*11.5),r1=min(ground(q11[0],q11[1]),q11[2]+1.4)+.02,zs=d<w+1.2?r0:mix(r0,r1,clamp((d-w-1.2)/(11.5-w-1.2))),z2=max(z,zs);
  for(let j=0;j<m;j++){const u=p[0]+(rnd()-.5)*.7,v=p[1]+(rnd()-.5)*.7;tuft(u,v,z2,.22+rnd()*.42*(d>w+2?1.3:.8),mul(c,.85+.3*rnd()))}}}}})}
// October fog: wisps that lie against the cliffs and drift along them, thicker towards the lighthouse point
function fogs(){K.group({blend:1,flat:1,far:3000},()=>{let n=0;for(let s=roadStart+60;s<A.k;s+=34){const p0=at(s,-20);ground(p0[0],p0[1]);if(!gCo||rnd()<.3)continue;const [C,,bw,,tz]=gCo;
  const L=45+rnd()*70,e=C+bw*.4+rnd()*35,h=tz+5+rnd()*16,Q=(t,zz)=>{const p=at(t,-e);p[2]=zz;return p},a=.45+.45*rnd();
  // a bank lying on the water below the cliff, in two thin layers, and now and then a wisp standing against the cliff face
  for(const [zz,f] of [[2+rnd()*2,1],[5+rnd()*4,.7]]){const H=(t,x)=>{const p=at(t,-x);p[2]=zz;return p},x0=C+bw*.2,x1=x0+50+rnd()*70;K.q4(H(s-L/2,x0),H(s+L/2,x0),H(s+L/2,x1),H(s-L/2,x1),[0,0],[1,0],[1,1],[0,1],[.9,.9,.9,a*f*.8],4,[0,0,1])}
  if(rnd()<.35)K.q4(Q(s-L/2,h),Q(s+L/2,h),Q(s+L/2,-1),Q(s-L/2,-1),[0,1],[1,1],[1,0],[0,0],[.9,.9,.9,a*.6],4,[0,0,1]);
  if(++n%6===0)K.put()}})}

// ----- the road and its edges -----
// the lines go on round the loop: white at the edges (they draw the nose where the way in and the way out part), no yellow in the middle there (one way), see k==1 in day.js
const paved=s=>{const g=fold(s);return g>A.j-6&&g<A.k+6?5.4:5.9},lanes=s=>4.35;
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
const WALLS=[[A.bs0,A.bs1,-1],[420,600,-1],[1080,1300,-1],[-760,-560,-1]],OPEN=[[-150,42,-1],[A.j-40,A.k+40,1]];
function edges(){
 const walled=(s,e)=>WALLS.some(([a,b,x])=>s+4>a&&s<b&&x*e>0),open=(s,e)=>OPEN.some(([a,b,x])=>s+4>a&&s<b&&x*e>0)||s>A.j+30&&s<A.k-30&&e>0;
 for(let s=roadStart+4;s<A.k-2;s+=4){if(s%48===0)K.put();const b=s+4,inLoop=s>A.j-4&&s<A.k;
  for(const e of [-1,1]){if(inLoop&&((s<A.j+40||s>A.k-44)))continue;const w=paved(s),w2=paved(b),O=(t,d,z)=>{const p=at(t,e*d);p[2]=min(ground(p[0],p[1]),p[2]+1.4)+z;return p};
   const c=[.85,.12,.98,0],c0=[.04,0,.95,0];
   K.q4(at(s,e*(w-.05),-.015),at(b,e*(w2-.05),-.015),at(b,e*(w2+1.2),-.07),at(s,e*(w+1.2),-.07),[0,0],[0,0],[0,0],[0,0],[c0,c0,c,c],26,[0,0,1]);
   if(!SOLAREA(...at(s,e*9).slice(0,2))){const m=O(s,11.5,.02),n=O(b,11.5,.02);K.q4(at(s,e*(w+1.2),-.07),at(b,e*(w2+1.2),-.07),n,m,[0,0],[0,0],[0,0],[0,0],c,26,unit(add([0,0,1.4],mul(cross(sub(n,m),sub(m,at(s,e*(w+1.2)))),-.02*e))))}
   if(e<0&&!walled(s,e)&&!open(s,e))rail(s,b,e*6.25);
   const turn=heading(s+12)-heading(s);if(s%12===0&&e*turn<-.11&&s>200&&s<A.j-40&&!open(s,e)){const F=K.frame(s,e*6.65),z=.85;K.q(F(-.5,0,z+1),F(.5,0,z+1),F(.5,0,z),F(-.5,0,z),[1,1,1],6,tileUV(6,e>0?0:1));K.q(F(-.5,.03,z+1),F(.5,.03,z+1),F(.5,.03,z),F(-.5,.03,z),ASH,16);K.post(F(0,.07,-.5),F(0,.07,z+.95),.04,ASH,5)}
  }}
 K.put();for(const [a,b,x] of WALLS){parapet(a,b,x*6.3,.75);K.put()}
}
