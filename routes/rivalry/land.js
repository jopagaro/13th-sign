// ---------- THE RIVALRY (copied from ../regents/land.js, in Saturday's metres: at0, heading0): how the land lies, the trees, the edges of the road ----------
// [s, left, right]: slope of the ground beside the road. Positive climbs away from it, negative falls.
const LIE=[[-340,.02,.02],[60,.02,.02],[260,.03,.06],[430,-.12,.3],[560,-.35,.5],[900,-.3,.55],[1000,-.4,.5],[1148,-.35,.3],[1206,-.55,.1],[1270,-.5,.35],[1367,-.35,.5],[1480,-.3,.5],[1518,.2,-.5],[1569,.45,-.5],[1643,.45,-.3],[1738,.12,.12],[1780,-.1,-.1],[1882,-.1,-.1],[1913,-.2,.4],[1990,-.15,.5],[2093,.1,.3],[2205,.14,.2],[2406,-.2,.2],[2469,-.3,-.35],[2514,.1,-.55],[2586,.5,-.5],[2650,.5,-.55],[2796,.45,-.5],[2856,-.2,-.3],[2907,-.45,.3],[3000,-.35,.45],[3275,-.28,.3],[3525,-.34,.36],[3750,-.28,.3],[3900,-.34,.4],[4247,-.3,.42],[4385,-.10,.02],[4488,-.02,.02],[5000,-.02,.06]];
const table=(T,s)=>{let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[i],b=T[i+1],q=clamp((s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],q))};
const CRK=1830,creekCut=s=>13*exp(-(((s-CRK)/17)**2));
// the shore of the bay: west of this x there is water. It follows the road at a distance once the road has come down to it
const SHORE=[[-900,-1900],[0,-1650],[800,-1400],[1400,-1150],[1900,-1010],[2150,-980]];for(let s=A.coast;s<=A.end;s+=80){const p=at0(s,-mix(96,33,sm(A.coast,A.village,s)));SHORE.push([p[1],p[0]])}SHORE.push([4600,-1900]);
const shoreX=y=>table(SHORE,y)[0];
// the mountain away from the road: the height of the road round about, falling west and rising east
const far60=[];for(let s=-240;s<=A.end;s+=60){const p=at0(s);far60.push(p)}
function hill(x,y){let W=0,H=0,X=0;for(const p of far60){const d2=(x-p[0])**2+(y-p[1])**2,w=1/(d2+14000)**1.6;W+=w;H+=w*p[2];X+=w*p[0]}
 const e=x-X/W,z=H/W+(e>0?e*.30:e*.20)*(1-.0004*min(900,abs(e)))+(vn(x*.0042+3,y*.0042)-.5)*90*sm(60,260,abs(e))+(vn(x*.013,y*.013)-.5)*26*sm(60,200,abs(e)),q=x-shoreX(y);return min(z,q>0?q*.42-1:q*.1-1)}
const GS=new Map(),GC=40;
for(let s=-236;s<A.end;s+=4){const p=at0(s),h=heading0(s),[l,r]=table(LIE,s),k=floor(p[0]/GC)*4096+floor(p[1]/GC);GS.has(k)||GS.set(k,[]);GS.get(k).push([p[0],p[1],p[2]-creekCut(s),cos(h),-sin(h),l,r,s])}
// height of the land at a world point, the nearest road distance, the s it belongs to and the side
let gNear=0,gS=0,zNear=0,gE=0;
function ground(x,y){
 const ci=floor(x/GC),cj=floor(y/GC);let W=0,H=0,dn=1e9,zn=0,ln=0,en=0;
 for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const L=GS.get(i*4096+j);if(L)for(const p of L){
  const dx=x-p[0],dy=y-p[1],d=hypot(dx,dy);if(d>130)continue;
  const u=dx*p[3]+dy*p[4],t=sm(-.6,.6,u/(d+1)),sl=mix(p[5],p[6],t),e=max(0,d-9),h=p[2]+(sl>0?58*(1-exp(-e*sl/58)):-78*(1-exp(e*sl/78)));
  const w=1/((d*d+30)**2)*(1-sm(90,130,d)+1e-4);W+=w;H+=w*h;if(d<dn){dn=d;zn=p[2];ln=p[7];en=u}}}
 gNear=dn;gS=ln;zNear=zn;gE=en;const far=hill(x,y);if(!W)return far;
 const lawn=ln<420?.1:ln>A.village-30?.25:1;
 let h=mix(H/W+((vn(x*.045,y*.045)-.5)*8*sm(14,45,dn)+(vn(x*.19+9,y*.19)-.5)*1.8*sm(10,22,dn))*lawn,far,sm(62,128,dn));const q=x-shoreX(y);if(q<60)h=min(h,max(q*.42-1,-6));
 return dn<15?mix(zn-.9,mix(zn-.15,h,sm(9,15,dn)),sm(6.5,9.5,dn)):h}
const wild=(x,y)=>{const z=ground(x,y);return z};
// how wooded it is at s: 1 redwoods, 0 open. Drives the ground, the reflections and the haze
const WOOD=[[-340,.12],[330,.15],[440,.8],[520,1],[1738,1],[1798,.7],[1890,.75],[1944,1],[2450,1],[2527,.8],[2586,.45],[2813,.5],[2913,.6],[2978,.35],[3050,.04],[3900,.05],[A.end,0]];
const woodAt=s=>table(WOOD,s)[0];
function woodOf(s){const w=woodAt(s);return [w*.9,mix(.95,.42,w),mix(1.,.86,w),0]}
// [per metre, brightness of the haze, strength]
const AIRS=[[-340,.0003,.95,.95],[300,.0004,.95,.95],[520,.0030,.62,.95],[1112,.0030,.6,.95],[1170,.00042,.88,.95],[1290,.00042,.88,.95],[1360,.0022,.7,.95],[1480,.0026,.62,.95],[1738,.0025,.66,.95],[1936,.0025,.66,.95],[2054,.0028,.62,.95],[2450,.0022,.65,.95],[2550,.00022,1,.95],[2830,.00022,1,.95],[3000,.00024,1,.95],[A.end,.00022,1,.95]];
const airOf=s=>[...table(AIRS,s),1+.34*woodAt(s)+.22*sm(1440,1480,s)*sm(1640,1600,s)];
const leavesAt=s=>table([[-340,.5],[90,.45],[160,.10],[1700,.06],[1790,.45],[2100,.4],[2200,.05],[2900,.04],[3025,0],[A.end,0]],s)[0];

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
 K.group({far:520},()=>{for(let s=60;s<4940;s+=5){if(s%25===0)K.put();const w=woodAt(s);if(w>.85)continue;const m=s<430?2:w>.5?3:11;
  for(const e of [-1,1])for(let i=0;i<m;i++){const x=e*((s<430?15:8)+58*rnd()**1.5),p=at0(s+rnd()*5,x);if(kept(s,x)||s>4420&&(e<0||x<30)||s<430&&e>0&&s<265&&abs(x)<100)continue;const z=ground(p[0],p[1]);if(gNear<7.6||z<1||gNear<abs(x)*.75)continue;if(s>2680&&s<2812&&x>0&&x<16)continue;const q=rnd();
   if(q<.56&&s>430){const n=4+floor(rnd()*6),c=GOLD[floor(rnd()*4)];for(let j=0;j<n;j++){const u=p[0]+(rnd()-.5)*2.6,v=p[1]+(rnd()-.5)*2.6;tuft(u,v,ground(u,v),.55+rnd()*.75,mul(c,.8+.4*rnd()))}}
   else if(q<.82)shrub(p[0],p[1],z-.1,.5+rnd()**2*1.5,rnd()<.25?[.95,.78,.5]:[.62+.2*rnd(),.72,.5]);
   else if(q<.92)boulder(p[0],p[1],z-.25,.3+rnd()**2*1.2,floor(rnd()*9999),[.74,.70,.62]);
   else card(p[0],p[1],z-.3,2.5+rnd()*4,'fir',mul(NEEDLE,.75+.35*rnd()))}}})}

// ----- what may stand where -----
// view: [from, to, side, highest top above the road] keeps a sightline open; keep: [s, side, reach, half length] is ground a landmark needs
// fix-approaches: the fork outside the Front Gates (docs/CAMPUS.md, "The two ways out"): 380 m out, where this road, the bay road, turns right down to
// the Cove, School Hill goes straight on, on the left, down through the redwoods to the North Bay (Capricorn's road on Sunday, Sagittarius' on Saturday
// evening). Its first 64 m (then it drops away down the hill), kept clear of trees and rails (kept(), BARE below); paved, with a fingerpost in the gore, in places.js academy()
const FORK0=735,FORK=GATES.line(at0(FORK0),heading0(FORK0),[10,60,-10*PI/180],64);
const VIEW=[[1172,1295,-1,1.5],[2469,2586,1,2],[2565,2978,1,-3],[2849,2978,-1,2],[3000,A.end,-1,-4],[1780,1890,-1,-5],[1780,1890,1,-5]],KEEP=[[CRK,-1,200,26],[CRK,1,200,26]];
const viewTop=(s,e)=>{let t=99;for(const [a,b,d,h] of VIEW)if(s>a&&s<b&&d*e>0)t=min(t,h);return t};
const kept=(s,x)=>KEEP.some(([c,e,w,l])=>abs(s-c)<l&&x*e>0&&abs(x)<w)||s>FORK0-20&&s<FORK0+200&&x<0&&(p=>GATES.near(p[0],p[1],7+abs(x)*.05))(at0(s,x))||typeof CK!=='undefined'&&(p=>CK.near(p[0],p[1],10))(at0(s,x));   // fix-approaches (w3-coast: and Aquarius's road at Hale Farm, CK.near): School Hill's stub (FORK above)
const glade=(x,y)=>vn(x*.021+5,y*.021);
function forest(){
 const free=(p,pad=0)=>{const z=ground(p[0],p[1]);return gNear>7.4+pad&&z>.5?z:null};
 for(let s=392;s<3060;s+=8){if(s%32===0)K.put();const w=woodAt(s);
  for(const e of [-1,1]){const n=w>.9?3:w>.6?2:1;
   // tall redwoods, in groves with sun between them
   for(let i=0;i<n;i++){const u=s+rnd()*8,x=e*(9.2+rnd()**1.4*34),p=at0(u,x);if(kept(u,x)||rnd()>w+.08)continue;const z=free(p,1.5);if(z===null||gNear<abs(x)*.8)continue;const g=glade(p[0],p[1]);if(g>.56&&abs(x)>13)continue;
    const h=30+rnd()*24,r=.45+rnd()**2*1.15,top=viewTop(u,e);if(z+h>height0(u)+top){if(z+9<height0(u)+top)card(p[0],p[1],z-.6,min(14,height0(u)+top-z),'fir',mul(NEEDLE,.8+.3*rnd()));continue}
    redwood(p[0],p[1],z,h,r,{lean:(rnd()-.5)*.8})}
   // young firs and maples under them
   if(rnd()<.55*w){const u=s+rnd()*8,x=e*(10+rnd()*26),p=at0(u,x),z=kept(u,x)?null:free(p,1);if(z!==null&&gNear>abs(x)*.8){const h=5+rnd()*9;if(z+h<height0(u)+viewTop(u,e))card(p[0],p[1],z-.5,h,'fir',mul(NEEDLE,.75+.35*rnd()))}}
   if(hsh(s,e+31)<(s>1740&&s<2180?.30:.09)){const u=s+rnd()*8,x=e*(11+rnd()*12),p=at0(u,x),z=kept(u,x)?null:free(p,1);if(z!==null&&gNear>abs(x)*.8){const h=9+rnd()*7;if(z+h<height0(u)+viewTop(u,e))broadleaf(p[0],p[1],z,h,rnd()<.6?0:1)}}
   // floor: ferns, tufts, a fallen branch now and then
   for(let i=0;i<5;i++){const u=s+rnd()*8,x=e*(7.7+rnd()**1.6*22),p=at0(u,x);if(kept(u,x))continue;const z=free(p);if(z===null)continue;if(w>.6&&rnd()<w)fern(p[0],p[1],z,.6+rnd()*1.1);else tuft(p[0],p[1],z,.7+rnd()*.9)}
  }}
 K.put();
 // the wood beyond: painted trees, two hundred metres deep, standing on the hill
 for(let i=0;i<13500;i++){let x=-1700+rnd()*2500,y=-520+rnd()*4600;if(i<7500){const p=at0(-200+rnd()*4700,(rnd()<.5?-1:1)*(46+300*rnd()**1.3));x=p[0];y=p[1]}const z=ground(x,y);if(gNear<44||z<2)continue;const open=gS>3010&&gE<260&&gE>-400;if(open&&gS<A.village-30){if(glade(x*.5,y*.5)<.64)continue}if(gS>A.village-30&&gE<70)continue;if(gS<400&&gNear<(gE>0&&(gS<120||gS>290)?58:100))continue;
  const h=open?9+rnd()*8:22+rnd()*26;if(gNear<140&&z+h>height0(gS)+viewTop(gS,gE))continue;
  if(gNear>430&&rnd()<.5)continue;if(i%60===0)K.put();FARS.push([x,y,z,h,open])}
 // the hills that close the view where the road comes out of the wood: trees where the eye really goes
 for(const s of [10,90,170,2620,2680,2735,2790,3030,3100])for(let i=0;i<900;i++){const o=at0(s),a=heading0(s)+(rnd()-.5)*1.15,d=130+820*rnd()**.8,x=o[0]+sin(a)*d,y=o[1]+cos(a)*d,z=ground(x,y);if(gNear<52||z<4||gS>3010&&gE<260&&gE>-400||gS<400&&gNear<(gE>0&&(gS<120||gS>290)?70:110))continue;const h=15+rnd()*17;if(gNear<140&&z+h>height0(gS)+viewTop(gS,gE))continue;FARS.push([x,y,z,h,false])}
}
const FARS=[];
// ----- the school stands in the redwoods (Sunday polish: the user's "stuck up in the redwoods"): the gold maples keep the avenue, its lawns and the
// field stay open, and from about 25 m behind the white rails, round the campus and over the hill behind Main it is redwood and Douglas fir -----
// The campus's flat ground (academy.js): campus X = 74.5 + y, Y = -5.8 - x, X -85 to 105, Y -78 to 58. The field: centred on at0(200, 66)
const campusOut=(x,y)=>{const X=74.5+y,Y=-5.8-x;return max(-85-X,X-105,-78-Y,Y-58)};   // metres outside the campus box (negative inside)
// how much of a wood stands at (x, y), 0 to 1: call it straight after ground(x, y) (it reads gS, gE, gNear)
function schoolWoodAt(x,y){if(gS>440)return 0;const fd=max(140-gS,gS-262,18-gE,gE-128);
 return sm(30,40,gNear)*sm(4,14,campusOut(x,y))*sm(4,14,fd)*sm(440,400,gS)}
function schoolWoods(){const seed0=seed;seed=5151;let n=0;
 K.group({to:900,far:1600},()=>{
  for(let x=-340;x<340;x+=7.5)for(let y=-340;y<580;y+=7.5){const px=x+(rnd()-.5)*5.5,py=y+(rnd()-.5)*5.5,z=ground(px,py),w=schoolWoodAt(px,py),r1=rnd(),r2=rnd(),r3=rnd();
   if(w<.6||z<.8||gNear<7.4)continue;
   const edge=min(gNear-32,campusOut(px,py)-8,max(140-gS,gS-262,18-gE,gE-128)-8);   // metres in from the open ground
   if(edge<30){   // the wall itself: whole redwoods, young firs between them
    if(r1<.72){redwood(px,py,z,32+r2*24,.5+r3**2*1.1,{lean:(rnd()-.5)*.6});if(++n%24===0)K.put()}
    else card(px,py,z-.5,7+r2*9,'fir',mul(NEEDLE,.75+.35*r3));
    if(edge<8&&r3<.5){const a=rnd()*TAU,q=[px+cos(a)*3.5,py+sin(a)*3.5];card(q[0],q[1],ground(q[0],q[1])-.5,5+rnd()*6,'fir',mul(NEEDLE,.75+.35*rnd()))}}
   else if(r1<.85)FARS.push([px,py,z,24+r2*26,false])}
  K.put()});
 seed=seed0}
function farWood(){const cells=new Map();for(const f of FARS){const k=floor(f[0]/120)*999+floor(f[1]/120);cells.has(k)||cells.set(k,[]);cells.get(k).push(f)}
 K.group({far:1500},()=>{for(const L of cells.values()){for(const [x,y,z,h,open] of L)card(x,y,z-1.4,h,rnd()<.6?'red':'fir',mul(open?[.95,1,.75]:NEEDLE,.72+.4*rnd()),true);K.put()}})}

// ----- the ground itself -----
function terrain(){
 const T=6,tiles=new Map(),V=new Map(),R=104;
 for(let s=-232;s<A.end-6;s+=4){const p=at0(s);for(let i=floor((p[0]-R)/T);i<=(p[0]+R)/T;i++)for(let j=floor((p[1]-R)/T);j<=(p[1]+R)/T;j++)if(hypot(i*T-p[0],j*T-p[1])<R)tiles.set(i*65536+j,[i,j])}
 const vtx=(i,j)=>{const k=i*65536+j;let v=V.get(k);if(!v){const x=i*T+(hsh(i,j)-.5)*2.4,y=j*T+(hsh(j,i)-.5)*2.4,z=ground(x,y);v=[x,y,z];const sw=schoolWoodAt(x,y);if(gNear<30)v[2]=min(z,carve(gS,gE,z));else v[2]-=3*sm(94,104,gNear);
   const w=max(sw,woodAt(gS)*(viewTop(gS,gE)<30&&gNear<60?.25:1)),op=1-w,g=glade(x,y);v.c=[sqrt(clamp(op*(gS>2555?1.1:.1)))*.9,sqrt(clamp(gS<440?mix(1.1,.01+.14*vn(x*.07,y*.07)**2,sw):mix(.35+.5*vn(x*.05,y*.05),.01+.14*vn(x*.07,y*.07)**2,w))),sqrt(mix(1.0,.74,w)),drift(x,y)*.95];if(gS>A.village-30)v.c=gNear<34?[.18,1.1,1,0]:[.62,.95,1,0];V.set(k,v)}return v};
 const N=(i,j)=>{const v=vtx(i,j);if(!v.N){const a=vtx(i-1,j),b=vtx(i+1,j),c=vtx(i,j-1),d=vtx(i,j+1);v.N=unit(cross(sub(b,a),sub(d,c)))}return v.N};
 const gr=new Map();for(const [i,j] of tiles.values()){const k=floor(i/10)*4096+floor(j/10);gr.has(k)||gr.set(k,[]);gr.get(k).push([i,j])}
 K.group({far:1200},()=>{for(const L of gr.values()){for(const [i,j] of L){const a=vtx(i,j),b=vtx(i+1,j),c=vtx(i+1,j+1),d=vtx(i,j+1);if(max(a[2],b[2],c[2],d[2])<-3)continue;K.q4(a,b,c,d,[0,0],[0,0],[0,0],[0,0],[a.c,b.c,c.c,d.c],10,[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)])}K.put()}});
 // beyond it: the mountain in larger pieces, tree tops and grass, down to the water
 const M=34,C=new Map(),cv=(i,j)=>{const k=i*4096+j;let v=C.get(k);if(!v){const x=i*M+(hsh(i,j+50)-.5)*14,y=j*M+(hsh(j,i+50)-.5)*14;let z=ground(x,y);const dn=gNear,op=gS>3010&&gE<420?1:0,sw=schoolWoodAt(x,y);z+=dn<150?-5*sm(98,78,dn):op||z<2?0:13*sm(170,300,dn)*sm(2,14,z)*(1+.5*vn(x*.03,y*.03));v=[x,y,z];v.c=[op,1-.9*sw,1,1];v.dn=dn;C.set(k,v)}return v};
 const cn=(i,j)=>{const v=cv(i,j);return v.N=v.N||unit(cross(sub(cv(i+1,j),cv(i-1,j)),sub(cv(i,j+1),cv(i,j-1))))};
 K.group({far:4000,flat:1},()=>{for(let a=-56;a<30;a+=8)for(let b=-24;b<120;b+=8){for(let i=a;i<a+8;i++)for(let j=b;j<b+8;j++){const p=[cv(i,j),cv(i+1,j),cv(i+1,j+1),cv(i,j+1)];if(max(...p.map(v=>v.dn))<78||max(...p.map(v=>v[2]))<-1.5)continue;K.q4(...p,[0,0],[0,0],[0,0],[0,0],p.map(v=>v.c),15,[cn(i,j),cn(i+1,j),cn(i+1,j+1),cn(i,j+1)])}K.put()}});
}
// landmarks that need the ground lower or flat near the road say so here
const CARVE=[];const carve=(s,x,z)=>{for(const f of CARVE)z=min(z,f(s,x,z));return z};

// ----- the road and its edges -----
const paved=s=>mix(6.2,7.9,sm(4362,4488,s)),lanes=s=>s<A.gate+4?0:mix(4.76,5.5,sm(4362,4488,s)),halfW=s=>s<40?5.2:mix(4.61,4.75,sm(4391,4497,s));
// damp where the trees keep the sun off
const damp=s=>table([[-340,0],[1660,0],[1738,.9],[1792,.3],[1873,.3],[1928,.9],[2020,.3],[2180,.15],[2270,.8],[2400,.5],[2450,0],[A.end,0]],s)[0];
const litter=s=>table([[-340,.16],[420,.14],[520,.05],[1700,.05],[1780,.22],[2080,.22],[2200,.05],[2600,.04],[2950,.03],[3050,0],[A.end,0]],s)[0];
function carriageway(from,to){
 for(let s=from;s<to;s+=2){if(s%48===0)K.put();if(s>=A.br0&&s<A.br1)continue;
  const b=s+2,w0=paved(s),w1=paved(b),n=6,C=(t,x)=>{const p=at0(t,x);return [sqrt(damp(t)),clamp(litter(t)+drift(p[0],p[1])),lanes(t)/4,1]};
  for(let i=0;i<n;i++){const f=-1+2*i/n,g=-1+2*(i+1)/n;K.q4(at0(s,f*w0),at0(s,g*w0),at0(b,g*w1),at0(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],[C(s,f*w0),C(s,g*w0),C(b,g*w1),C(b,f*w1)],1,[0,0,1])}}
 K.put()}
const WALL=[.98,.92,.80],CAP=[1.1,1.04,.92];
// low stone wall along the road, with a rough cap
function parapet(s0,s1,x,h=.8,w=.5,zb=-.5,c=WALL){
 const {q}=K,e=sign(x),a=abs(x),n=max(1,round((s1-s0)/2.5)),S=1.5;
 for(let i=0;i<n;i++){const s=mix(s0,s1,i/n),t=mix(s0,s1,(i+1)/n),j=h+(hsh(s,3)-.5)*.07,k=h+(hsh(t,3)-.5)*.07,o=mul(c,.9+.2*hsh(s,x));
  q(at0(s,x,j),at0(t,x,k),at0(t,x,zb),at0(s,x,zb),o,8,[s/S,-j/S,t/S,-zb/S]);q(at0(s,e*(a+w),j),at0(t,e*(a+w),k),at0(t,e*(a+w),zb),at0(s,e*(a+w),zb),o,8,[s/S,-j/S,t/S,-zb/S]);
  const c2=mul(CAP,.92+.16*hsh(i,s0)),g=.012;q(at0(s+g,e*(a-.07),j+.13),at0(t-g,e*(a-.07),k+.13),at0(t-g,e*(a+w+.07),k+.13),at0(s+g,e*(a+w+.07),j+.13),c2,8,[s/S,.1,t/S,.1+.64/S]);
  q(at0(s+g,e*(a-.07),j+.13),at0(t-g,e*(a-.07),k+.13),at0(t-g,e*(a-.07),k-.01),at0(s+g,e*(a-.07),j-.01),c2,8,[s/S,.02,t/S,.11]);q(at0(s+g,e*(a+w+.07),j+.13),at0(t-g,e*(a+w+.07),k+.13),at0(t-g,e*(a+w+.07),k-.01),at0(s+g,e*(a+w+.07),j-.01),c2,8,[s/S,.02,t/S,.11])}
 for(const s of [s0,s1])q(at0(s,x,h+.1),at0(s,e*(a+w),h+.1),at0(s,e*(a+w),zb),at0(s,x,zb),c,8,[0,-h/S,w/S,-zb/S])}
const STEEL=[.64,.66,.67],ASH=[.42,.43,.45];
// wooden posts with a steel strip: the parkway rail
function rail(s0,s1,x){const {q,post}=K,e=sign(x),a=abs(x);for(let s=s0;s<s1;s+=4){const t=min(s+4,s1);post(at0(s,e*(a+.22),-.5),at0(s,e*(a+.22),.78),.11,[.66,.55,.43],6,.105);
  for(const [z0,z1,d] of [[.40,.50,0],[.50,.62,.05],[.62,.72,0]]){q(at0(s,e*(a+(z0===.5?.05:0)),z1),at0(t,e*(a+(z0===.5?.05:0)),z1),at0(t,e*(a+(z0===.5?.05:0)),z0),at0(s,e*(a+(z0===.5?.05:0)),z0),STEEL,16)}
  q(at0(s,e*(a+.1),.72),at0(t,e*(a+.1),.72),at0(t,e*(a+.1),.40),at0(s,e*(a+.1),.40),ASH,16)}}
const tileUV=(i,j)=>[j*.125+.004,i/18+.002,(j+1)*.125-.004,(i+1)/18-.002],rowUV=i=>[.002,i/18+.002,.998,(i+1)/18-.002];   // 18 rows (fix-approaches: 16 and 17 the fingerpost at the fork, build.js)
function edges(){
 const walled=(s,e)=>WALLS.some(([a,b,x])=>s+4>a&&s<b&&x*e>0),bare=(s,e)=>s<A.gate+40||BARE.some(([a,b,d])=>s+4>a&&s<b&&(!d||d*e>0));
 for(let s=-228;s<A.end-8;s+=4){if(s%48===0)K.put();const b=s+4;
  for(const e of [-1,1]){if(s>=A.br0-4&&s<A.br1)continue;const w=paved(s),w2=paved(b),wd=woodAt(s),O=(t,d,z)=>{const p=at0(t,e*d);p[2]=min(ground(p[0],p[1]),p[2]+1.4)+z;return p};
   const c=[sqrt(clamp((1-wd)*(s>2555?1.1:.1)))*.9,sqrt(s<430?1.1:mix(.5,.06,wd)),sqrt(mix(1,.76,wd)),0],c0=[.25,.2,1,0];{const p=at0(s,e*9);c[3]=c0[3]=clamp(drift(p[0],p[1])+litter(s)*.8)}
   K.q4(at0(s,e*(w-.05),-.015),at0(b,e*(w2-.05),-.015),at0(b,e*(w2+1.2),-.07),at0(s,e*(w+1.2),-.07),[0,0],[0,0],[0,0],[0,0],[c0,c0,c,c],10,[0,0,1]);
   const m=O(s,11.5,.02),n=O(b,11.5,.02);K.q4(at0(s,e*(w+1.2),-.07),at0(b,e*(w2+1.2),-.07),n,m,[0,0],[0,0],[0,0],[0,0],c,10,unit(add([0,0,1.4],mul(cross(sub(n,m),sub(m,at0(s,e*(w+1.2)))),-.02*e))));
   if(!walled(s,e)&&!bare(s,e)&&(s>3000?e<0:1))rail(s,b,e*5.63);
   const turn=heading0(s+12)-heading0(s);if(s%12===0&&e*turn<-.11&&s>430&&s<A.village-60&&!(p=>GATES.near(p[0],p[1],9)||typeof CK!=='undefined'&&CK.near(p[0],p[1],9))(at0(s,e*6.3))){const z=walled(s,e)?1.05:.85,F=K.frame(s,e*(walled(s,e)?6.5:6.05));K.q(F(-.5,0,z+1),F(.5,0,z+1),F(.5,0,z),F(-.5,0,z),[1,1,1],6,tileUV(6,e>0?0:1));K.q(F(-.5,.03,z+1),F(.5,.03,z+1),F(.5,.03,z),F(-.5,.03,z),ASH,16);K.post(F(0,.07,-.5),F(0,.07,z+.95),.04,ASH,5)}
  }}
 K.put();for(const [a,b,x,h] of WALLS){parapet(a,b,x,h||.8);K.put()}
}
const WALLS=[[1172,1313,-5.75],[1197,1295,5.9,.62],[1464,1612,5.75],[1493,1582,-5.9,.62],[2433,2580,5.75],[2463,2552,-5.9,.62],[2586,2830,5.75],[2830,2889,-5.75],[2941,2963,-5.75],[2843,2932,5.9,.62],[3900,4333,-5.75]],BARE=[[4362,A.end,0],[A.br0-14,A.br1+14,0],[FORK0-10,FORK0+90,-1],[2885,2945,-1]];   // w3-coast: [2885..]: the wall and rail open for Aquarius's road at Hale Farm (CK.hale)   // fix-approaches: [FORK0..]: no rail across School Hill's mouth
