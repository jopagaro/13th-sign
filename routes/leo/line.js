// ---------- LEO: the race's own line, laid over Keep Up's road ----------
// Two lines, as in Scorpio. Keep Up's (ku.js: kAt, kHeading, kHeight; its metres are called ku here) is the one every borrowed piece of the city,
// the bridge and Harbour Heights is built along. Leo's (metres s from the grid) runs over it:
//   s < LN.a        out: from the street beside the square in front of City Hall (ku 8470 at s = 0) down Union Street and Meridian Street,
//                   the waterfront and the ramp, over the Ascension Bridge the other way, to Harbour Heights (ku falls)
//   LN.a .. LN.b    once round the island at the top, where Keep Up's lay-by is (places.js), anticlockwise: the island on the left
//   LN.b ..         back: over the bridge again, downtown, past the square on the other side, to Altair (ku rises)
// On the bridge and its ramps each way keeps to its own side of the road (3.7 m right of the middle); downtown the whole street is theirs.
// While KU is 1 (Keep Up's pieces being built, and Keep Up's drawing each frame), at(), heading() and height() read Keep Up's line; otherwise Leo's.
const LN={k0:8470,kt:4807,fin:8770,stop:8902};
const latAt=ku=>3.7*(1-sm(6250,6620,ku));
const roadStart=-140,LT=[],LH=[],LK=[],LXk=[],LDIR=[];
{
 // the way round the island: a bend right into the lay-by, round to the left at 10.5 m, a little right to come out in the far lane (README)
 const loopPts=l3=>{const a1=.6,l1=8,a2=.2,R=10.5,l2=R*(PI+a1+a2),L=l1+l2+l3,N=round(L*4),P=[[0,0]];let x=0,y=0;
  const hd=t=>-a1*sm(0,l1,t)+(PI+a1+a2)*sm(l1,l1+l2,t)-a2*sm(l1+l2,L,t);
  for(let i=0;i<N;i++){const h=hd((i+.5)*L/N);x+=-sin(h)*L/N;y+=cos(h)*L/N;P.push([x,y])}return P};
 // x: to the right of a car on its way up, y: on up. It ends in the other lane, 7.4 m to the left, the way back down
 let lo=3,hi=16;for(let i=0;i<30;i++){const m=(lo+hi)/2,e=loopPts(m).at(-1)[0];if(e<-7.4)lo=m;else hi=m}
 const LP=loopPts((lo+hi)/2),end=LP.at(-1),err=-7.4-end[0];LP.forEach((p,i)=>p[0]+=err*i/(LP.length-1));
 const kt2=LN.kt-end[1];LN.kt2=kt2;
 // dense points: [x, y, z, ku, ku x, way]
 const D=[],kpt=(ku,kx,w)=>{const p=kAt(ku,kx);D.push([p[0],p[1],kHeight(ku),ku,kx,w])};
 for(let ku=LN.k0-roadStart;ku>LN.kt;ku-=.5)kpt(ku,-latAt(ku),-1);
 {const o=kAt(LN.kt,-latAt(LN.kt)),h=kHeading(LN.kt)+PI,f=[sin(h),cos(h)],rt=[cos(h),-sin(h)];
  for(let i=0;i<LP.length;i++){const [x,y]=LP[i],w=[o[0]+rt[0]*x+f[0]*y,o[1]+rt[1]*x+f[1]*y],ku=LN.kt-y;D.push([w[0],w[1],kHeight(ku),ku,-latAt(LN.kt)-x,0])}}
 for(let ku=kt2+.5;ku<LN.stop+180;ku+=.5)kpt(ku,latAt(ku),1);
 // every metre along it
 let acc=0;const put=(a,b,q)=>{LT.push([mix(a[0],b[0],q),mix(a[1],b[1],q),mix(a[2],b[2],q)]);LK.push(mix(a[3],b[3],q));LXk.push(mix(a[4],b[4],q));LDIR.push(q<.5?a[5]:b[5])};
 put(D[0],D[0],0);let want=1;
 for(let i=1;i<D.length;i++){const a=D[i-1],b=D[i],d=hypot(b[0]-a[0],b[1]-a[1]);while(acc+d>=want){put(a,b,(want-acc)/d);want++}acc+=d}
 for(let i=0;i<LT.length-1;i++)LH.push(atan2(LT[i+1][0]-LT[i][0],LT[i+1][1]-LT[i][1]));LH.push(LH.at(-1));
 for(let i=1;i<LH.length;i++){while(LH[i]-LH[i-1]>PI)LH[i]-=TAU;while(LH[i]-LH[i-1]<-PI)LH[i]+=TAU}
 // where the way round begins and ends, in Leo's metres
 LN.a=LDIR.indexOf(0)+roadStart;LN.b=LDIR.lastIndexOf(0)+roadStart+1;
}
const track=LT;
const idxL=s=>clamp(s-roadStart,0,LT.length-1.001);
function kuOf(s){const u=idxL(s),i=floor(u);return mix(LK[i],LK[i+1],u-i)}
function wayOf(s){return LDIR[round(idxL(s))]}
const finish=LK.findIndex((k,i)=>LDIR[i]>0&&k>=LN.fin)+roadStart,roadEnd=roadStart+LT.length-2;
function heading(s){if(KU)return kHeading(s);const u=idxL(s),i=floor(u);return mix(LH[i],LH[min(i+1,LH.length-1)],u-i)}
function height(s){if(KU)return kHeight(s);const u=idxL(s),i=floor(u);return mix(LT[i][2],LT[i+1][2],u-i)}
function at(s,x=0,z=0){if(KU)return kAt(s,x,z);const u=idxL(s),i=floor(u),a=LT[i],b=LT[i+1],q=u-i,h=mix(LH[i],LH[min(i+1,LH.length-1)],q);
 return [mix(a[0],b[0],q)+x*cos(h),mix(a[1],b[1],q)-x*sin(h),mix(a[2],b[2],q)+z]}
const surface=(s,x,yaw)=>mm(tr(at(s,x)),mm(rz(-heading(s)-yaw),rx(atan((height(s+1)-height(s-1))*.5))));
const wrapA=a=>atan2(sin(a),cos(a));
// a point of Leo's line (s, x across it, yaw against it) as Keep Up's metres: ku, x across Keep Up's road, yaw against it and the way it goes (1 or -1)
function toKU(s,x,yaw){const was=KU;KU=0;const p=at(s,x),h=heading(s)+yaw;KU=was;const k=kProject(p,kuOf(s)),dh=wrapA(h-kHeading(k.s)),back=abs(dh)>PI/2;
 return {s:k.s,x:k.x,yaw:back?wrapA(dh-PI):dh,dir:back?-1:1}}
// the drivable half width, for the middle of the car: downtown the street (to the parked cars), on the bridge and its ramps the car's own side,
// round the island its lane; outside Altair the parking lane on the right as well
function halfLeo(s){const k=kuOf(s),w=wayOf(s);
 const own=mix(5.6,3.0,1-sm(6250,6620,k)),near=sm(LN.a-30,LN.a-6,s)*(1-sm(LN.b+6,LN.b+30,s));
 return mix(own,2.6,near)+(w>0?2.9*sm(8862,8870,k):0)}
