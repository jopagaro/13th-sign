// ---------- AQUARIUS: how the land lies, the trees, the edges of the road (from ../regents/land.js, laid on this road) ----------
const table=(T,s)=>{let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[i],b=T[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],q))};
// the top of the mountain: the open ridge the road runs along before the summit. Uphill is towards it
const RIDGE=[340,1060];
// [left, right]: slope of the ground beside the road. Positive climbs away from it, negative falls. On the climb and the descent the side towards the ridge
// climbs; on the ridge both fall, the bay side more; flat round the garage and in the Cove; Saturday's numbers on the bay road
const REGLIE=[[3000,-.35,.45],[3275,-.28,.3],[3525,-.34,.36],[3750,-.28,.3],[3900,-.34,.4],[4247,-.3,.42],[4385,-.10,.02],[4488,-.02,.02],[5000,-.02,.06]];
function lie(s){
 if(s>A.J+2)return table(REGLIE,s-OFF);
 const p=at(s),h=heading(s),r=[cos(h),-sin(h)],d=[RIDGE[0]-p[0],RIDGE[1]-p[1]],side=(r[0]*d[0]+r[1]*d[1])/(hypot(...d)+1),up=sm(-.2,.25,side)*2-1;
 const flat=1-sm(40,260,s)*(1-sm(A.J-60,A.J+2,s)),ridge=sm(3050,3200,s)*(1-sm(3980,4120,s));
 let L=-up*.34,R=up*.34;L=mix(L,-.18,ridge);R=mix(R,-.42,ridge);if(s<60)return [mix(L,.02,flat),mix(R,.02,flat)];
 if(s>A.J-200){const q=sm(A.J-200,A.J,s);L=mix(L,-.35,q);R=mix(R,.45,q)}return [L,R]}
const LIE=[];for(let s=roadStart;s<=roadEnd;s+=10)LIE.push([s,...lie(s)]);
// the shore of the bay: west of this x there is water. It follows the bay road at a distance once that road has come down to it (as Saturday)
const SHORE=[[-900,-1900],[0,-1650],[800,-1400],[1400,-1150],[1900,-1010],[2150,-980]];for(let s=3900;s<=5000;s+=80){const p=rat(s,-mix(96,33,sm(3900,4420,s)));SHORE.push([p[1],p[0]])}SHORE.push([4600,-1900]);
const shoreX=y=>table(SHORE,y)[0];
// the mountain away from the road: a long ridge falling to the bay in the west and to the valley in the east, and the height of the road round about
const far60=[];for(let s=roadStart+20;s<=roadEnd;s+=60){const p=at(s);far60.push(p)}
const dome=(x,y)=>{const u=(x-RIDGE[0])/820,v=(y-RIDGE[1])/1500;return 26+250*exp(-(u*u+v*v))+90*exp(-(((x+150)/700)**2+((y-200)/900)**2))};
function hill(x,y){let W=0,H=0,dn=1e9;for(const p of far60){const d2=(x-p[0])**2+(y-p[1])**2,w=1/(d2+14000)**1.6;W+=w;H+=w*p[2];if(d2<dn)dn=d2}dn=sqrt(dn);
 const zr=H/W,k=exp(-dn/260),de=x-DOCKX,z=mix(dome(x,y),zr,k)+(vn(x*.0042+3,y*.0042)-.5)*90*sm(60,260,dn)+(vn(x*.013,y*.013)-.5)*26*sm(60,200,dn),q=x-shoreX(y);let zz=min(z,q>0?q*.42-1:q*.1-1);if(de>-260)zz=mix(zz,de>0?DOCKZ-3:DOCKZ+2,sm(-260,-30,de));return zz}
// the docks east of the industrial strip (mountain.js): the channel's water and the quay stand lower than the street
const DOCKX=at(-460)[0]+235,DOCKZ=27.5;
const GS=new Map(),GC=40;
for(let s=roadStart+4;s<roadEnd;s+=4){const p=at(s),h=heading(s),[l,r]=table(LIE,s),k=floor(p[0]/GC)*4096+floor(p[1]/GC);GS.has(k)||GS.set(k,[]);GS.get(k).push([p[0],p[1],p[2],cos(h),-sin(h),l,r,s])}
// height of the land at a world point, the nearest road distance, the s it belongs to and the side
let gNear=0,gS=0,zNear=0,gE=0;
function ground(x,y){
 const ci=floor(x/GC),cj=floor(y/GC);let W=0,H=0,dn=1e9,zn=0,ln=0,en=0;
 for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=GS.get(i*4096+j);if(L)for(const p of L){
  const dx=x-p[0],dy=y-p[1],d=hypot(dx,dy);if(d>130)continue;
  const u=dx*p[3]+dy*p[4],t=sm(-.6,.6,u/(d+1)),sl=mix(p[5],p[6],t),e=max(0,d-9),h=p[2]+(sl>0?58*(1-exp(-e*sl/58)):-78*(1-exp(e*sl/78)));
  const w=1/((d*d+30)**2)*(1-sm(90,130,d)+1e-4);W+=w;H+=w*h;if(d<dn){dn=d;zn=p[2];ln=p[7];en=u}}}
 gNear=dn;gS=ln;zNear=zn;gE=en;const far=hill(x,y);if(!W)return far;
 const lawn=ln<80||ln>A.village-30?.15:1;
 let h=mix(H/W+((vn(x*.045,y*.045)-.5)*8*sm(14,45,dn)+(vn(x*.19+9,y*.19)-.5)*1.8*sm(10,22,dn))*lawn,far,sm(62,128,dn));const q=x-shoreX(y);if(q<60)h=min(h,max(q*.42-1,-6));
 // the yard and the lots round it lie level with the street
 const fl=flatAt(x,y);if(fl!==null)h=mix(h,fl,sm(0,1,1-gFlat/22));
 return dn<15?mix(zn-.9,mix(zn-.15,h,sm(9,15,dn)),sm(6.5,9.5,dn)):h}
// level ground beside the road (the yard, the lots): [s0, s1, x0, x1] (x0 > x1 means the left). gFlat is how far outside the nearest one a point is
const FLATS=[];let gFlat=99;
function flatAt(x,y){gFlat=99;let z=null;for(const f of FLATS){const d=f.dist(x,y);if(d<gFlat){gFlat=d;z=f.z}}return gFlat<22?z:null}
function flatRect(s0,s1,x0,x1){const xl=min(x0,x1),xh=max(x0,x1);const z=height((s0+s1)/2)-.02,o=at(s0),h=heading(s0),u=[sin(h),cos(h)],r=[cos(h),-sin(h)];
 FLATS.push({z,dist(x,y){const dx=x-o[0],dy=y-o[1],a=dx*u[0]+dy*u[1],b=dx*r[0]+dy*r[1];const ea=max(0,-a,a-(s1-s0)),eb=max(0,xl-b,b-xh);return hypot(ea,eb)}})}
const wild=(x,y)=>ground(x,y);
// how wooded it is at s: 1 redwoods, 0 open. Drives the ground, the reflections and the haze
const WOOD=[[roadStart,.05],[40,.08],[300,.2],[520,.75],[640,1],[2500,1],[2700,.7],[2950,.45],[3080,.2],[3150,.02],[4000,0],[4150,.12],[4500,.3],[4800,.5],[5000,.25],[5400,.15],[5800,.05],[6600,.05],[A.end,0]];
const woodAt=s=>table(WOOD,s)[0];
function woodOf(s){const w=woodAt(s);return [w*.9,mix(.95,.42,w),mix(1.,.86,w),0]}
// [per metre, brightness of the haze, strength]
const AIRS=[[roadStart,.0006,.95,.95],[300,.0008,.92,.95],[600,.0028,.64,.95],[2500,.0026,.64,.95],[2900,.0012,.82,.95],[3150,.00022,1,.95],[4000,.00022,1,.95],[4600,.0005,.92,.95],[4900,.0008,.85,.95],[5300,.00028,1,.95],[A.end,.00022,1,.95]];
const airOf=s=>[...table(AIRS,s),1+.34*woodAt(s)];
const leavesAt=s=>table([[roadStart,.04],[400,.05],[640,.35],[2500,.3],[2900,.05],[3100,0],[4400,0],[4700,.18],[5000,.06],[5500,0],[A.end,0]],s)[0];

// ----- trees -----
const FOR={red:[.01,0,.46,1],top:[.01,0,.46,.46],fir:[.57,0,.92,.609],fern:[.48,.61,.99,1]};
const FL=(i,j=0)=>[i*.25+.003,j*.5+.004,i*.25+.247,j*.5+.496];
const lin=(r,g,b)=>[sqrt(r),sqrt(g),sqrt(b)];
function card(x,y,z,h,kind,col,cross=true,ang=rnd()*PI,k=2,uv=FOR[kind]){const w=h*(kind==='red'?.35:kind==='top'?.76:kind==='fir'?.42:1.0)*.5*(kind==='fern'?1.1:1);
 for(const a of cross?[ang,ang+PI/2]:[ang]){const u=[cos(a)*w,sin(a)*w,0],N=[-sin(a),cos(a),.25];K.q([x-u[0],y-u[1],z+h],[x+u[0],y+u[1],z+h],[x+u[0],y+u[1],z],[x-u[0],y-u[1],z],col,k,uv,N)}}
// redwood trunk: one fluted skin, flared at the foot. kind 3, uv in pieces of bark
function bole(x,y,z,h,r,c,lean=0,n=12,lobes=3,flare=1,sink=3.4){
 const ph=hsh(x,y)*6,rep=max(1,round(r*2.2)),R=[[-sink,2.0],[.05,1.62],[1.3*flare,1.28],[4.2*flare,1.06],[h*.5,.8],[h,.30]].map(([q,f])=>{const o=[];for(let i=0;i<=n;i++){const a=TAU*i/n,g=r*f*(1+(lobes>4?.16:.11)*sin(a*lobes+ph)*sm(5*flare,0,q)),t=lean*max(0,q)/h*2;o.push({p:[x+cos(a)*g+t,y+sin(a)*g+t*.4,z+q],N:[cos(a),sin(a),.06]})}o.q=q;return o});
 const bk=[...mul(c,.55+.5*hsh(y,x)),.99];
 for(let j=0;j<5;j++)for(let i=0;i<n;i++){const a=R[j+1][i],b=R[j+1][i+1],d=R[j][i+1],e=R[j][i];K.q4(a.p,b.p,d.p,e.p,[rep*i/n,-R[j+1].q/3.4],[rep*(i+1)/n,-R[j+1].q/3.4],[rep*(i+1)/n,-R[j].q/3.4],[rep*i/n,-R[j].q/3.4],bk,3,[a.N,b.N,d.N,e.N])}}
// a fan of twigs reaching out from the trunk: az = compass angle it grows toward, len metres, rise at the tip
function bough(o,az,len,rise,roll,cell,col,k=4){const u=[cos(az),sin(az),rise],l=hypot(...u),U=mul(u,len/l),side=[-sin(az),cos(az),0],v=add(mul(cross(side,mul(U,1/len)),-cos(roll)),mul(side,sin(roll))),V=mul(v,len*.5),N=unit(add(cross(mul(U,1/len),v),[0,0,.7]));
 K.q(add(o,V),add(add(o,U),V),sub(add(o,U),V),sub(o,V),col,k,cell,N)}
const BARK=[.86,.72,.60],NEEDLE=[.80,.90,.86];
function redwood(x,y,z,h,r,o={}){const c=mul(NEEDLE,.80+.35*hsh(x,y)),from=o.from??(.26+.16*hsh(y,x)),n=o.n??24;bole(x,y,z,h*.97,r,o.bark||BARK,o.lean||0,o.sides||12,o.lobes||3,o.flare||1);
 for(let i=0;i<n;i++){const q=from+(1.0-from)*((i+rnd()*.8)/n),a=i*2.4+rnd()*1.1,L=(2.2+h*.13)*(1.22-q)*(.75+.5*rnd())+.8,cell=FL([0,1,3][floor(rnd()*3)]);
  for(const rl of [rnd()*.5-.25,.9+rnd()*.5,-1.-rnd()*.4])bough([x+cos(a)*r*.2,y+sin(a)*r*.2,z+h*q],a,L,-.18-.25*rnd(),rl,cell,c)}
 card(x,y,z+h*.80,h*.26,'top',c,true)}
const YEL=[];let yelGrid=null;
// how thickly fallen leaves lie at a point
function drift(x,y){if(!yelGrid){yelGrid=new Map();for(const t of YEL)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=(floor(t[0]/30)+i)*4096+floor(t[1]/30)+j;yelGrid.has(k)||yelGrid.set(k,[]);yelGrid.get(k).push(t)}}
 let m=0;for(const t of yelGrid.get(floor(x/30)*4096+floor(y/30))||[])m=max(m,1-sm(t[2]*.35,t[2]*1.5+3.5,hypot(x-t[0],y-t[1])));return m}
function broadleaf(x,y,z,h,kind,o={}){ // maple, oak: bent trunk, limbs and sprays. kind 0 gold, 1 turning, 2 green
 const r=.018*h+.1,c=mul([1.1,1.08,1],.85+.3*hsh(x,y)),B=[.80,.75,.70],t=[x+(rnd()-.5)*h*.12,y+(rnd()-.5)*h*.12,z+h*.36];K.post([x,y,z-.6],t,r*1.5,B,8,r,3);const W=h*(o.wide||.42);if(kind<2)YEL.push([x,y,W*(kind?.8:1)]);
 for(let i=0;i<7;i++){const a=i*.9+rnd()*.7,e=[t[0]+cos(a)*W*.62,t[1]+sin(a)*W*.62,z+h*(.58+.22*rnd())];K.post(t,e,r*.62,B,5,r*.16,3)}
 const n=round((o.n??46)*2.1);for(let i=0;i<n;i++){const a=i*2.4,q=rnd(),rr=sqrt(q)*W*.72,zz=z+h*(.40+.46*rnd()*(1-.45*q)+.04),L=min(2.9,h*.20)*(.75+.5*rnd());bough([x+cos(a)*rr*.6,y+sin(a)*rr*.6,zz],a+(rnd()-.5)*.8,L,-.1+.5*rnd(),(rnd()-.5)*2.6,FL(kind===1?floor(rnd()*2.99):kind===2?2:rnd()<.8?0:1,1),mul(c,.72+.45*((zz-z)/h)))}}
const fern=(x,y,z,h)=>card(x,y,z-.06*h,h,'fern',mul([1.08,1.04,.82],.75+.45*rnd()),rnd()<.5);
const tuft=(x,y,z,h,c=[1.15,1.05,.85])=>card(x,y,z-.04,h,'fern',c,false,rnd()*PI,4,FL(3,1));
// low bush: a dome of sprays on the ground
function shrub(x,y,z,r,c=[.74,.80,.60],cell=2,n=15){for(let i=0;i<n;i++){const a=i*2.4+rnd(),e=rnd();bough([x+cos(a)*r*.18*e,y+sin(a)*r*.18*e,z+r*.10],a,r*(.75+.5*rnd()),.15+1.5*e*e,(rnd()-.5)*2.2,FL(cell,1),mul(c,.62+.5*rnd()))}}
const GOLD=[[1.02,.86,.62],[.92,.80,.58],[.80,.78,.55],[1.10,.95,.70]];
// what grows on the open slopes: clumps of dry grass, bushes, rock, so that no hillside beside the road is smooth
function slopes(){
 K.group({far:520},()=>{for(let s=40;s<A.J+40;s+=5){if(s%25===0)K.put();const w=woodAt(s);if(w>.85)continue;const m=w>.5?3:s>3100&&s<4060?14:11;
  for(const e of [-1,1])for(let i=0;i<m;i++){const x=e*(8+58*rnd()**1.5),p=at(s+rnd()*5,x);if(kept(s,x))continue;const z=ground(p[0],p[1]);if(gNear<7.6||z<1||gNear<abs(x)*.75)continue;const q=rnd();
   if(q<.62){const n=4+floor(rnd()*6),c=GOLD[floor(rnd()*4)];for(let j=0;j<n;j++){const u=p[0]+(rnd()-.5)*2.6,v=p[1]+(rnd()-.5)*2.6;tuft(u,v,ground(u,v),.55+rnd()*.75,mul(c,.8+.4*rnd()))}}
   else if(q<.84)shrub(p[0],p[1],z-.1,.5+rnd()**2*1.5,rnd()<.25?[.95,.78,.5]:[.62+.2*rnd(),.72,.5]);
   else if(q<.95)boulder(p[0],p[1],z-.25,.3+rnd()**2*1.2,floor(rnd()*9999),[.74,.70,.62]);
   else if(topAt(s,e)>6)card(p[0],p[1],z-.3,2.5+rnd()*4,'fir',mul(NEEDLE,.75+.35*rnd()))}}})}

// ----- what may stand where -----
// view: [from, to, side, highest top above the road] keeps a sightline open; keep: [s, side, reach, half length] is ground a landmark needs
const VIEW=[[3080,4060,1,-6],[3080,4060,-1,1],[4000,5800,-1,-3],[A.J,A.end,-1,-4]],KEEP=[[A.door,-1,60,120],[A.fin+40,1,30,40]];
const topAt=(s,e)=>{let t=99;for(const [a,b,d,h] of VIEW)if(s>a&&s<b&&d*e>0)t=min(t,h);return t};
const viewTop=top;
const kept=(s,x)=>KEEP.some(([c,e,w,l])=>abs(s-c)<l&&x*e>0&&abs(x)<w);
const glade=(x,y)=>vn(x*.021+5,y*.021);
function forest(){
 const free=(p,pad=0)=>{const z=ground(p[0],p[1]);return gNear>7.4+pad&&z>.5&&gFlat>6?z:null};
 for(let s=200;s<A.J;s+=8){if(s%32===0)K.put();const w=woodAt(s);if(w<.04)continue;
  for(const e of [-1,1]){const n=w>.9?3:w>.6?2:1;
   // tall redwoods, in groves with sun between them; on the bay side only in the gullies
   for(let i=0;i<n;i++){const u=s+rnd()*8,x=e*(9.2+rnd()**1.4*34),p=at(u,x);if(kept(u,x)||rnd()>w+.08)continue;const z=free(p,1.5);if(z===null||gNear<abs(x)*.8)continue;const g=glade(p[0],p[1]);if(g>.56&&abs(x)>13)continue;
    const h=(s>A.fin?22:30)+rnd()*24,r=.45+rnd()**2*1.15,tp=topAt(u,e);if(z+h>height(u)+tp){if(z+9<height(u)+tp)card(p[0],p[1],z-.6,min(14,height(u)+tp-z),'fir',mul(NEEDLE,.8+.3*rnd()));continue}
    if(s>A.fin&&rnd()<.6)broadleaf(p[0],p[1],z,9+rnd()*6,2,{wide:.62,n:60});else redwood(p[0],p[1],z,h,r,{lean:(rnd()-.5)*.8})}
   // young firs and maples under them
   if(rnd()<.55*w){const u=s+rnd()*8,x=e*(10+rnd()*26),p=at(u,x),z=kept(u,x)?null:free(p,1);if(z!==null&&gNear>abs(x)*.8){const h=5+rnd()*9;if(z+h<height(u)+topAt(u,e))card(p[0],p[1],z-.5,h,'fir',mul(NEEDLE,.75+.35*rnd()))}}
   if(hsh(s,e+31)<(s>1500&&s<2300?.22:.09)){const u=s+rnd()*8,x=e*(11+rnd()*12),p=at(u,x),z=kept(u,x)?null:free(p,1);if(z!==null&&gNear>abs(x)*.8){const h=9+rnd()*7;if(z+h<height(u)+topAt(u,e))broadleaf(p[0],p[1],z,h,rnd()<.6?0:1)}}
   // floor: ferns, tufts
   for(let i=0;i<5;i++){const u=s+rnd()*8,x=e*(7.7+rnd()**1.6*22),p=at(u,x);if(kept(u,x))continue;const z=free(p);if(z===null)continue;if(w>.6&&rnd()<w)fern(p[0],p[1],z,.6+rnd()*1.1);else tuft(p[0],p[1],z,.7+rnd()*.9)}
  }}
 K.put();
 // oaks on the open grass of the lower slopes (the garage end and the bay side)
 for(const [a,b,n] of [[40,560,26],[4100,5800,60]])for(let i=0;i<n;i++){const s=mix(a,b,(i+rnd())/n),e=rnd()<.5?-1:1,x=e*(12+rnd()**1.3*70),p=at(s,x);if(kept(s,x))continue;const z=free(p,3);if(z===null||gNear<abs(x)*.7)continue;
  const h=9+rnd()*6;if(z+h*.6>height(s)+topAt(s,e))continue;broadleaf(p[0],p[1],z,h,rnd()<.25?1:2,{wide:.6+rnd()*.15,n:56});if(i%6===5)K.put()}
 K.put();
 // the wood beyond: painted trees standing on the hill, a band either side of the road
 for(let i=0;i<15000;i++){const p=at(-200+rnd()*(A.J+200),(rnd()<.5?-1:1)*(46+320*rnd()**1.3)),x=p[0],y=p[1],z=ground(x,y);if(gNear<44||z<2||gFlat<30)continue;const w=woodAt(gS),open=w<.3;
  if(open&&glade(x*.5,y*.5)<.6)continue;if(gS>A.J-100&&gE<60)continue;
  const h=open?9+rnd()*8:22+rnd()*26;if(gNear<140&&z+h>height(gS)+topAt(gS,gE))continue;
  if(gNear>430&&rnd()<.5)continue;FARS.push([x,y,z,h,open])}
 // the hills beyond, where the eye goes when the road comes out into the open
 for(const s of [60,300,2950,3150,3600,4100,4600,5200])for(let i=0;i<700;i++){const o=at(s),a=heading(s)+(rnd()-.5)*1.6,d=130+820*rnd()**.8,x=o[0]+sin(a)*d,y=o[1]+cos(a)*d,z=ground(x,y);if(gNear<52||z<4||gFlat<30)continue;const open=woodAt(gS)<.3;if(open&&glade(x*.5,y*.5)<.55)continue;
  const h=open?10+rnd()*8:15+rnd()*17;if(gNear<140&&z+h>height(gS)+topAt(gS,gE))continue;FARS.push([x,y,z,h,open])}
}
const FARS=[];
function farWood(){const cells=new Map();for(const f of FARS){const k=floor(f[0]/120)*999+floor(f[1]/120);cells.has(k)||cells.set(k,[]);cells.get(k).push(f)}
 K.group({far:1500},()=>{for(const L of cells.values()){for(const [x,y,z,h,open] of L)card(x,y,z-1.4,h,open?'fir':rnd()<.6?'red':'fir',mul(open?[.95,1,.75]:NEEDLE,.72+.4*rnd()),true);K.put()}})}

// ----- the ground itself -----
function terrain(){
 const T=6,tiles=new Map(),V=new Map(),R=104;
 for(let s=roadStart+4;s<A.end-6;s+=4){const p=at(s);for(let i=floor((p[0]-R)/T);i<=(p[0]+R)/T;i++)for(let j=floor((p[1]-R)/T);j<=(p[1]+R)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<R)tiles.set(i*65536+j,[i,j])}
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){const x=i*T+(hsh(i,j)-.5)*2.4,y=j*T+(hsh(j,i)-.5)*2.4,z=ground(x,y);v=[x,y,z];if(gNear<30)v[2]=min(z,carve(gS,gE,z));else v[2]-=3*sm(94,104,gNear);
   const w=woodAt(gS)*(topAt(gS,gE)<30&&gNear<60?.25:1),op=1-w,g=glade(x,y),open=gS>2950&&gS<A.J+200||gS<500;v.c=[sqrt(clamp(op*(open?1.1:.25)))*.9,sqrt(clamp(mix(.35+.5*vn(x*.05,y*.05),.01+.14*vn(x*.07,y*.07)**2,w))),sqrt(mix(1.0,.74,w)),drift(x,y)*.95];
   if(gS>A.village-30)v.c=gNear<34?[.18,1.1,1,0]:[.62,.95,1,0];if(gFlat<2)v.c=[.62,.4,.92,0];V.set(k,v)}return v};
 const N=(i,j)=>{const v=vtx(i,j);if(!v.N){const a=vtx(i-1,j),b=vtx(i+1,j),c=vtx(i,j-1),d=vtx(i,j+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/10)*4096+floor(j/10);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 K.group({far:1200},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1);if(max(a[2],b[2],c[2],d[2])<-3)continue;K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[a.c,b.c,c.c,d.c],10,[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)])}K.put()}});
 // beyond it: the mountain in larger pieces, tree tops and grass, down to the water
 const M=34,C=new Map(),cv=(i,j)=>{const k=i*4096+j;let v=C.get(k);if(!v){const x=i*M+(hsh(i,j+50)-.5)*14,y=j*M+(hsh(j,i+50)-.5)*14;let z=ground(x,y);const dn=gNear,op=woodAt(gS)<.3&&gE<420?1:0;z+=dn<150?-5*sm(98,78,dn):op||z<2?0:13*sm(170,300,dn)*sm(2,14,z)*(1+.5*vn(x*.03,y*.03));v=[x,y,z];v.c=[op,1,1,1];v.dn=dn;C.set(k,v)}return v};
 const cn=(i,j)=>{const v=cv(i,j);return v.N=v.N||unit(cross(sub(cv(i+1,j),cv(i-1,j)),sub(cv(i,j+1),cv(i,j-1))))};
 K.group({far:4000,flat:1},()=>{for(let a=-56;a<120;a+=8)for(let b=-24;b<120;b+=8){for(let i=a;i<a+8;i++)for(let j=b;j<b+8;j++){const p=[cv(i,j),cv(i+1,j),cv(i+1,j+1),cv(i,j+1)];if(max(...p.map(v=>v.dn))<78||max(...p.map(v=>v[2]))<-1.5)continue;K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>v.c),15,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)])}K.put()}});
}
// landmarks that need the ground lower or flat near the road say so here
const CARVE=[];const carve=(s,x,z)=>{for(const f of CARVE)z=min(z,f(s,x,z));return z};

// ----- the road and its edges -----
// paved: half the asphalt; lanes: where the white edge lines are (0: none); halfW: how far a car may go from the middle
const paved=s=>s<A.yard1+20?7.2:mix(6.2,7.9,sm(4362+OFF,4488+OFF,s)),lanes=s=>s>A.yard0-10&&s<A.yard1+12?0:s<A.yard1+60?4.76:mix(4.76,5.5,sm(4362+OFF,4488+OFF,s)),halfW=s=>s<A.yard1+20?6.2:mix(4.61,4.75,sm(4391+OFF,4497+OFF,s));
// damp where the trees keep the sun off; leaves on the road
const damp=s=>table([[roadStart,0],[700,0],[900,.5],[1200,.3],[1500,.7],[2000,.4],[2400,.6],[2700,0],[A.end,0]],s)[0];
const litter=s=>table([[roadStart,.06],[500,.05],[700,.18],[2500,.16],[2900,.04],[3100,0],[4500,0],[4800,.12],[5300,.03],[5800,0],[A.end,0]],s)[0];
function carriageway(from,to){
 for(let s=from;s<to;s+=2){if(s%48===0)K.put();
  const b=s+2,w0=paved(s),w1=paved(b),n=6,C=(t,x)=>{const p=at(t,x);return [sqrt(damp(t)),clamp(litter(t)+drift(p[0],p[1])),lanes(t)/4,1]};
  for(let i=0;i<n;i++){const f=-1+2*i/n,g=-1+2*(i+1)/n;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[C(s,f*w0),C(s,g*w0),C(b,g*w1),C(b,f*w1)],1,[0,0,1])}}
 K.put()}
const WALL=[.98,.92,.80],CAP=[1.1,1.04,.92];
// low stone wall along the road, with a rough cap
function parapet(s0,s1,x,h=.8,w=.5,zb=-.5,c=WALL){
 const {q}=K,e=sign(x),a=abs(x),n=max(1,round((s1-s0)/2.5)),S=1.5;
 for(let i=0;i<n;i++){const s=mix(s0,s1,i/n),t=mix(s0,s1,(i+1)/n),j=h+(hsh(s,3)-.5)*.07,k=h+(hsh(t,3)-.5)*.07,o=mul(c,.9+.2*hsh(s,x));
  q(at(s,x,j),at(t,x,k),at(t,x,zb),at(s,x,zb),o,8,[s/S,-j/S,t/S,-zb/S]);q(at(s,e*(a+w),j),at(t,e*(a+w),k),at(t,e*(a+w),zb),at(s,e*(a+w),zb),o,8,[s/S,-j/S,t/S,-zb/S]);
  const c2=mul(CAP,.92+.16*hsh(i,s0)),g=.012;q(at(s+g,e*(a-.07),j+.13),at(t-g,e*(a-.07),k+.13),at(t-g,e*(a+w+.07),k+.13),at(s+g,e*(a+w+.07),j+.13),c2,8,[s/S,.1,t/S,.1+.64/S]);
  q(at(s+g,e*(a-.07),j+.13),at(t-g,e*(a-.07),k+.13),at(t-g,e*(a-.07),k-.01),at(s+g,e*(a-.07),j-.01),c2,8,[s/S,.02,t/S,.11]);q(at(s+g,e*(a+w+.07),j+.13),at(t-g,e*(a+w+.07),k+.13),at(t-g,e*(a+w+.07),k-.01),at(s+g,e*(a+w+.07),j-.01),c2,8,[s/S,.02,t/S,.11])}
 for(const s of [s0,s1])q(at(s,x,h+.1),at(s,e*(a+w),h+.1),at(s,e*(a+w),zb),at(s,x,zb),c,8,[0,-h/S,w/S,-zb/S])}
const STEEL=[.64,.66,.67],ASH=[.42,.43,.45];
// wooden posts with a steel strip: the parkway rail
function rail(s0,s1,x){const {q,post}=K,e=sign(x),a=abs(x);for(let s=s0;s<s1;s+=4){const t=min(s+4,s1);post(at(s,e*(a+.22),-.5),at(s,e*(a+.22),.78),.11,[.66,.55,.43],6,.105);
  for(const [z0,z1,d] of [[.40,.50,0],[.50,.62,.05],[.62,.72,0]]){q(at(s,e*(a+(z0===.5?.05:0)),z1),at(t,e*(a+(z0===.5?.05:0)),z1),at(t,e*(a+(z0===.5?.05:0)),z0),at(s,e*(a+(z0===.5?.05:0)),z0),STEEL,16)}
  q(at(s,e*(a+.1),.72),at(t,e*(a+.1),.72),at(t,e*(a+.1),.40),at(s,e*(a+.1),.40),ASH,16)}}
const tileUV=(i,j)=>[j*.125+.004,i*.0625+.002,(j+1)*.125-.004,(i+1)*.0625-.002],rowUV=i=>[.002,i*.0625+.002,.998,(i+1)*.0625-.002];
function edges(){
 const walled=(s,e)=>WALLS.some(([a,b,x])=>s+4>a&&s<b&&x*e>0),bare=(s,e)=>BARE.some(([a,b,d])=>s+4>a&&s<b&&(!d||d*e>0));
 for(let s=roadStart+4;s<A.end-8;s+=4){if(s%48===0)K.put();const b=s+4;
  for(const e of [-1,1]){const w=paved(s),w2=paved(b),wd=woodAt(s),O=(t,d,z)=>{const p=at(t,e*d);p[2]=min(ground(p[0],p[1]),p[2]+1.4)+z;return p};
   if(s<A.yard1+16&&s>A.yard0-16&&e<0)continue;   // the yard opens on the street there
   const open=s>2950&&s<A.J+200||s<500,c=[sqrt(clamp((1-wd)*(open?1.1:.25)))*.9,sqrt(mix(.5,.06,wd)),sqrt(mix(1,.76,wd)),0],c0=[.25,.2,1,0];{const p=at(s,e*9);c[3]=c0[3]=clamp(drift(p[0],p[1])+litter(s)*.8)}
   if(s<A.yard1+60){c[0]=.5;c[1]=.35}
   K.q4(at(s,e*(w-.05),-.015),at(b,e*(w2-.05),-.015),at(b,e*(w2+1.2),-.07),at(s,e*(w+1.2),-.07),[0,0],[0,0],[0,0],[0,0],[c0,c0,c,c],10,[0,0,1]);
   const m=O(s,11.5,.02),n=O(b,11.5,.02);K.q4(at(s,e*(w+1.2),-.07),at(b,e*(w2+1.2),-.07),n,m,[0,0],[0,0],[0,0],[0,0],c,10,unit(add([0,0,1.4],mul(cross(sub(n,m),sub(m,at(s,e*(w+1.2)))),-.02*e))));
   if(!walled(s,e)&&!bare(s,e)&&(s>A.J?e<0:1))rail(s,b,e*5.63);
   const turn=heading(s+12)-heading(s);if(s%12===0&&e*turn<-.11&&s>200&&s<A.village-60&&!bare(s,e)){const z=walled(s,e)?1.05:.85,F=K.frame(s,e*(walled(s,e)?6.5:6.05));K.q(F(-.5,0,z+1),F(.5,0,z+1),F(.5,0,z),F(-.5,0,z),[1,1,1],6,tileUV(6,e>0?0:1));K.q(F(-.5,.03,z+1),F(.5,.03,z+1),F(.5,.03,z),F(-.5,.03,z),ASH,16);K.post(F(0,.07,-.5),F(0,.07,z+.95),.04,ASH,5)}
  }}
 K.put();for(const [a,b,x,h] of WALLS){parapet(a,b,x,h||.8);K.put()}
}
// the low stone walls on the outside of the hairpins and along the view; Saturday's along the shore
const WALLS=[[985,1130,-5.75],[1010,1100,5.9,.62],[1285,1430,5.75],[1310,1400,-5.9,.62],[2085,2230,-5.75],[2365,2510,5.75],[3110,3330,5.75],[4065,4220,-5.75],[4385,4530,5.75],[4685,4830,-5.75],[3900+OFF,4333+OFF,-5.75]];
// no rail: the street at the bottom, the summit lay-by, the village
const BARE=[[roadStart,240,0],[A.fin-30,A.fin+80,1],[4362+OFF,A.end,0]];
