// ---------- AQUARIUS: the rest of the road. The light-industrial strip at the foot of the mountain and the docks beyond it, the turnout with the view, ----------
// the summit, and the signs on the way up. The garage is in garage.js, the Cove in cove.js, the woods and the edges in land.js.
const SHED=[[.92,.92,.90],[.78,.80,.82],[.86,.83,.76],[.70,.74,.78],[.95,.93,.88]];
function signBoard(s,x,row,w=1.6,h=.62,z=1.6){const F=K.frame(s,x);for(const u of [-w*.7,w*.7])K.post(F(u,.06,-.6),F(u,.06,z+h),.05,ASH,5);K.q(F(-w,-.04,z+h),F(w,-.04,z+h),F(w,-.04,z),F(-w,-.04,z),[1,1,1],6,rowUV(row));K.q(F(-w,.02,z+h),F(w,.02,z+h),F(w,.02,z),F(-w,.02,z),ASH,16)}
// a shed of ribbed sheet with a shallow roof, side on to the road at (s, x)
function shed(s,x,w,d,h,c,dr=1){const {q,box}=K,o=at(s,x);o[2]=height(s)-.3;const F=K.frameAt(o,heading(s)+(x<0?-PI/2:PI/2));
 box(F,-w/2,0,-2.2,w/2,d,h,c,13,1.5,[.6,.62,.64],16);q(F(-w/2-.3,-.3,h+.05),F(w/2+.3,-.3,h+.05),F(w/2+.3,d/2,h+.9),F(-w/2-.3,d/2,h+.9),[.62,.64,.66],16);q(F(w/2+.3,d+.3,h+.05),F(-w/2-.3,d+.3,h+.05),F(-w/2-.3,d/2,h+.9),F(w/2+.3,d/2,h+.9),[.62,.64,.66],16);
 for(const e of [-1,1])K.tri(F(e*w/2,0,h),F(e*w/2,d,h),F(e*w/2,d/2,h+.85),[0,h],[d,h],[d/2,h+.85],c,13);
 if(dr){const n=max(1,floor(w/9));for(let i=0;i<n;i++){const u=-w/2+(i+.5)*w/n;box(F,u-2,-.06,0,u+2,0,3.8,[.55,.57,.6],13,1);box(F,u-2.15,-.1,3.8,u+2.15,0,4.0,[.3,.3,.32],16)}box(F,w/2-2.2,-.06,0,w/2-1.2,0,2.1,[.4,.45,.5],16)}}
function industry(){
 K.group({to:900,far:1100},()=>{
  // along the street up from the corner: sheds both sides, a yard of pallets, a lamp now and then
  let i=0;for(const [s,x,w,d,h] of [[-680,-18,26,22,7],[-640,22,34,26,8],[-600,-16,18,18,6],[-560,20,22,20,7],[-520,-20,40,28,9],[-462,24,30,22,8],[-420,-17,22,16,6],[-380,19,18,16,6.5],[-212,14,30,20,7.5],[-176,13,26,20,7],[-110,13,40,24,8.5],[-40,13,30,20,7],[-10,-16,20,14,6]]){shed(s,x,w,d,h,SHED[i++%5]);if(i%3===0)K.put()}
  K.put();
  for(let s=-690;s<240;s+=34){const p=at(s,s<-300?8.6:9.2);K.post(add(p,[0,0,-.4]),add(p,[0,0,8.5]),.11,ASH,6,.08,16);const t=add(p,[0,0,8.5]);K.post(t,at(s,s<-300?6.6:7.2,8.6),.05,ASH,4,.05,16)}
  // a parked van and a pickup outside the sheds; a forklift by the pallets
  for(let k=0;k<6;k++){const s=-650+k*58,x=k%2?11:-11,F=K.frame(s,x);K.box(F,-.4,-.6,0,.4,.6,.14,[.6,.48,.32],11,.6);K.box(F,-.4,-.6,.15,.4,.6,.28,[.66,.53,.36],11,.6);if(k%2)K.box(F,-.4,-.6,.3,.4,.6,.44,[.6,.48,.32],11,.6)}
  K.put();
  signBoard(-330,7.6,5,2.2,.62,2.2);
 });
 // the docks beyond the sheds: the water of the channel, two cranes, stacks of containers
 K.group({far:4000,flat:0},()=>{
  const o=at(-460,0),W=(x,y,z=0)=>[o[0]+x,o[1]+y,z+DOCKZ];
  for(let y=-900;y<900;y+=60)for(let x=240;x<1400;x+=60)K.q4(W(x,y+60),W(x+60,y+60),W(x+60,y),W(x,y),[0,0],[0,0],[0,0],[0,0],[[.6,1,1,1],[.6,1,1,1],[.6,1,1,1],[.6,1,1,1]],14,[0,0,1]);
  K.put();
  // the quay edge and its apron
  for(let y=-900;y<900;y+=10){K.q(W(160,y+10,2),W(240,y+10,2),W(240,y,2),W(160,y,2),[.66,.66,.64],21,[0,0,4,1],[0,0,1]);K.q(W(240,y,2),W(240,y+10,2),W(240,y+10,-3),W(240,y,-3),[.5,.5,.48],8)}
  K.put();
  const col=[[.75,.22,.16],[.18,.36,.55],[.85,.62,.2],[.25,.45,.3],[.82,.82,.80],[.55,.25,.2]];
  for(let k=0;k<70;k++){const x=168+floor(k/14)*13,y=-300+(k%14)*12.5,n=1+floor(hsh(k,3)*3);for(let j=0;j<n;j++){const F=K.frameAt(W(x,y,2),0);K.box(F,-1.25,-6,j*2.6,1.25,6,j*2.6+2.55,col[floor(hsh(k,j+5)*6)],13,1)}if(k%14===13)K.put()}
  for(const y of [-160,120]){const F=K.frameAt(W(238,y,2),0);for(const [u,v] of [[-8,-6],[-8,6],[8,-6],[8,6]])K.post(F(u,v,0),F(u*.8,v,34),.6,[.9,.32,.18],6,.5,16);K.box(F,-10,-7,33,10,7,36,[.9,.32,.18],16);K.box(F,-12,-1.5,36,48,1.5,39,[.9,.32,.18],16);K.box(F,-8,-3,39,0,3,43,[.85,.85,.82],16)}
  K.put();
 })}
// the turnout on the open ridge, with the whole bay to the right, and the summit
function heights(){
 K.group({from:1800,to:6000,far:900},()=>{
  // the turnout: gravel beside the road, a low wall at its edge (land.js WALLS), a sign before it
  for(let s=A.view-60;s<A.view+60;s+=4){const w=s<A.view-40||s>A.view+40?sm(A.view-60,A.view-40,s)*(1-sm(A.view+40,A.view+60,s)):1;K.q(at(s,5.4,-.02),at(s+4,5.4,-.02),at(s+4,5.4+w*4.6,-.04),at(s,5.4+w*4.6,-.04),[.70,.66,.58],21,[s/4,0,(s+4)/4,1],[0,0,1])}
  signBoard(A.view-120,7.4,3);
  // the summit: a lay-by on the right, a gravel turning place, the sign with the height, and the radio mast on the knoll
  for(let s=A.fin+10;s<A.fin+120;s+=4){const w=sm(A.fin+10,A.fin+30,s)*(1-sm(A.fin+95,A.fin+120,s));K.q(at(s,5.4,-.02),at(s+4,5.4,-.02),at(s+4,5.4+w*9,-.05),at(s,5.4+w*9,-.05),[.70,.66,.58],21,[s/4,0,(s+4)/4,2],[0,0,1])}
  signBoard(A.fin-6,7.6,4,1.9,.62,1.7);
  {const p=at(A.fin+70,46);p[2]=ground(p[0],p[1])-.5;const F=K.frameAt(p,.3);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])K.post(F(a*2.2,b*2.2,0),F(a*.25,b*.25,38),.09,ASH,4,.06,16);
   for(let h=4;h<38;h+=4){const k=2.2*(1-h/40);for(const [a,b,c,d] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])K.post(F(a*k,b*k,h),F(c*k,d*k,h),.04,h%8?ASH:[1.2,.3,.25],4,.04,16)}
   K.box(F,-1.6,-1.2,-.3,1.6,1.2,2.4,[.82,.82,.80],13,1);K.post(F(0,0,38),F(0,0,41),.08,[1.2,.3,.25],6,.04,16)}
  // a cattle grid and a gate post at the top, the road beyond going down among oaks
  for(let i=0;i<14;i++){const x=-4.4+i*.68;K.q(at(A.fin+140,x,.03),at(A.fin+140,x+.08,.03),at(A.fin+142.4,x+.08,.03),at(A.fin+142.4,x,.03),[.4,.4,.42],16,[0,0,1,1],[0,0,1])}
  for(const e of [-1,1])K.post(at(A.fin+141,e*6,-.4),at(A.fin+141,e*6,1.3),.12,[.85,.72,.56],6)
 })}
