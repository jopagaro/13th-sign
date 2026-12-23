// ---------- SAGITTARIUS: the land. The ground of the whole page (the vineyard's by its own roads), the bluffs and the shore, the sea, the surf, what grows by the road,
// the bridge over the creek, the gas station, and far off: the coast going on north beyond the bay's mouth, the ranges inland, a small town across the North Bay ----------
// The coast's ground is Cancer's (k 30 here); the vineyard's ground between the rows is Taurus's (k 25).
const CREEK={s:5846,w:34};
// ----- the ground itself, in tiles of six metres; on the bluffs and the shore in tiles of two; further off in tiles of forty -----
let FARBOX=[-1e9,1e9,-1e9,1e9];
function terrain(){
 const T=6,FS=3,tf=T/FS,tiles=new Map(),V=new Map(),VF=new Map();
 const around=(p,R)=>{for(let i=floor((p[0]-R)/T);i<=(p[0]+R)/T;i++)for(let j=floor((p[1]-R)/T);j<=(p[1]+R)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<R)tiles.set(i*65536+j,[i,j])};
 ROADPTS.forEach((p,i)=>{if(i%2===0)around(p,130)});for(const L of CG.values())L.forEach((p,i)=>{if(i%2===0)around(p,124)});for(const L of MG.values())L.forEach((p,i)=>{if(i%2===0&&(p[6]<6||p[5]>-1e4-700&&p[5]<-1e4||p[5]>-2e4-500&&p[5]<-2e4))around(p,p[6]>=6?70:124)});
 // a vertex: its height, and the ground's colours (k 30: r dry grass, g ice plant or sand, b brightness, a the shore); vy: how much it is vineyard (k 25)
 const mk=(x,y)=>{let z=ground(x,y);const dn=gNear;if(dn<12)z=min(z,zNear-.24*sm(12,6,dn)-.05);else if(dn>110)z-=2*sm(110,124,dn);const v=[x,y,z];
  const vy=vin(x,y)*sm(5.5,9,dn);v.vy=vy;const dry=.5+.5*vn(x*.03,y*.03);let g=0,a=0;
  if(gCo){const [C,ce,bw,e,tz,b]=gCo,f=C-ce;a=sm(C-ce*.35,C+.4,e);g=a>.5?b*sm(C+bw+2,C+bw*.4,e)*.9+.1*b:sm(f-18,f-2.5,e)*(.2+.8*sm(.3,.62,vn(x*.04+2,y*.04)))+sm(6.5,8.5,e)*sm(13,9,e)*.5*sm(.5,.7,vn(x*.06,y*.06))}
  if(z<.9&&!gCo){a=sm(.9,.2,z);g=a}
  v.c=[dry,g,.92+.12*vn(x*.07,y*.07),a];v.k=30;
  // the school's lawns and the avenue's verges: mown grass, green under the last of the sun
  const cf=campusFlat(x,y),av=gKind===15;if(!gCo&&(cf||av)){const lw=max(cf?cf[1]:0,av?sm(30,12,dn):0);if(lw>.3){v.k=10;v.c=[sqrt(.06+.2*vn(x*.05,y*.05)),sqrt(.5+.3*vn(x*.05+3,y*.05)),sqrt(.95),0]}}
  // the hill under the redwoods: needles, moss and shade
  else if(!gCo&&gKind===14&&z>40){const w=sm(40,70,z);if(w>.4){v.k=10;v.c=[sqrt(.30+.3*vn(x*.03,y*.03)),sqrt(.30+.25*vn(x*.07+5,y*.07)),sqrt(.78),0]}}
  return v};
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){v=mk(i*T+(hsh(i,j)-.5)*2.2,j*T+(hsh(j,i)-.5)*2.2);V.set(k,v)}return v};
 const N=(i,j)=>{const v=vtx(i,j);if(!v.N){const a=vtx(i-1,j),b=vtx(i+1,j),c=vtx(i,j-1),d=vtx(i,j+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 // which tiles are cut finer: on the bluffs and the shore, and any steep one
 const FT=new Map(),fine=(i,j)=>{const k=i*65536+j;let f=FT.get(k);if(f===undefined){f=false;if(tiles.has(k)){const zs=[vtx(i,j),vtx(i+1,j),vtx(i+1,j+1),vtx(i,j+1)].map(v=>v[2]);ground((i+.5)*T,(j+.5)*T);
  if(max(...zs)>-3&&(gCo&&gCo[3]>gCo[0]-gCo[1]-12&&gCo[3]<gCo[0]+gCo[2]+18||max(...zs)-min(...zs)>2.6))f=true}FT.set(k,f)}return f};
 const lerpV=(A,B,q)=>{const v=lerp(A,B,q);v.c=lerp(A.c,B.c,q);v.k=q<.5?A.k:B.k;v.vy=mix(A.vy,B.vy,q);v.N=unit(lerp(N(...A.ij),N(...B.ij),q));return v};
 const vf=(fi,fj)=>{const I=floor(fi/FS),J=floor(fj/FS),a=fi-I*FS,b=fj-J*FS;if(!a&&!b){const v=vtx(I,J);v.ij=[I,J];N(I,J);return v}
  const k=fi*100003+fj;let v=VF.get(k);if(v)return v;
  if(!a&&!(fine(I-1,J)&&fine(I,J))){const A_=vf(fi,J*FS),B=vf(fi,J*FS+FS);v=lerpV(A_,B,b/FS)}
  else if(!b&&!(fine(I,J-1)&&fine(I,J))){const A_=vf(I*FS,fj),B=vf(I*FS+FS,fj);v=lerpV(A_,B,a/FS)}
  else v=mk(fi*tf+(hsh(fi,fj+7)-.5)*.7,fj*tf+(hsh(fj,fi+3)-.5)*.7);
  VF.set(k,v);return v};
 const NF=(fi,fj)=>{const v=vf(fi,fj);if(!v.N){const a=vf(fi-1,fj),b=vf(fi+1,fj),c=vf(fi,fj-1),d=vf(fi,fj+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 const quad=(P,NN)=>{if(max(...P.map(v=>v.vy))>.02)K.q4(...P,[0,0],[0,0],[0,0],[0,0],P.map(v=>[sqrt(v.vy),0,sqrt(.95),0]),25,NN);else{const k=P.filter(v=>v.k===10).length>=2?10:30;K.q4(...P,[0,0],[0,0],[0,0],[0,0],P.map(v=>v.k===k?v.c:k===10?[.5,.75,.97,0]:[.6,0,.97,0]),k,NN)}};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/10)*4096+floor(j/10);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 let nf=0;
 K.group({far:1500},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1),top=max(a[2],b[2],c[2],d[2]);if(top<-2.5)continue;
   if(fine(i,j)){nf++;for(let p=0;p<FS;p++)for(let q=0;q<FS;q++){const fi=i*FS+p,fj=j*FS+q,P=[vf(fi,fj),vf(fi+1,fj),vf(fi+1,fj+1),vf(fi,fj+1)];if(max(...P.map(v=>v[2]))<-2.5)continue;
     quad(P,[NF(fi,fj),NF(fi+1,fj),NF(fi+1,fj+1),NF(fi,fj+1)])}continue}
   quad([a,b,c,d],[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)])}K.put()}});
 if(testing)console.log('fine tiles',nf,'tiles',tiles.size);
 // further off, in larger pieces: the hills, gold and dark with scrub in their folds; the vineyard goes on in its pattern
 const M=40,C=new Map(),cv=(i,j)=>{const k=i*4096+j;let v=C.get(k);if(!v){const x=i*M+(hsh(i,j+50)-.5)*14,y=j*M+(hsh(j,i+50)-.5)*14;let z=ground(x,y);const ef=sm(0,600,min(x-I0*M,I1*M-x,y-J0*M,J1*M-y));if(z>-6)z=mix(-8,z,ef);   // (polish) the land sinks into the sea towards the grid's edge: no wall at its end
  v=[x,y,gNear<110?z-3*sm(80,110,gNear):z];v.c=[.55+.4*vn(x*.01,y*.01),1,1,1];v.dn=gNear;v.vy=gNear<900?vin(x,y):0;C.set(k,v)}return v};
 const cn=(i,j)=>{const v=cv(i,j);return v.N=v.N||unit(cross(sub(cv(i+1,j),cv(i-1,j)),sub(cv(i,j+1),cv(i,j-1))))};
 const lo=[1e9,1e9],hi=[-1e9,-1e9];for(const p of ROADPTS.concat(MPTS)){lo[0]=min(lo[0],p[0]);lo[1]=min(lo[1],p[1]);hi[0]=max(hi[0],p[0]);hi[1]=max(hi[1],p[1])}
 const I0=floor((lo[0]-1400)/M),I1=Math.ceil((hi[0]+1800)/M),J0=floor((lo[1]-1400)/M),J1=Math.ceil((hi[1]+1600)/M);FARBOX=[I0*M+300,I1*M-300,J0*M+300,J1*M-300];
 K.group({far:6000,flat:1},()=>{for(let a=I0;a<I1;a+=8)for(let b=J0;b<J1;b+=8){for(let i=a;i<a+8;i++)for(let j=b;j<b+8;j++){const p=[cv(i,j),cv(i+1,j),cv(i+1,j+1),cv(i,j+1)];if(max(...p.map(v=>v.dn))<92||max(...p.map(v=>v[2]))<-1.5)continue;
   const NN=[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)];if(max(...p.map(v=>v.vy))>.3)K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>[sqrt(v.vy),0,sqrt(.9),0]),25,NN);else K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>v.c),15,NN)}K.put()}});
 // the sea: one sheet, in squares of twenty metres along the coast and ever larger ones out to the horizon. co.r: how shallow
 K.group({far:4e4,flat:1},()=>{const edge=(a,b,far)=>{const o=[];for(let v=a;v<b;v+=20)o.push(v);o.push(b);let d=20;for(let v=b;v<b+far;){d*=1.3;v+=d;o.push(v)}let u=a;d=20;const L=[];while(u>a-far){d*=1.3;u-=d;L.unshift(u)}return L.concat(o)};
  const box=[-3400,-200,-1300,9200],X=edge(box[0],box[1],30000),Y=edge(box[2],box[3],30000),inBox=(x,y)=>x>=box[0]&&x<=box[1]&&y>=box[2]&&y<=box[3];
  const D=new Map(),dep=(i,j)=>{const k=i*4096+j;let v=D.get(k);if(v===undefined){const x=X[i],y=Y[j];const g=inBox(x,y)?ground(x,y):base(x,y);v=[clamp(1+g/5),g>1.5&&x>FARBOX[0]&&x<FARBOX[1]&&y>FARBOX[2]&&y<FARBOX[3]?1:0];/* (polish) beyond the land that is drawn the sea is drawn too: a hole there showed the sky as a pale sheet */D.set(k,v)}return v};
  for(let i=0;i<X.length-1;i++){for(let j=0;j<Y.length-1;j++){const c=[dep(i,j+1),dep(i+1,j+1),dep(i+1,j),dep(i,j)];if(c.every(v=>v[1]))continue;
    K.q4([X[i],Y[j+1],0],[X[i+1],Y[j+1],0],[X[i+1],Y[j],0],[X[i],Y[j],0],[0,0],[0,0],[0,0],[0,0],c.map(v=>[min(v[0],1),1,1,1]),14,[0,0,1])}if(i%5===0)K.put()}});
}
// ----- the surf all along the shore: the water's edge found under every third metre of the road, a strip forty metres wide laid out from it (shader 3 of airPr) -----
function surfLine(){
 const X=[-3,0,1.5,3.5,6,9,13,18,24,31,40],W=[];let along=0,last=null;
 for(let s=SG.junc+40;s<=SG.climb+120;s+=3){const o=at(s),h=heading(s),L=[-cos(h),sin(h)],g=e=>ground(o[0]+L[0]*e,o[1]+L[1]*e);let prev=g(6),found=null;
  for(let e=7;e<300;e+=1){const z=g(e);if(z<0&&prev>=0){let a=e-1,b=e;for(let i=0;i<8;i++){const m=(a+b)/2;g(m)>=0?a=m:b=m}found=(a+b)/2;break}prev=z}
  if(found===null){W.push(null);last=null;continue}
  const x=o[0]+L[0]*found,y=o[1]+L[1]*found;g(found+4);const rk=gCo?1-gCo[5]:.4,bay=s>SG.bay+200?.45:1;if(last)along+=hypot(x-last[0],y-last[1]);last=[x,y];W.push([x,y,L[0],L[1],rk,along,bay])}
 const D=W.map((w,i)=>{if(!w)return null;let a=[0,0];for(let j=-3;j<=3;j++){const u=W[i+j];if(u)a=add(a,[u[2],u[3]])}return unit(a)});
 K.group({far:3600,flat:1,blend:1},()=>{for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1];if(!a||!b||hypot(a[0]-b[0],a[1]-b[1])>14)continue;if(i%16===0)K.put();
  const P=(w,d,x)=>[w[0]+d[0]*x,w[1]+d[1]*x,.05];
  for(let r=0;r<X.length-1;r++){const x0=X[r],x1=X[r+1];K.q4(P(a,D[i],x0),P(b,D[i+1],x0),P(b,D[i+1],x1),P(a,D[i],x1),[x0,a[5]],[x0,b[5]],[x1,b[5]],[x1,a[5]],[[a[4]*2,1,1,a[6]],[b[4]*2,1,1,b[6]],[b[4]*2,1,1,b[6]],[a[4]*2,1,1,a[6]]],3,[0,0,1])}}});
}
// a stack of rock standing in the sea: rings of points, wider at the foot, a ragged top with a little grass; foam round it
function stack(x,y,r,h,id){const n=11,R=[],rings=7;for(let j=0;j<=rings;j++){const t=j/rings,z=-3+(h+3)*t,ring=[];for(let i=0;i<n;i++){const a=i/n*TAU+hsh(id,i)*.3,rr=r*(1.25-.45*t+(hsh(id+j*7,i)-.5)*.45)*(t>.9?.85:1);ring.push([x+cos(a)*rr,y+sin(a)*rr*.8,z+(hsh(i,id+j)-.5)*.6*t])}R.push(ring)}
 for(let j=0;j<rings;j++)for(let i=0;i<n;i++){const a=R[j][i],b=R[j][(i+1)%n],c=R[j+1][(i+1)%n],d=R[j+1][i];K.q4(d,c,b,a,[0,0],[0,0],[0,0],[0,0],[.5,0,1,1],30)}
 const top=R[rings],m=mul(top.reduce((s,p)=>add(s,p),[0,0,0]),1/n);m[2]+=r*.25;for(let i=0;i<n;i++)K.tri(top[i],top[(i+1)%n],m,[0,0],[0,0],[0,0],[.75,.25,1,.2],30,[0,0,1]);
 K.group({blend:1,flat:1,far:3600},()=>{const X=[0,2,5,9,14];for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,o=(t,q)=>[x+cos(t)*(r*1.2+q),y+sin(t)*(r*.96+q),.05];for(let k=0;k<X.length-1;k++)K.q4(o(a,X[k]),o(b,X[k]),o(b,X[k+1]),o(a,X[k+1]),[X[k],a*r],[X[k],b*r],[X[k+1],b*r],[X[k+1],a*r],[1.6,1,1,1],3,[0,0,1])}})}
function stacks(){K.group({far:6000},()=>{for(const [s,e,r,h] of [[2560,30,5.5,16],[2620,64,3,9],[3060,18,4,12],[3520,44,6,19],[3560,80,3,8],[4120,26,4.6,14],[4720,40,3.6,10],[5080,22,5,15],[6560,50,7,22],[6620,92,3,9],[7120,30,4,13]]){
  let w=8;while(w<400&&ground(...at(s,-w).slice(0,2))>-1.2)w+=2;const p=at(s,-w-e);stack(p[0],p[1],r,h,s);K.put()}})}

// ----- what grows by the road -----
// a Monterey cypress: a bent trunk and flat layers of dark green, leaning away from the wind off the sea
function windCypress(x,y,z,h){if(typeof TREES!=='undefined')return TREES.cypress(x,y,z,h*1.1,[.98,-.2]);   // fix-trees: shared cypress
 const lean=[.25*h,-.05*h],t=[x+lean[0]*.6,y+lean[1]*.6,z+h*.62];K.post([x,y,z-.5],t,.18+h*.02,[.62,.52,.44],7,.1+h*.012,3);
 const c=mul([.55,.66,.48],.75+.3*hsh(x,y));for(let i=0;i<5;i++){const q=i/4,cz=z+h*(.48+.48*q),cx=x+lean[0]*(.4+.7*q),cy=y+lean[1]*(.4+.7*q),R=h*(.46-.16*q);
  for(let j=0;j<13;j++){const a=j*TAU/13+rnd()*.4;bough([cx,cy,cz],a,R*(.7+.5*rnd()),.05+.1*rnd(),(rnd()-.5)*.6,FL(2,1),mul(c,.8+.3*rnd()))}}}
const DRY=[[1.02,.86,.62],[.92,.80,.58],[.80,.78,.55],[1.10,.95,.70]];
// grass, coyote brush, rock and trees on both sides of my road, thinning out with distance: oaks in the canyon, cypress windbreaks on the coast
function slopes(){
 const canyon=s=>s<SG.junc;
 K.group({far:460},()=>{for(let s=SG.br+30;s<SG.end-10;s+=5){if(s%25===0)K.put();
  const k=kindAt(s);if(k===5)continue;for(const e of [-1,1])for(let i=0;i<(k>=3&&e<0?3:6);i++){const x=e*(pavedAt(s)+2.4+(e>0?62:34)*rnd()**1.5),p=at(s+rnd()*5,x);if(keepOff(p[0],p[1])||vin(p[0],p[1])>.2||campusFlat(p[0],p[1]))continue;const z=ground(p[0],p[1]);
   if(gNear<pavedAt(s)+2||z<1.2||gNear<abs(x)*.7)continue;const q=rnd();
   if(q<.58){const n=3+floor(rnd()*6),c=DRY[floor(rnd()*4)];for(let j=0;j<n;j++){const u=p[0]+(rnd()-.5)*2.6,v=p[1]+(rnd()-.5)*2.6;tuft(u,v,ground(u,v),.45+rnd()*.7,mul(c,.8+.4*rnd()))}}
   else if(q<.85)shrub(p[0],p[1],z-.1,.5+rnd()**2*1.4,rnd()<.3?[.90,.80,.55]:[.50+.2*rnd(),.62,.42]);
   else if(q<.95)boulder(p[0],p[1],z-.25,.3+rnd()**2*1.1,floor(rnd()*9999),[.78,.74,.66]);
   else if(abs(x)>13&&(canyon(s)||e>0)){if(canyon(s))oak(p[0],p[1],z,4.5+rnd()*5);else windCypress(p[0],p[1],z,6+rnd()*6)}}}});
 // windbreaks of cypress on the hill side of the highway, in rows the ranchers planted
 K.group({far:1800},()=>{for(const [a,b,d] of [[2900,3100,46],[4450,4650,70],[6900,7080,55],[7850,8050,38]])for(let s=a;s<b;s+=9){const p=at(s,d+(rnd()-.5)*4);const z=ground(p[0],p[1]);if(gNear<12)continue;windCypress(p[0],p[1],z,9+rnd()*5);if(s%45===0)K.put()}});
 // rocks at the foot of the bluffs, fallen from them, in and out of the water
 K.group({far:1200},()=>{for(let s=SG.junc+40;s<SG.end;s+=5){if(s%45===0)K.put();const p0=at(s,-20);ground(p0[0],p0[1]);if(!gCo)continue;const [C,ce,bw,,,b]=gCo;
  for(let i=0;i<(b<.5?4:2);i++){const e=C-1+rnd()*(bw+(b<.5?22:10)),p=at(s+rnd()*5,-e),z=ground(p[0],p[1]);if(gNear<e*.8||z>3||z<-5)continue;const r=(.5+rnd()**2.2*3.2)*(e<C+2?1.2:1);boulder(p[0],p[1],min(z,.2)-r*.35,r,floor(rnd()*9999),[.5,0,1,1],30)}}});
 // the canyon's hills: oaks in the folds, built near, cards further off
 const spots=[];for(let i=0;i<5200;i++){const s=SG.lane+rnd()*(SG.junc-SG.lane),e=(rnd()<.5?-1:1)*(18+rnd()**1.3*520),p=at(s,e);if(keepOff(p[0],p[1]))continue;const z=ground(p[0],p[1]);if(gNear<15||z<20)continue;
  const n=HILL(p[0],p[1]-15)-HILL(p[0],p[1]+15);if(rnd()>clamp(sm(.40,.80,vn(p[0]*.006+4,p[1]*.006+9))+n*.15))continue;spots.push([p[0],p[1],z,gNear,4.5+rnd()*5.5])}
 let built=0;K.group({far:1600},()=>{for(const t of spots)if(t[3]<110&&built<60){built++;t.b=1;oak(t[0],t[1],t[2],t[4]);if(built%6===0)K.put()}});
 K.group({far:4000},()=>{let n=0;for(const [x,y,z,dn,r] of spots)if(!spots.b){standIn(x,y,z,r*(1.8+.6*hsh(y,x)),r*(1.15+.5*hsh(x,y)),0,.8+.35*hsh(x,y));if(++n%80===0)K.put()}});
}
// ----- the bridge over the creek on the beach: concrete, two spans; the creek going out under it across the sand to the sea -----
function creek(){K.group({far:1500},()=>{const s0=CREEK.s-CREEK.w,s1=CREEK.s+CREEK.w;
 for(const e of [-1,1]){const x=e*(pavedAt(CREEK.s)+.2);for(let s=s0;s<s1;s+=2){const F=K.frame(s,x),G_=K.frame(s+2,x);K.q(F(0,0,1.0),G_(0,0,1.0),G_(0,0,-1.4),F(0,0,-1.4),CONC,8,[s/2,0,(s+2)/2,1.2]);K.q(G_(e*.35,0,1.0),F(e*.35,0,1.0),F(e*.35,0,-1.4),G_(e*.35,0,-1.4),CONC,8,[s/2,0,(s+2)/2,1.2]);K.q(F(0,0,1.0),G_(0,0,1.0),G_(e*.35,0,1.0),F(e*.35,0,1.0),mul(CONC,1.05),8)}
  for(const s of [s0,s1])K.box(K.frame(s,x),-.25,-.6,-.6,.25,.6,1.15,CONC,8,1)}
 // the deck's edge and the piers down to the creek bed
 for(const s of [s0+2,CREEK.s,s1-2])for(const e of [-1,1]){const p=at(s,e*(pavedAt(s)-1.5));K.post([p[0],p[1],-.5],[p[0],p[1],p[2]-.6],.55,CONC,8,.5,8)}
 for(let s=s0;s<s1;s+=2)for(const e of [-1,1]){const w=pavedAt(s)+.55;K.q(at(s,e*w,-.0),at(s+2,e*w,-.0),at(s+2,e*w,-1.2),at(s,e*w,-1.2),mul(CONC,.8),8)}
 // the water, from the hill side down under the bridge and out over the sand
 const c=at(CREEK.s),h=heading(CREEK.s),L=[-cos(h),sin(h)],F=[sin(h),cos(h)];
 for(let e=-220;e<160;e+=4){const w=e<-40?5+2*vn(e*.03,1):7+6*sm(0,140,e),o=(q,d)=>{const x=c[0]+L[0]*q+F[0]*d,y=c[1]+L[1]*q+F[1]*d;return [x,y,max(.15,min(ground(x,y)-.12,.15+(-e-30)*.012))]};
  K.q4(o(e,-w),o(e+4,-w),o(e+4,w),o(e,w),[-w,e],[-w,e+4],[w,e+4],[w,e],[.2,1,1,1],17,[0,0,1])}})}
// ----- the gas station on the hill side, at a lay-by: a canopy on four posts, two pumps, a little shop, the price board on a pole -----
const GAS={s:6650,x:22};
function station(){K.group({far:1400},()=>{const {box,post,q}=K,F=K.frame(GAS.s,GAS.x),z=height(GAS.s)-.02;
 const lot=(u0,v0,u1,v1)=>{const A_=F(u0,v0),B=F(u1,v0),C=F(u1,v1),D=F(u0,v1);for(const p of [A_,B,C,D])p[2]=z;K.q4(A_,B,C,D,[u0,v0],[u1,v0],[u1,v1],[u0,v1],[.06,0,0,1],1,[0,0,1])};
 lot(-16,-30,14,30);
 const Fz=(u,v,h)=>{const p=F(u,v);p[2]=z+h;return p};
 // canopy: white fascia with a red stripe, lit underneath
 for(const [u,v] of [[-5,-8],[5,-8],[-5,8],[5,8]])post(Fz(u,v,0),Fz(u,v,4.6),.18,[.92,.92,.90],8);
 const can=K.frameAt([0,0,0],0);const P4=(u,v,h)=>Fz(u,v,h);
 q(P4(-7,-11,5.2),P4(7,-11,5.2),P4(7,11,5.2),P4(-7,11,5.2),[.94,.94,.92],5);q(P4(-7,11,4.6),P4(7,11,4.6),P4(7,-11,4.6),P4(-7,-11,4.6),[1.35,1.25,1.05],19);
 for(const [a,b] of [[[-7,-11],[7,-11]],[[7,-11],[7,11]],[[7,11],[-7,11]],[[-7,11],[-7,-11]]]){q(P4(a[0],a[1],5.2),P4(b[0],b[1],5.2),P4(b[0],b[1],4.6),P4(a[0],a[1],4.6),[.95,.95,.93],5);q(P4(a[0]*1.001,a[1]*1.001,4.95),P4(b[0]*1.001,b[1]*1.001,4.95),P4(b[0]*1.001,b[1]*1.001,4.75),P4(a[0]*1.001,a[1]*1.001,4.75),[.75,.08,.06],5)}
 for(const v of [-4,4]){box(K.frameAt(Fz(0,v,0),heading(GAS.s)),-.9,-.25,0,.9,.25,.25,CONC,8);for(const u of [-.45,.45])box(K.frameAt(Fz(u,v,.25),heading(GAS.s)),-.3,-.22,0,.3,.22,1.6,[.85,.84,.82],16)}
 // the shop: stucco, a big window lit inside, a flat roof
 const S_=K.frameAt(Fz(-12,0,0),heading(GAS.s));box(S_,-3.5,-6,0,3.5,6,3.4,[.92,.86,.74],5);q(S_(3.51,-4.5,2.6),S_(3.51,3,2.6),S_(3.51,3,.7),S_(3.51,-4.5,.7),[1.5,1.2,.8],19);box(S_,3.5,4,0,3.56,5.2,2.3,[.35,.24,.16],5);
 // the price board high on its pole by the road
 const B=K.frameAt(Fz(9,-20,0),heading(GAS.s));post(B(0,0,0),B(0,0,8.5),.16,[.55,.56,.58],6);q(B(-1.6,-.1,10.4),B(1.6,-.1,10.4),B(1.6,-.1,7.6),B(-1.6,-.1,7.6),[1,1,1],6,[.002,7*.0625+.002,.25,8*.0625-.002]);q(B(1.6,.1,10.4),B(-1.6,.1,10.4),B(-1.6,.1,7.6),B(1.6,.1,7.6),[1,1,1],6,[.002,7*.0625+.002,.25,8*.0625-.002])})}
// ----- far off: the coast going on north past the bay's mouth, headland behind headland; the ranges inland; across the North Bay a small town in the last sun (the city and Ascension Bridge are south, behind the player: WORLD-ATLAS) -----
// All lit by the low sun (k 31 in day.js), not self-lit: each range is a face from its foot up to a crest set back from it, with spurs and gullies down it, so the
// west-facing spurs catch the sun and the gullies stay dark; the crest's edge lights where it faces the sun. Aerial perspective: each layer back is paler and bluer,
// and its haze is reckoned over a shorter distance (co.a) so that five layers one behind the other still part instead of all going to the haze's colour.
// P(t): the foot's line (t 0 to 1), B: the way back into the land (a unit vector), H(t): the crest's height, deep: metres from the foot to the crest
// HZK (polish): the day haze is thicker now (day.js airHere); the far layers take a shorter share of their distance so they keep their shape and shading
const HZK=.5;
function farRange(P,B,n,H,deep,col,hz,id,z0=-30,dp=()=>1){
 const U=[0,.035,.16,.40,.70,1],sp=t=>(vn(t*n/7+id,id*1.3)-.5)+.5*(vn(t*n/2.6+id*3,id)-.5),G=[];
 for(let i=0;i<=n;i++){const t=i/n,f=P(t),b=B(t),h=H(t),s=sp(t),row=[],dd=deep*dp(t);
  for(const u of U){const bulge=sin(PI*min(1,u*1.25)),d=u*dd+s*dd*.32*bulge,zz=u===0?z0:h*(.30+.70*(1-(1-(u-.035)/.965)**1.6))+s*h*.16*bulge;row.push([f[0]+b[0]*d,f[1]+b[1]*d,zz])}G.push(row)}
 const nrm=(i,j)=>{const a=G[max(0,i-1)][j],b=G[min(n,i+1)][j],c=G[i][max(0,j-1)],d=G[i][min(U.length-1,j+1)];let N=unit(cross(sub(b,a),sub(d,c)));if(N[2]<0)N=mul(N,-1);return N};
 const NN=G.map((r,i)=>r.map((_,j)=>nrm(i,j)));
 for(let i=0;i<n;i++)for(let j=0;j<U.length-1;j++){const k=.90+.2*vn(i*.7+id,j*1.3),dk=j<2?.82:1,cA=[...mul(col,k*dk),hz*HZK],cB=[...mul(col,k*(j+1<2?.82:1)),hz*HZK];
  K.q4(G[i][j+1],G[i+1][j+1],G[i+1][j],G[i][j],[0,U[j+1]],[0,U[j+1]],[0,U[j]],[0,U[j]],[cB,cB,cA,cA],31,[NN[i][j+1],NN[i+1][j+1],NN[i+1][j],NN[i][j]])}}
// a headland running out to sea from o (inland end) along dir for len metres, its back to the north-east; it climbs from the sea in bluffs and is highest inland
function headland(o,dir,len,h0,col,hz,id,n=90){const A=[sin(dir),cos(dir)],B=[cos(dir),-sin(dir)],ph=id*.013;
 const H=t=>{const q=t*6+ph,f=q-floor(q);return h0*(.30+.62*sm(1,.45,t)*(.55+.45*sm(0,.3,t))+.16*vn(t*9+id,id)+.07*vn(t*31,id+2)+.04*vn(t*90,id+5))*(.82+.18*sm(0,.12,f)*sm(1,.8,f))*(.12+.88*sm(1,.94,t))*(.10+.90*sm(0,.07,t))+2};   // (polish) its inland end slopes down too: a cut there showed across the bay as a pale curled cap
 // at its seaward end the land narrows and drops in a last bluff to the water, so its end is a point and not a cut
 farRange(t=>[o[0]+A[0]*len*t,o[1]+A[1]*len*t],()=>B,n,H,h0*2.6,col,hz,id,-30,t=>.18+.82*sm(1,.9,t))}
// a tower in the city across the bay (after The Regents' tower()): a box whose west face takes the sun, bands of glass and stone up it, now and then a crown on top
function cityTower(x,y,w,dpt,h,c,id){const {q}=K,glass=hsh(id,7)<.45,band=3.4*(2+floor(hsh(id,6)*2)),hz=.30,base=c,dark=lerp(c,[.26,.30,.40],glass?.55:.3);
 const F=(u,v,z)=>[x+u,y+v,z];
 const face=(A,B,N,lit)=>{for(let z=-5;z<h-.01;z+=band){const zm=min(h,z+band*.6),z1=min(h,z+band);const g=[...mul(dark,lit?(glass?1.35:1):1),hz],s=[...base,hz];
  q([A[0],A[1],zm],[B[0],B[1],zm],[B[0],B[1],z],[A[0],A[1],z],g,31,[0,0,0,0],N);if(z1>zm)q([A[0],A[1],z1],[B[0],B[1],z1],[B[0],B[1],zm],[A[0],A[1],zm],s,31,[0,0,0,0],N)}};
 face([x,y],[x+w,y],[0,-1,0],0);face([x,y+dpt],[x,y],[-1,0,0],1);q([x,y+dpt,h],[x+w,y+dpt,h],[x+w,y,h],[x,y,h],[...mul(base,.9),hz],31,[0,0,0,0],[0,0,1]);
 if(h>70&&hsh(id,8)<.45){const w2=w*(.4+.2*hsh(id,9)),h2=h*(.08+.1*hsh(id,10)),o=[x+(w-w2)/2,y+(dpt-w2)/2];q([o[0],o[1],h+h2],[o[0]+w2,o[1],h+h2],[o[0]+w2,o[1],h],[o[0],o[1],h],[...base,hz],31,[0,0,0,0],[0,-1,0]);q([o[0],o[1]+w2,h+h2],[o[0],o[1],h+h2],[o[0],o[1],h],[o[0],o[1]+w2,h],[...mul(base,1.1),hz],31,[0,0,0,0],[-1,0,0])}
 // windows already lit inside, a few, on the shaded south face
 if(hsh(id,12)<.55)for(let k=0;k<4+h/12;k++){const u=x+2+hsh(id,k*3)*(w-4),z=3+hsh(k,id)*(h-6);q([u,y-.6,z+1.1],[u+1.5,y-.6,z+1.1],[u+1.5,y-.6,z],[u,y-.6,z],[1.9,1.3,.62,hz],31,[-1,0,-1,0],[0,-1,0])}}
function horizon(){if(typeof FARWORLD==='object')return;   // w3-farworld: the shared far world draws the real land beyond (routes/shared/farworld.js)
 K.group({far:4e4,flat:1},()=>{
  // the coast going on north beyond the bay's mouth, headland behind headland, gold and dark scrub near, paler and bluer behind (five layers, as Cancer has them)
  const L=[[-3200,10400,-1.25,3200,240,[.60,.47,.36],.62],[-2600,12600,-1.35,5200,330,[.56,.48,.44],.46],[-1400,15600,-1.45,7600,460,[.54,.50,.52],.36],[400,19000,-1.4,9800,620,[.56,.54,.60],.30],[2600,23500,-1.42,11800,760,[.58,.58,.68],.26]];
  for(const [x,y,dir,len,h,c,hz] of L){headland([x,y],dir,len,h,c,hz,x+7);K.put()}
  // the near headland at the bay's mouth on this side, beyond the turn: the land the highway rounds
  headland([-2400,8200],-1.0,1400,120,[.50,.38,.25],.70,7,60);K.put();
  // across the bay: the far shore, low and long, a town on it; behind it the hills
  const shore=(y0,x0,x1,h,c,hz,id,deep)=>farRange(t=>{const x=mix(x0,x1,t);return [x,y0+120*vn(x*.001,id)]},()=>[0,1],round((x1-x0)/70),t=>{const x=mix(x0,x1,t);return (h*(.4+.6*vn(x*.002,id))+12*vn(x*.02,id)+.08*h*vn(x*.011,id+4))*(.04+.96*sm(0,.16,t))},deep,c,hz,id,-30,t=>.3+.7*sm(0,.12,t));   // (polish) its west end runs down into the water: it was a cut end, a pale curled cap seen from the road
  shore(12600,-1200,9000,70,[.54,.46,.40],.40,3,260);K.put();shore(15800,-2000,14000,420,[.54,.50,.56],.30,5,1100);K.put();
  // a North Bay town: houses and a few two- and three-storey blocks along the shore, a church; the west faces in the sun, a few windows already lit.
  // (The same random draws as the city it replaces, so nothing else on the page moves.)
  for(let i=0;i<220;i++){const x=1600+rnd()*6400,y=12500+rnd()*500,r=rnd(),hO=10+r**2.2*(30+170*sm(4800,1200,abs(x-4600))),c=sm(1400,300,abs(x-4600)),h=5+r**2.2*(6+16*c),w=8+rnd()*14,col=mul([.66,.60,.56],.8+.35*rnd());cityTower(x,y,w,w*(.6+.5*hsh(i,3)),h,col,i);if(rnd()<.6)for(let k=0;k<6+hO/8;k++){rnd();rnd()}if(i%40===39)K.put()}
  K.put();
  // (the long red bridge that stood here was a second Ascension Bridge in the wrong place: gone)
  if(0){const A_=[600,7660],B=[2700,12560],T1=lerp(A_,B,.3),T2=lerp(A_,B,.7),H=150,c=[.74,.36,.26,.62],at_=(t,z)=>[mix(A_[0],B[0],t),mix(A_[1],B[1],t),z],dir=unit([B[0]-A_[0],B[1]-A_[1]]),sd=[dir[1],-dir[0]];
   for(let t=0;t<1;t+=.01){const a=at_(t,32),b=at_(t+.01,32);for(const e of [-1,1]){const o=[sd[0]*e*14,sd[1]*e*14,0];K.q(add(a,o),add(b,o),add(b,add(o,[0,0,-6])),add(a,add(o,[0,0,-6])),c,31,[0,1,0,1],[sd[0]*e,sd[1]*e,0])}
    K.q(add(at_(t,32),[sd[0]*14,sd[1]*14,0]),add(at_(t+.01,32),[sd[0]*14,sd[1]*14,0]),add(at_(t+.01,32),[-sd[0]*14,-sd[1]*14,0]),add(at_(t,32),[-sd[0]*14,-sd[1]*14,0]),[.5,.48,.46,.62],31,[0,0,0,0],[0,0,1])}
   for(const T of [T1,T2]){for(const e of [-14,14]){const p=[T[0]+sd[0]*e,T[1]+sd[1]*e];K.post([p[0],p[1],-10],[p[0],p[1],H],4.5,c,6,3.2,31)}for(const z of [H*.55,H*.8,H-4]){const p=[T[0]-sd[0]*14,T[1]-sd[1]*14],q2=[T[0]+sd[0]*14,T[1]+sd[1]*14];K.post([p[0],p[1],z],[q2[0],q2[1],z],2.2,c,4,2.2,31)}}
   for(const e of [-13,13]){const cab=(t0,t1,z0,z1,sag)=>{let pr=at_(t0,z0);pr=[pr[0]+sd[0]*e,pr[1]+sd[1]*e,pr[2]];for(let i=1;i<=24;i++){const q=i/24,p0=at_(mix(t0,t1,q),mix(z0,z1,q)-sag*4*q*(1-q)),p=[p0[0]+sd[0]*e,p0[1]+sd[1]*e,p0[2]];K.post(pr,p,.9,c,3,.9,31);if(i%2===0&&p[2]>40)K.post(p,[p[0],p[1],33],.25,c,3,.25,31);pr=p}};
    cab(0,.3,32,H,60);cab(.3,.7,H,H,105);cab(.7,1,H,32,60)}}
  K.put();
  // the ranges inland, east and south-east, gold near and blue far: each a lit face too
  const O=[-1400,3600];for(const [R0,h0,n,c,hz] of [[5200,380,4,[.62,.48,.36],.55],[8200,640,3,[.56,.50,.52],.40],[12500,1100,2,[.56,.56,.66],.30]]){const a0=R0<6000?1.05:.75,a1=3.4;
   farRange(t=>{const a=mix(a0,a1,t);return [O[0]+sin(a)*R0,O[1]+cos(a)*R0]},t=>{const a=mix(a0,a1,t);return [sin(a),cos(a)]},round((a1-a0)/.02),t=>{const a=mix(a0,a1,t);return (h0*(.25+.8*vn(a*n+R0,1)+.25*vn(a*n*4.1,R0))+20)*(.05+.95*sm(0,.09,t))-40},h0*2.2,c,hz,R0,-60);/* (polish) the north end runs down to the bay: it was a cut end, the pale curled cap seen across the water */K.put()}
  // a few sails out on the bay, white triangles leaning
  for(let i=0;i<9;i++){const x=-2400+rnd()*3800,y=7700+rnd()*3600,h=6+rnd()*6,l=.6*h,a=rnd()*TAU;K.tri([x,y,0],[x+sin(a)*l,y+cos(a)*l,0],[x+sin(a)*l*.2,y+cos(a)*l*.2,h],[0,0],[0,0],[0,0],[1.9,1.6,1.3],19,[0,0,1]);K.tri([x+sin(a)*l,y+cos(a)*l,0],[x,y,0],[x+sin(a)*l*.2,y+cos(a)*l*.2,h],[0,0],[0,0],[0,0],[1.3,1.05,.95],19,[0,0,1])}
 })}
