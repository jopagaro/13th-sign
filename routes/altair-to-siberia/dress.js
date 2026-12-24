// ---------- night-streets (23 Dec): the roadside of the drive to Siberia, dressed for 12:40 AM ----------
// The user, on the Friday night sheet (docs/polish/links/03b-fri-weather-aries-to-home.jpg): "the world and the road and everything needs tons of
// aesthetic work". What this file adds, with the drive's own kit (world.js q/ql/rbox/light, landmarks.js lot/fbox/shop/escape...):
//  - Kessler Street's life (../kessler-street.js KESSLER_DRESS, the same on Gemini and Going Home): nsKesslerDress draws its boxes here.
//  - the shore road from the pier shed's quay to Keep Up's ramp (s -9 to 800), which had only Keep Up's bare ground and walls beside it.
//  - Warehouse Row's loading docks and yards, and street furniture through Ramp Street, the Old Quarter and Broadway.
// docs/polish/done-night-streets.md lists it all.

// KESSLER.next sheds across the street run the other way on this road (lot() counts bays from the far end): the plan, read from this end,
// so the roller doors stand where Gemini and Going Home have them.
function nsPlanFrom(u0,u1,u1x,o){if(u1x!==u1)return o.plan;const n=o.n||max(2,round((u1-u0)/6.5)),P=o.plan;let s='';for(let i=0;i<n;i++)s+=P[(n-1-i)%P.length];return s}
// nightdress.js's pieces (NSD, ../aries/nightdress.js) drawn with this road's kit: a box in a frame L, quads, glows, bars, lamps, cars
function nsDriveApi(){
 const MAT={conc:16,wood:5,metal:0,plain:0};
 const nrm=(A,B,D)=>unit(cross(sub(B,A),sub(D,A)));
 const api={
  box(L,a0,a1,v0,v1,w0,w1,c,m='plain'){if(!PASS)return;const k=MAT[m]??0,A0=min(a0,a1),A1=max(a0,a1),V0=min(v0,v1),V1=max(v0,v1),P=(a,v,w)=>L(a,v,w),f=(A,B,C,D)=>ql(A,B,C,D,c,k,[0,0,1,1],nrm(A,B,D));
   f(P(A0,V0,w1),P(A1,V0,w1),P(A1,V0,w0),P(A0,V0,w0));f(P(A1,V1,w1),P(A0,V1,w1),P(A0,V1,w0),P(A1,V1,w0));f(P(A0,V1,w1),P(A0,V0,w1),P(A0,V0,w0),P(A0,V1,w0));
   f(P(A1,V0,w1),P(A1,V1,w1),P(A1,V1,w0),P(A1,V0,w0));f(P(A0,V1,w1),P(A1,V1,w1),P(A1,V0,w1),P(A0,V0,w1));if(w0>.6)f(P(A0,V0,w0),P(A1,V0,w0),P(A1,V1,w0),P(A0,V1,w0))},
  q(A,B,C,D,c,m='plain'){if(PASS)ql(A,B,C,D,c,MAT[m]??0,[0,0,1,1],nrm(A,B,D))},
  em(A,B,C,D,c){if(PASS)q(A,B,C,D,c,7)},
  post(A,B,r,c){lpost(A,B,r,c,r<.03?3:6)},
  lamp(p,c,reach,size=0){const m=max(c[0],c[1],c[2]);if(reach>0)light(p,mul(c,1/m),1,{i:m*.9,reach:reach/3.5,noGlow:1});if(size>0)glowX(p,size*.35,c)},
  car(p,h,kind,paint){if(PASS===1)props.push({kind,s:curS,m:mm(tr(p),rz(-h)),paint})},
  leaf(A,B,C,D,c){if(PASS)ql(A,B,C,D,c,0,[0,0,1,1],nrm(A,B,D))},
  water(A,B,C,D){if(PASS)q(A,B,C,D,[.05,.07,.11],12)},
  // the shore road's world x to this road's metre (s = x + 137.6 along it), for the chunk a piece goes in
  at(p){setS(clamp(p[0]+137.6,115,760))},
  far(p0,p1){const a=p0[0]+137.6,b=p1[0]+137.6;setS(clamp((a+b)/2,roadStart,roadEnd-1));cur=FAR(max(roadStart,min(a,b)-260),max(a,b)+260)}};
 return api}
// one 'dress' entry of KESSLER.next, from its boxes, with a lamp for each 8 m of lit panes so the light falls on the walk and the walls
function nsKesslerDress(nb){
 const [u0,u1,e]=nb,side=-e,S_=u=>DOOR+u,F=lot(side,S_(u0),S_(u1)),A=u=>side<0?u-u0:u1-u,B=KESSLER.nbBoxes(nb),buckets=new Map;
 for(const [k,a,b,v0,v1,z0,z1,c] of B){const a0=min(A(a),A(b)),a1=max(A(a),A(b));
  if(k==='g'){fglow(F,a0,a1,z0,z1,-v0+.005,c,7);const key=floor((a+b)/16),w=(a1-a0)*(z1-z0),L=buckets.get(key)||buckets.set(key,{a:0,v:0,z:0,c:[0,0,0],w:0}).get(key);
   L.a+=(a0+a1)/2*w;L.v+=v0*w;L.z+=(z0+z1)/2*w;L.c=add(L.c,mul(c,w));L.w+=w;continue}
  fbox(F,a0,a1,-v1,-v0,z0,z1,k==='b'?mul(c,.9):c,0)}
 for(const L of buckets.values()){if(L.w<.01)continue;const c=mul(L.c,1/L.w),m=max(c[0],c[1],c[2]);
  light(F.P(L.a/L.w,-L.v/L.w+.9,L.z/L.w),mul(c,1/m),1.6,{i:min(2.2,.6+L.w*.5),reach:min(9,3+L.w*1.2),noGlow:1})}
}
// everything this file adds, called from landmarks.js oneCity()
function nsDress(){
 NSD_SHORE.lay(nsDriveApi(),'drive');
 nsWarehouses();nsStreets();nsSiberiaLife();
 if(typeof scCity==='function')scCity();   // siberia-city: neon.js
}
// boxes in KESSLER's form ([kind,u0,u1,v0,v1,z0,z1,colour], u along, v in from the front) on a lot frame F; A maps u to F's a
function nsBoxesOn(F,A,B){for(const [k,a,b,v0,v1,z0,z1,c] of B){const a0=min(A(a),A(b)),a1=max(A(a),A(b));if(k==='g')fglow(F,a0,a1,z0,z1,-v0+.005,c,7);else fbox(F,a0,a1,-v1,-v0,z0,z1,c,0)}}
const nsItem=(it,a,b,o={})=>KESSLER_DRESS.boxes([a,b,1,'dress',{it,...o}]);
// ---- Warehouse Row and the docks (landmarks.js warehouseRow, canalStreet): the yards lit and used, the sheds' walls given escapes, lamps and paint
function nsWarehouses(){
 const IRON=[.06,.062,.07],WOOD=[.38,.28,.17],SOD=[1,.55,.2];
 // the yards in front of the sheds: [side, from, to, depth]
 const yards=[[1,3960,4016,34],[1,4044,4100,15],[-1,3912,3964,15],[-1,4044,4170,44],[1,4256,4322,40],[-1,DBM+30,3862,30]];
 yards.forEach(([e,s0,s1,dep],yi)=>{
  // sodium masts along the yard's front, their pools on the asphalt
  for(let s=s0+6;s<s1-3;s+=22){setS(s);const x=e*(kerb(s)+walk(s)+1.2),p=at(s,x,9);lpost(at(s,x,0),p,.11,[.3,.31,.32],6,.07);rbox(s-.15,s+.15,x-e*0,x+e*1.6,8.9,9.1,[.2,.2,.21]);
   const h=at(s,x+e*1.4,8.85);glowX(h,.32,[2.4,1.3,.45]);light(h,SOD,3,{i:2.6,reach:12})}
  // painted bays on the yard, wheel stops, pallets stacked by the sheds, a dumpster, oil drums
  if(PASS)for(let s=s0+3;s<s1-2;s+=3.2){setS(s);const X=kerb(s)+walk(s);for(const d of [3,dep*.5+2]){if(d+6>dep)continue;const a=at(s,e*(X+d),.16),b=at(s,e*(X+d+5.5),.16),n=mul(unit(sub(at(s+1,0),at(s,0))),.06);q(a,b,add(b,n),add(a,n),[.55,.55,.5],5)}}
  for(let k=0;k<3;k++){const s=mix(s0+5,s1-5,(k+.5)/3),X=kerb(s)+walk(s)+dep-2.4;setS(s);for(let j=0;j<5+(k+yi)%4;j++){const z=.16+j*.15;rbox(s-.6,s+.6,e*(X-.6),e*(X+.6),z,z+.13,mul(WOOD,.9+.2*((j*7+k)%3)/2))}}
  {const s=s0+(s1-s0)*.3,X=kerb(s)+walk(s)+dep*.6;setS(s);rbox(s-1,s+1,e*X,e*(X+1.6),.16,1.4,[.07,.2,.12]);rbox(s-1.05,s+1.05,e*(X-.05),e*(X+1.65),1.4,1.47,[.05,.13,.08])}
  {const s=s0+(s1-s0)*.75,X=kerb(s)+walk(s)+dep*.45;setS(s);for(const [ds,dx,c] of [[0,0,[.15,.25,.5]],[.65,.2,[.5,.12,.08]],[.2,.7,[.15,.25,.5]]])lpost(at(s+ds,e*(X+dx),.16),at(s+ds,e*(X+dx),1.05),.3,c,8)}
 });
 // razor wire over the yards' chain-link (landmarks.js fence): angled arms every 4 m, three strands
 for(const [e,s0,s1] of [[1,3960,4016],[-1,4044,4170],[1,4256,4322]])for(let s=s0;s<s1;s+=4){setS(s);const X=kerb(s)+walk(s)+.2,b=min(s1,s+4),Xb=kerb(b)+walk(b)+.2;
  lpost(at(s,e*X,2.6),at(s,e*(X-.45),3.1),.02,IRON,3);for(const [o,z] of [[0,2.75],[-.2,2.95],[-.4,3.1]]){let p=at(s,e*(X+o),z);for(let k=1;k<=5;k++){const t=k/5,q_=at(mix(s,b,t),e*(mix(X,Xb,t)+o),z+.07*sin(k*2.3+z*7));lpost(p,q_,.012,[.55,.57,.6],3);p=q_}}}
 // the sheds' walls: fire escapes with lit landings, wall-pack lamps, tags at hand height, a mural on the long cold store
 const walls=[[1,3906,3960,0,10],[-1,3964,4016,0,11],[1,4100,4148,0,7.5],[1,4198,4256,10,11],[-1,4176,4250,0,9],[-1,4250,4320,0,10],[1,3572,3622,0,9],[-1,3574,3628,0,10]];
 walls.forEach(([e,s0,s1,back,h],i)=>{const F=lot(e,s0,s1,back),L=F.len,A=u=>u;
  if(h>=9){const a=L*(.3+.4*((i*37)%10)/10);nsBoxesOn(F,A,nsItem('escape',a-3.5,a+3.5,{z:[4.4,7.3],seed:i}));light(F.P(a,1.5,5.5),[1,.72,.42],1.6,{i:1,reach:5,noGlow:1})}
  for(const t of [.18,.62])nsBoxesOn(F,A,nsItem('tag',L*t,L*t+3,{seed:i+3*(t>.5)}));
  if(i===4)nsBoxesOn(F,A,nsItem('mural',L*.5,L*.5+20))});
  // pass 2, to read at race-camera distance: two open dock bays per shed wall, lit deep inside, a leveller and bumpers, a sodium flood over each, a man at one
 walls.forEach(([e,s0,s1,back,h],i)=>{const F=lot(e,s0,s1,back),L=F.len;
  for(const [j,t] of [[0,.38],[1,.7]]){const a=L*t,w=3.6;
   fbox(F,a-w/2-.35,a+w/2+.35,0,.25,4.2,4.6,[.16,.16,.17],0);fbox(F,a-w/2-.35,a-w/2,0,.25,0,4.2,[.16,.16,.17],0);fbox(F,a+w/2,a+w/2+.35,0,.25,0,4.2,[.16,.16,.17],0);
   fglow(F,a-w/2,a+w/2,1.1,4.2,.02,[1.45,1.05,.55],7);fglow(F,a-w/2+.4,a-w/2+1.6,1.3,2.7,.03,[.25,.16,.08],7);fglow(F,a+.3,a+1.5,1.3,3.1,.03,[.22,.14,.07],7);
   fbox(F,a-w/2,a+w/2,.25,1.6,0,1.1,[.3,.3,.29],16);for(const u of [a-w/2+.3,a+w/2-.6])fbox(F,u,u+.3,.25,.5,.5,1,[.05,.05,.05],0);
   for(const u of [a-w/2,a+w/2-.12])fbox(F,u,u+.12,1.6,1.75,0,1.1,[.85,.7,.1],0);
   light(F.P(a,1.6,2.6),[1,.7,.36],2,{i:2,reach:9,noGlow:1});flood(F,a,5.4,[1,.6,.24],1.4);
   if(j===(i&1)){const s=F.s(a);man(i%3?'idle':'wait',s,lineX(s,e,back)-e*1.3,e>0?-PI/2:PI/2,['m1','m4','m6','m2'][i%4])}}});
 for(const s of [3990,4110,4270])steamAt(s,-1.35)
}
// ---- the furniture of the city streets: newspaper boxes, phone booths, meters, bus shelters, trees with uplights, overhead wires
function nsStreets(){
 const IRON=[.07,.072,.08];
 const walkOf=s=>kerb(s)+.55;
 // parking meters along the bays, a newspaper box pair and a phone booth at each block's corner, a shelter at the stops
 for(const [a,b,e] of BAYS)for(let s=a+3;s<b-2;s+=6.6){setS(s);meter(s,e*walkOf(s))}
 for(const s of [870,1046,1206,1298,2026,2112,2178,2250]){for(const e of [-1,1]){setS(s);const x=e*(kerb(s)+.7);
   rbox(s-.25,s+.25,x-.22,x+.22,.16,1.05,e>0?[.55,.08,.06]:[.1,.2,.55]);rbox(s+.35,s+.85,x-.22,x+.22,.16,1.05,[.75,.6,.1]);
   if(PASS){const p=at(s,x-e*.23,.8);q(add(at(s-.2,x-e*.23,.95),[0,0,0]),at(s+.2,x-e*.23,.95),at(s+.2,x-e*.23,.7),at(s-.2,x-e*.23,.7),[1.1,1.08,.95],7)}}}
 for(const [s,e] of [[1000,-1],[1260,1],[2072,1],[2230,-1]]){setS(s);const x=e*(kerb(s)+walk(s)-.9);for(const ds of [-.5,.5])for(const dx of [-.5,.5])lpost(at(s+ds,x+dx,.16),at(s+ds,x+dx,2.35),.03,[.5,.52,.55],4);
  rbox(s-.55,s+.55,x-.55,x+.55,2.35,2.45,[.5,.52,.55]);if(PASS){q(at(s-.5,x-e*.56,2.3),at(s+.5,x-e*.56,2.3),at(s+.5,x-e*.56,1.95),at(s-.5,x-e*.56,1.95),[1.3,1.45,1.6],7);light(at(s,x-e*1,1.6),[.8,.9,1],1,{i:.9,reach:3.5,noGlow:1})}}
 for(const [s,e] of [[1150,1],[2140,-1]]){setS(s);const x=e*(kerb(s)+walk(s)-1.4);for(const ds of [-2,2])lpost(at(s+ds,x,.16),at(s+ds,x,2.6),.04,[.3,.32,.34],5);rbox(s-2.2,s+2.2,x-.9,x+.9,2.6,2.72,[.3,.32,.34]);
  if(PASS){const g=e*(.85);q(at(s-1.9,x+g,2.4),at(s+1.9,x+g,2.4),at(s+1.9,x+g,.5),at(s-1.9,x+g,.5),[.9,.95,1],7);q(at(s-1.9,x+g*.95,2.35),at(s-.1,x+g*.95,2.35),at(s-.1,x+g*.95,.6),at(s-1.9,x+g*.95,.6),[1.6,1.2,.6],22,SG.posters)}
  rbox(s-1.6,s+1.6,x+e*.2,x+e*.6,.45,.55,[.25,.2,.15]);light(at(s,x,2.3),[.85,.92,1],1,{i:1.4,reach:5,noGlow:1})}
 // overhead wires: a pair of wooden poles across each cross street of Ramp Street and Broadway, wires sagging over the road
 for(const s of [1088,1112,2002,2118,2142]){setS(s);const w=kerb(s)+.4;for(const e of [-1,1])lpost(at(s,e*w,.16),at(s,e*w,8.6),.13,[.22,.17,.12],6,.1);
  for(const z of [8.2,7.6,7.1]){let p=at(s,-w,z);for(let k=1;k<=10;k++){const t=k/10,q_=at(s+.3*t,mix(-w,w,t),z-.9*4*t*(1-t));lpost(p,q_,.012,[.05,.05,.05],3);p=q_}}}
}
// ---- Kessler Street at 12:45: smokers along the wall, the hot-dog man at his cart, steam from the grates, the bodega's man in his door
function nsSiberiaLife(){const D=DOOR,X=s=>lineX(s,-1),Y=s=>lineX(s,1);
 man('idle',D-6.5,X(D-6.5)+.55,PI/2+.4,'m4');man('talk',D-15.5,X(D-15.5)+.6,PI/2-.2,'w3');man('tell',D-16.6,X(D-16.6)+.65,PI/2+2.6,'m2');man('wait',D+18.5,X(D+18.5)+.6,PI/2,'m7');
 man('idle',D+12.05,Y(D+12.05)-1.8,PI/2,'m6');man('wait',D+10.6,Y(D+10.6)-2.3,PI/2-.3,'w5');man('idle',D+22.3,Y(D+22.3)-.6,-PI/2,'m1');
 for(const u of [-9,24,40])steamAt(D+u,u>0?2.2:-2.2,[.55,.52,.5]);
}
