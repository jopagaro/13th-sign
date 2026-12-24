// How the other three ride, what the bike earns for riding close, and the order on the result card.
// Everything goes through the kit's own opponent step: each racer gets live `pace` and `lane` values in place of fixed ones.
// share: part of the tyres' limit used in a bend   brake: how late (m/s²)   top: m/s   acc: pull   line: how much of the racing line   m: overall
const RIDERS={
 // Gemma: smooth. Opens every bend out and carries speed through it, sits in a slipstream and steps out late. The one a fast player has to beat:
 // `match` is her share of the bike's pace for the player's own share; `duel` is the places changing hands, metres ahead of the player along the lap.
 Gemma:{match:[[.70,.74],[.83,.822],[.90,.892],[.95,.905],[1.06,.94]],duel:[[0,8],[500,-5],[950,7],[1500,-6],[2100,7],[2650,-5],[3000,5],[3250,-4]],free:3250,
  share:.86,brake:8.6,top:57,acc:1.12,line:1,bias:0,m:.935},
 // Aria: twelve cylinders' worth of straight, but a car among bikes. Brakes early, holds the middle of the road, leaves the inside open.
 Aria:{share:.745,brake:8,top:64,acc:1.16,line:.35,bias:-.5,m:.982},
 // Theo: first off the line, changes his mind about his line all the time, brakes too late and runs wide two or three times a lap.
 Theo:{share:.90,brake:11.5,top:58.5,acc:1.2,line:.6,bias:0,m:.898}
};
const rideData=(()=>{
 const N=finish+320,k=new Float32Array(N),line=new Float32Array(N);for(let i=0;i<N;i++)k[i]=(heading(i+3)-heading(i-3))/6;
 const blur=sg=>{const o=new Float32Array(N),R=Math.ceil(sg*2.5);let W=0;const w=[];for(let j=-R;j<=R;j++){const g=exp(-j*j/(2*sg*sg));w.push(g);W+=g}for(let i=0;i<N;i++){let a=0;for(let j=-R;j<=R;j++)a+=w[j+R]*k[min(N-1,max(0,i+j))];o[i]=a/W}return o};
 const a=blur(11),b=blur(44);for(let i=0;i<N;i++)line[i]=clamp(230*a[i]-300*b[i],-3.4,3.4);
 const speeds=(share,brake,top)=>{const v=new Float32Array(N);for(let i=N-1;i>=0;i--){v[i]=min(top,share*sqrt(30/max(1e-4,abs(k[i]))));if(i<N-1)v[i]=min(v[i],sqrt(v[i+1]*v[i+1]+2*brake))}return v};
 for(const c of Object.values(RIDERS))c.v=speeds(c.share,c.brake,c.top);
 RIDERS.Gemma.fast=speeds(.88,9,65);   // with her own boost, which she only needs against somebody quick
 return {k,line,ref:speeds(.86,8.6,57),bends:bends.filter(([a,b,d])=>abs(d)>40)}})();
const along=(T,x)=>{let i=0;while(i<T.length-2&&x>T[i+1][0])i++;const a=T[i],b=T[i+1];return mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0])))};
const FINE=[2412,2462];   // Theo's wobble: the back steps out, he saves it
const rideAt=(a,s)=>a[clamp(floor(s),0,a.length-1)];
const wide=o=>o.k==='car'?2.5:2;   // metres between the player's middle and theirs when they are side by side
const edge=o=>halfW(o.s)-(o.k==='car'?.95:.7);
// the width of the other rivals who are beside this one and nearer to the car: they need their strip too
const between=(r,o,e)=>{let w=0;for(const f of r.o)if(f!==o&&abs(f.s-o.s)<8&&(f.x-e.x)*(o.x-e.x)>0&&abs(f.x-e.x)<abs(o.x-e.x))w+=2*KD[f.k][1]+.25;return w};
// A car in the way is seen in good time: round it on the freer side, filter through a narrow gap, or drop in behind the player and go when the road is clear.
function seeTraffic(r,o,x){
 o.dodge=0;o.wall=null;
 for(const e of r.tr){const q=e.s-o.s,close=o.v-e.v,own=KD[o.k][1]+KD.traffic[1],touch=own+between(r,o,e);
  if(e.wait||q<-6||q>clamp(close*3.2,30,190))continue;
  if(abs(o.x-e.x)>own+.1){o.round=e;o.way=sign(o.x-e.x);if(q<150)o.wall=[e.x+o.way*(own+.12),o.way]}   // already clear on this side: stay on it
  if(abs(x-e.x)>touch+.45&&abs(o.x-e.x)>touch+.45&&(x-e.x)*(o.x-e.x)>0)continue;
  const lim=edge(o),near=abs(r.s-o.s)<4.8;let to=null;o.dodge=1;
  for(const w of [touch+.45,touch+.12]){let best=99;
   for(let t=-lim;t<=lim;t+=.2){if(abs(t-e.x)<w||o.round===e&&q<80&&(t-e.x)*o.way<0||near&&(abs(t-r.x)<wide(o)-.4||(t-r.x)*(o.x-r.x)<0)||r.tr.some(f=>f!==e&&!f.wait&&f.s-o.s>-6&&f.s-o.s<60&&abs(t-f.x)<w))continue;
    const c=abs(t-x)+.6*abs(t-o.x)+((t-e.x)*(o.x-e.x)<0&&q<12?4:0);if(c<best)best=c,to=t}
   if(to!==null)break}
  if(to!==null){x=to;o.round=e;o.way=sign(to-e.x);const room=q-KD[o.k][0]-KD.traffic[0]-3;
   if(e.dir>0&&abs(o.x-e.x)<own+.2&&abs(to-o.x)/2.6>room/max(1,close))o.hold=min(o.hold,sqrt(max(0,16*room))+max(0,e.v))}
  else{if(o.round!==e){o.round=e;o.way=sign(o.x-e.x)||1;if(abs(e.x+o.way*own)>lim)o.way=-o.way}
   const room=q-KD[o.k][0]-KD.traffic[0]-3;o.hold=min(o.hold,e.dir>0?sqrt(max(0,16*room))+max(0,e.v):max(8,r.v-9));x=clamp(e.x+o.way*(touch+.2),-lim,lim)}
  if(q<150)o.wall=[e.x+o.way*(own+.12),o.way]}
 return x}
// Nobody leans on the player: side by side they keep their own strip of road, and when it gets narrow they are the one to lift.
function leaveRoom(r,o,x){
 const q=o.s-r.s,g=wide(o),close=o.v-r.v;if(r.end||q>9||q<-clamp(close*2.2,26,110))return x;
 if(r.v<9&&r.time>4&&q<3){ // the player is down or only just up again (always on the centre line): round both places
  const a=min(0,r.x)-g,b=max(0,r.x)+g,L=edge(o),left=a>=-L,right=b<=L;if(x>a&&x<b||o.x>a&&o.x<b)x=left&&(!right||abs(o.x-a)<abs(o.x-b))?a:min(L,b);
  o.past=x;return x}
 const px=r.x+clamp(r.vel,-3,3)*.25,lim=edge(o),gap=abs(o.x-px),side=(gap>.3?o.x>px:px<0)?1:-1;
 if(q>4.2&&(gap<g||o.dodge))return x;                               // ahead: hold the line, the player chooses a side
 if(q<-4.2){if(abs(x-px)>=g&&gap>=g-.2)return x;                     // a clear way past
  let t=px+side*g;if(abs(t)>lim)t=px-side*g;
  if(!o.dodge&&abs(t)<=lim)x=t;
  if(gap<g-.3&&-q-5<(g-gap)/2.4*max(0,close)+3)o.hold=min(o.hold,max(4,r.v+max(-3,(-q-5.5)*.9)));return x}
 const t=side>0?max(x,px+g):min(x,px-g),k=[8,30,55].map(d=>rideAt(rideData.k,o.s+d)).find(k=>abs(k)>.008)||0;
 if(side*k<0&&q<3.8)o.hold=min(o.hold,max(6,r.v-5));      // outside of a bend: the player will need the road on the way out
 if(abs(t)>lim+.15&&q<3)o.hold=min(o.hold,max(5,r.v-5));
 return clamp(t,-lim,lim)}
// the last half metre: quicker hands than the kit gives them
function shiftOver(r,o,h){
 if(r.end||r.time<1)return;const lim=edge(o);let go=0;
 const q=o.s-r.s,g=wide(o)-.15,dx=o.x-r.x;if(abs(q)<4.2&&abs(dx)<g)go=(dx<0?-1:1)*min(4.5,(g-abs(dx))*7);
 if(r.v<9&&r.time>4&&q<3&&q>-45&&o.past!==undefined)go=clamp((o.past-o.x)*4,-7,7);else o.past=undefined;
 for(const e of r.tr){const d=e.s-o.s,c=o.v-e.v,w=KD[o.k][1]+KD.traffic[1]+.12+between(r,o,e),ex=o.x-e.x;if(e.wait||d<-5||d>5+max(0,c)*.6||abs(ex)>=w)continue;
  if(abs(ex)<KD[o.k][1]+KD.traffic[1]+.06&&d>0)e.x=clamp(e.x-(ex<0?-1:1)*3.4*h,-halfW(e.s)+1.05,halfW(e.s)-1.05);   // and whoever is driving it pulls over too
  let k=o.round===e&&c>0&&d>4?o.way:ex<0?-1:1;if(abs(e.x+k*w)>lim)k=-k;go=k*min(8,abs(e.x+k*w-o.x)*9)}
 o.x=clamp(o.x+go*h,-lim,lim)}
function liven(r){
 const rnd=testing?(()=>{let q=5;return ()=>(q=q*16807%2147483647)/2147483647})():Math.random;
 r.form=.93;r.note='';r.noteT=-9;
 r.o.forEach((o,i)=>{const d=o.d,c=RIDERS[d.name];if(!c)return;
  o.c=c;o.seed=rnd()*9;o.dart=0;o.dartAt=0;o.was=o.s-r.s;
  // Theo's mistakes: bends he arrives at too fast. Never the first and never the last.
  o.err=[];if(d.name==='Theo'){const B=rideData.bends.slice(1,-1);while(o.err.length<2+(rnd()<.4)){const b=B[floor(rnd()*B.length)];if(!o.err.includes(b)&&!o.err.some(e=>abs(e[0]-b[0])<150))o.err.push(b)}}
  else if(d.name==='Aria'&&rnd()<.5)o.err.push(rideData.bends[4+floor(rnd()*3)]);
  o.d=Object.create(d,{amp:{value:0},near:{value:0},   // leaveRoom does this job
   pace:{get(){
    const s=o.s,gap=s-r.s,bc=(heading(s+16)-heading(s-2))/18;let v=rideAt(c.v,s+o.v*.05);
    // they ride to the player's level, about half way, and ease or press a little with the distance; the last 600 m are straight riding
    const honest=1-.65*sm(finish-900,finish-500,s);
    if(c.match){ // up to `free` the two of them change places, never by more than 6 % of her pace; after it each rides alone and the better one wins
     const quick=sm(.86,.93,r.form),own=1-sm(c.free-200,c.free+150,s),lead=along(c.duel,r.s);
     v=mix(v,rideAt(c.fast,s+o.v*.05),quick*(.35+.65*own));
     v*=mix(along(c.match,r.form),r.form,quick*own)*(1+mix(honest*(-.17*sm(12,85,gap)+.10*sm(8,70,-gap)),.06*own*clamp((lead-gap)/14,-1,1),quick)-.26*sm(130,420,gap))
    }else v*=c.m*(mix(1,r.form,.75)+.56*max(0,r.form-.87))*(1+honest*(-.17*sm(12,85,gap)+.10*sm(8,70,-gap))-.26*sm(130,420,gap));
    // Theo is somewhere near the player by the end of the underpass, where he nearly loses it
    if(d.name==='Theo'&&s>1950&&s<FINE[1]){v*=1+.07*sm(1950,2050,s)*clamp((8-gap)/22,-1,1)*(1-sm(60,110,abs(gap)));if(s>FINE[0]+12)v*=.9}
    for(const [a,b] of o.err){if(s>a-34&&s<a+26)v*=1.17;else if(s>=a+26&&s<b+34)v*=.70}
    if(gap<-3&&gap>-36)v*=1+.035*honest*sm(.85,.92,r.form)*(1-sm(.002,.006,abs(rideAt(rideData.k,s+30))));   // in the player's tow on a straight: here they come
    v=min(v,o.hold);
    v=min(v,o.v+c.acc*(9.85-o.v*.082)*.515);
    return (v+min(26,abs(bc)*(RT.corner||404))-min(5,max(-8,-gap*.195))-sin(s*.017+d.ph)*1.24)/51}},
   lane:{get(){
    const s=o.s,k=rideAt(rideData.k,s+o.v*.5),bc=(heading(s+16)-heading(s-2))/18,straight=1-sm(.002,.008,abs(k));
    let x=rideAt(rideData.line,s+o.v*.36)*c.line+c.bias;
    if(d.name==='Theo')x=mix(x,o.dart,straight*.85);
    if(d.name==='Gemma'&&straight>.5){ // behind somebody: into the hole in the air, then out again close up
     let a=null;for(const e of [...r.o,{s:r.s,x:r.x,v:r.v,d:0}])if(e!==o&&e.d!==o.d&&e.s-s>3&&e.s-s<34&&(!a||e.s<a.s))a=e;
     if(a)x=a.s-s>12?a.x:a.x+(a.x>0?-2.3:2.3)}
    // a car in the way is seen in good time, and nobody plays chicken with one coming the other way
    o.hold=99;x=leaveRoom(r,o,seeTraffic(r,o,x));
    if(o.wall&&(x-o.wall[0])*o.wall[1]<0){x=o.wall[0];if(o.s<r.s+3)o.hold=min(o.hold,max(8,r.v-9))}   // no room for three: fall in behind the player
    for(const [a,b] of o.err)if(s>a+4&&s<b+20)x=-sign(rideAt(rideData.k,(a+b)/2))*3.9;
    return x+.22*sin(s*.021+o.seed)-clamp(bc*116,-1.55,1.55)}}})});
 return r}
// What a bike gets for riding like one: a tow behind the others, and boost for going by close or between two of them.
function closeWork(r,h){
 if(!r.p||r.end)return;
 const v=r.v,ref=rideAt(rideData.ref,r.s);if(r.time>4)r.form=ease(r.form,clamp(v/ref,.74,1.12),1/16,h);
 if(r.p.draft>.22&&v>26){r.boost=clamp(r.boost+.055*h);r.tow=(r.tow||0)+h}else r.tow=0;
 for(const o of r.ents){const d=o.s-r.s,was=o.was;o.was=d;
  if(o.k!=='traffic'&&o.dart!==undefined&&o.s>o.dartAt){o.dartAt=o.s+60+80*(Math.random()||.5);o.dart=[-2.6,.2,2.5][floor(Math.random()*3)]}
  if(was===undefined||!(was>0&&d<=0)||v<20||r.damage>.1||r.p.crash||r.time<5)continue;
  const dx=o.x-r.x,room=halfW(r.s)-abs(r.x),wide=o.k==='bike'?1.5:2.15;if(abs(dx)>wide+.5)continue;
  const other=r.ents.some(e=>e!==o&&abs(e.s-r.s)<8&&(e.x-r.x)*dx<0&&abs(e.x-r.x)<3.4),wall=room<1.15&&dx*r.x<0;
  r.boost=clamp(r.boost+(other?.34:wall?.22:.13));r.note=other?'BETWEEN THEM':wall?'ALONG THE WALL':'CLOSE PASS';r.noteT=r.time}
}
function wobble(r,o,h){
 if(o.d.name!=='Theo'||o.s<FINE[0]||o.s>FINE[1]||o.v<15)return;
 const t=(o.s-FINE[0])/o.v,a=sm(0,.12,t)*exp(-t*1.9);o.lean+=a*.62*sin(t*21)*min(1,h*14);o.y+=a*.5*sin(t*21+.9)*min(1,h*14);o.x+=a*2.4*cos(t*21)*h}
// after the flag on the way to another scene: the player stops by the kerb and the others beyond, where they can be seen
// siberia-exits (23 Dec): the kit's finish camera (../../racekit/feel.js finishCam) comes round the player to his front quarter on the side away from the
// kerb, about 3.8 m ahead and 3.9 m out. The others now stop beyond it (marks from +9, were +5: Aria's car stopped across the lens, its tail lights
// filling the last picture and the held one of the join into Siberia), and pass the player in a lane clear of the camera's line.
function lineUp(r,h){
 if(!r.row){r.row=r.o.slice().sort((a,b)=>b.s-a.s);const hw=halfW(r.s)+.5;r.camSide=r.x>0?-1:1;r.camX=clamp(r.x+r.camSide*3.9,-hw,hw)}
 r.row.forEach((o,i)=>{o.mark=RT.stop+[18,13.5,9][i];const t=[1.6,-1.1,.7][i]-(o.k==='car'?.6:0);
  const x0=o.was0===undefined?o.x:o.was0,car=o.k==='car',w=car?2.7:2;let to=t;   // in place of the kit's drift to the kerb
  if(o.s<r.s+(car?6.2:5.2)){   // round the player first, and not through the camera: the side away from it, else close by him on the camera's side, else between the two, else beyond it
   const e=edge(o),cp=car?1.7:1.3,cc=car?1.25:.9,ok=x=>abs(x)<=e&&abs(x-r.x)>=cp&&abs(x-r.camX)>=cc,mid=(r.x+r.camX)/2;
   to=[r.x-r.camSide*w,r.x+r.camSide*(cp+.15),mid,r.camX+r.camSide*cc].find(ok);
   if(to===undefined){const side=abs(x0-r.x)>.4?sign(x0-r.x):r.camSide;to=r.x+side*w;if(abs(to)>e)to=r.x-side*w}}
  o.x=x0+clamp((to-x0)*2.4,-3.2,3.2)*h*clamp(o.v/6);o.was0=o.x;
  if(o.s<r.s&&r.s-o.s<8&&abs(o.x-r.x)<(car?2.2:1.5))o.v=min(o.v,max(3.5,r.v-1));
  if(r.v<.5&&o.s>r.s-8&&o.s<r.s+6.2&&o.mark-o.s>1)o.v=max(o.v,2.5)})}   // siberia-exits: nobody comes to rest beside him, in the camera's picture
function setupRoute(){
 // a lane change takes a tenth less time than on the other roads: here the gaps between the others are the point
 Object.assign(BIKE.BK,{leanRate:[2.6,1.7],leanAcc:20,keyRise:2.4,keyFlip:5.5});
 const lay=fresh;fresh=()=>liven(lay());if(typeof r==='object')r=fresh();
 // traffic, the player and each other are dealt with above; the kit's own weaving only sees to the three of them
 const weave=thread;thread=(o,aim,S,near,lim)=>o.c?o.dodge?[aim,99]:weave(o,aim,S,near.filter(e=>e.k!=='traffic'),lim):weave(o,aim,S,near,lim);
 const step=raceStep;raceStep=(S,h,a)=>{const was=S.end;for(const o of S.o)if(o.c){shiftOver(S,o,h);o.v0=o.v}step(S,h,a);
  for(const o of S.o)if(o.c&&!S.end)wobble(S,o,h);
  if(S.end&&RT.stop)lineUp(S,h);
  // a touch with a car costs a rival a quarter of their speed, never all of it
  if(S.time>4&&!S.end)for(const o of S.o)if(o.c&&o.v<o.v0*.75&&S.tr.some(e=>abs(e.s-o.s)<6))o.v=o.v0*.75;
  closeWork(S,h);
  // the order at the flag, before anybody coasts past anybody
  if(!was&&S.end)S.final=[...S.o.map(o=>[o.s,o.d.name]),[S.s,'Eli']].sort((p,q)=>q[0]-p[0])};
 const list=standings;standings=(S,y)=>list(S.final?{o:S.final.filter(f=>f[1]!=='Eli').map(f=>({s:f[0],d:{name:f[1]}})),s:S.final.find(f=>f[1]==='Eli')[0]}:S,y);
 const ui=raceUI;raceUI=(S,t)=>{ui(S,t);if(mobile||!S.p)return;const q=S.time-S.noteT,a=sm(0,.12,q)*(1-sm(1.1,1.6,q)),tow=sm(.35,.8,S.tow||0)*(1-a);ctx.save();
  if(a>0){ctx.globalAlpha=a;txt(S.note,1126,446,'italic bold 19px Arial',ice,'center',1.2)}
  if(tow>0){ctx.globalAlpha=tow;txt('SLIPSTREAM',1126,446,'bold 13px Arial',gold,'center',2.4)}ctx.restore()}
}
