// ---------- THE RIVALRY: the farm country of Shore Road and Hale Farm (w4-boatyards, polish wave 4, 23 Dec 2026) ----------
// In Saturday's metres (at0), the land on the right (x > 0), the bay on the left. From the Cove up to Gull Point the road runs between the bay and the
// Hales' grazing: an old rock wall on the land side, field gates by the mailboxes, a hedge of coyote brush and bay, rock breaking through the grass,
// live oaks crowded into the folds and valley oaks alone on the slopes, blue gums in a windbreak across the fields, and by the red barn a concrete silo.
// The rail fence stays along the farm's frontage (meadow()); the bay side stays low, so the water is always there on the left going up.
const FARM_GATES=[[3240,0],[3797.5,0],[4061,0],[4237,0]];
function farmland(){const R={at:at0,heading:heading0,ground};if(typeof RURAL==='undefined')return;
 const lvl=(s,x,lim)=>{const p=at0(s,x);return abs(ground(p[0],p[1])-height0(s))<lim};
 const free=(s,x)=>!kept(s,x)&&!FARM_GATES.some(([g])=>abs(s-g)<3.2)&&abs(s-3449)>3.4;
 K.group({from:2560,to:4760,far:460},()=>{
  // the walls: the land side all the way from the village's last house to Gull Point; a short stretch on the bay side above the farm
  for(const [a,b,x] of [[3015,3440,9.6],[3605,3695,9.6],[3893,4345,9.6],[3620,3880,-9.8]]){RURAL.wall(R,a,b,x,{ok:(s,x)=>free(s,x)&&lvl(s,x,x<0?1.4:6)});K.put()}
  for(const [s] of FARM_GATES)RURAL.gate(R,s,9.6,{open:s===4061});
  // a silo beside the barn (meadow()), in the barn's own frame: beyond its south end
  {const o=at0(3465,52);o[2]=ground(o[0],o[1])+.4;const F=K.frameAt(o,heading0(3465)+PI/2+.3);RURAL.silo(F,11.2,5.5,2.5,13.5);RURAL.silo(F,11.0,-.6,1.7,9)}
 });
 K.group({from:2560,to:4760,far:520},()=>{for(const [a,b,x] of [[3060,3290,11.8],[3960,4190,11.8]]){RURAL.hedge(R,a,b,x,{ok:(s,x)=>free(s,x)&&lvl(s,x,7)});K.put()}});
 K.group({from:2300,to:4800,far:1100},()=>{
  for(let i=0;i<30;i++){const s=3000+RURAL.h1(i,81)*1340,x=18+RURAL.h1(i,82)**1.3*110,p=at0(s,x);if(kept(s,x))continue;const z=ground(p[0],p[1]);if(z<2)continue;
   RURAL.outcrop(R,p[0],p[1],1.0+RURAL.h1(i,83)*2.2);if(i%4===3)K.put()}
  for(let i=0;i<10;i++){const s=2650+RURAL.h1(i,84)*330,x=-(14+RURAL.h1(i,85)*40),p=at0(s,x);if(kept(s,x))continue;const z=ground(p[0],p[1]);if(z<1||z>height0(s)-1)continue;RURAL.outcrop(R,p[0],p[1],.8+RURAL.h1(i,86)*1.6)}
  K.put();
  // road-props 24 Dec: the scan is in Saturday's metres from its own line, but below Gull Point the road doubles back past these folds, and oaks stood
  // with their crowns over it (race 2078-2096). Skip any oak within 15 m of the road's middle anywhere; done at the planting, so the scan's draws don't change
  {const clr=TREES.roadClear(-20,4520,15),L=TREES.liveOak,V=TREES.valleyOak;TREES.liveOak=(x,y,z,r)=>{if(!clr(x,y))L(x,y,z,r)};TREES.valleyOak=(x,y,z,r)=>{if(!clr(x,y))V(x,y,z,r)};
   RURAL.oaks(R,3000,4350,1,18,150,{step:10,lone:.03,fold:.85,ok:(s,x)=>!kept(s,x)&&!(s>3420&&s<3520&&x<80)});TREES.liveOak=L;TREES.valleyOak=V}K.put();
  {const a=at0(3300,26),b=at0(3326,160);RURAL.windbreak(R,[[a[0],a[1]],[b[0],b[1]]],{h:16,cypress:1,every:5.5});K.put()}
  {const a=at0(3640,44),b=at0(3720,52),c=at0(3800,47);RURAL.windbreak(R,[[a[0],a[1]],[b[0],b[1]],[c[0],c[1]]],{h:25,every:7.5});K.put()}
 })}
