// ---------- The last Cabernet (activities-away, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §4 #10). Packed into routes/taurus (and the
// scenery half into routes/sagittarius, the same yard half an hour on) after story.js: it reads the page's own W, talk, walkTo, PIECES, BLOCK.
// Saturday 3:00 PM, step `vineyard`, before the race. Grant at the head of the table: "One crate before we race." Two short rows of the house
// Cabernet stand between the barn's west wall and the crush pad (planted here: the estate's blocks start outside the yard's wall). Eli picks
// along the east face of the near row: only the dark, dusty bunches; a sour green one goes on the ground (and Grant says so, once). Six ripe
// bunches fill the lug box. Grant picks the far row meanwhile, a bunch every few seconds, and keeps up with however fast Eli is: he does a row
// in the time Eli does a crate. The crate to Grant (play-err-grapes-give), the Sterling '03 in his pocket (Away13 / Errands13, rep: the Altair
// set). Then Grant walks back to the table and sits down to his lunch again before the story's own "sit down" can happen. No clock moves.
// The two crates stay at the end of the rows (and on the Sagittarius page, at the cake) once it is done.
// Map rule (24 Dec, round 2): the two rows are new geography, so they stand only with Sign13Data.playFlags.grapeRows === true (default off,
// systems/play13.js; ?grapeRows=1 in the address forces them for a picture). Off, nothing is planted: the job uses the estate's own nearest row,
// the first north-south row of block (0,0) just across the yard straight (land.js vinesB, x 9.1, band 2), along its west face from the road side:
// Eli the stretch level with the barn (s 44.8-57.2), Grant the next stretch north along the same face (s 59.4-71.8), the crate to him between.
const GRP=(()=>{
 const ROWS=(()=>{try{const F=window.Sign13Data&&Sign13Data.playFlags;return !!(F&&F.grapeRows===true)||/[?&]grapeRows=1/.test(location.search)}catch(e){return false}})();
 // SG: the side of the row Eli picks from (+1 east, the new rows; -1 west, the road side of the estate's row)
 const SG=ROWS?1:-1,A=ROWS?-49.8:9.1,B=ROWS?-53.2:9.1,S0=44,S1=58,N=12,SS=i=>44.8+i*1.13,SSG=i=>SS(i)+(ROWS?0:14.6),FACE=.29*SG,TOP=1.02,SOUR=[2,5,7,10],NEED=6;
 const EAISLE=A+.95*SG,GAISLE=ROWS?-51.5:EAISLE,END=ROWS?[60.4,-50.8]:[58.3,A-1.6],CRATES=ROWS?[[60.75,-51.55],[60.75,-52.2]]:[[58.2,A-2.0],[58.9,A-2.0]];
 const zg=(x,s)=>ROWS||x===undefined?YZ:ground(x,s),P3=(s,x,z)=>[x,s,zg(x,s)+z];
 const ripeCol=k=>{const q=hsh(k,7.3);return [.16+.12*q,.05+.13*q,.15+.17*q]},sourCol=k=>{const q=hsh(k,3.1);return [.50+.14*q,.62+.06*q,.20+.08*q]};
 // the house row is Cabernet: the leaves tinted as the estate's red blocks (land.js leafCol, block 0), whatever block the yard falls in
 const redLeaf=(x,s)=>{const c=leafCol(x,s),k=c[0]/(blockOf(x,s)===0?1.10:blockOf(x,s)===2?.84:.96);return [1.10*k,.60*k,.58*k]};
 // a bunch hanging from its stem at the origin: berries in a narrowing cone
 function bunch(F,ripe,seed){const {post}=K;post(F(0,0,.01),F(0,0,-.035),.005,[.36,.30,.16],3);
  for(let i=0;i<19;i++){const t=i/18,z=-.03-t*.17,R=.058*(1-t*.78)+.005,a=i*2.399+seed;const u=cos(a)*R,v=sin(a)*R,c=ripe?ripeCol(i+seed):sourCol(i+seed);post(F(u,v,z-.019),F(u,v,z+.019),.021,c,6,.021,5)}}
 // a vine row north to south at x, as the estate's own near the road (land.js vinesB, band 2): two canopy faces, the top, wires, stakes, trunks
 function vineRow(x,s0,s1){const {post,q4,q}=K,n=[1,0],S=(p,e,w,z)=>[p[0]+n[0]*e*w,p[1],p[2]+z];
  q(P3(s0-.5,x-.42,.012),P3(s1+.5,x-.42,.012),P3(s1+.5,x+.42,.012),P3(s0-.5,x+.42,.012),[.42,.31,.21],5);   // the strip of earth they grow in
  const nseg=round((s1-s0)/2);for(let i=0;i<nseg;i++){const ba=mix(s0,s1,i/nseg),bb=mix(s0,s1,(i+1)/nseg),a=P3(ba,x,0),c2p=P3(bb,x,0),c=redLeaf(x,ba),c2=redLeaf(x,bb),ya=ba-s0,yb=bb-s0,lo=.78,hi=1.78,w=.27;
   for(const e of [-1,1])q4(S(a,e,w,hi),S(c2p,e,w,hi),S(c2p,e,w*.7,lo),S(a,e,w*.7,lo),[ya,1],[yb,1],[yb,0],[ya,0],[c,c2,c2,c],27,[[e,0,.25],[e,0,.25],[e,0,.25],[e,0,.25]]);
   q4(S(a,-1,w,hi-.06),S(c2p,-1,w,hi-.06),S(c2p,1,w,hi-.06),S(a,1,w,hi-.06),[ya+.45,.86],[yb+.45,.86],[yb+.45,.70],[ya+.45,.70],[c,c2,c2,c],27,[0,0,1]);
   for(const [e,z] of [[-1,1.30],[1,1.30],[0,.80]])post(S(a,e,.33,z),S(c2p,e,.33,z),.006,[.30,.30,.31],3)}
  for(let s=s0;s<=s1+.01;s+=3.5){const p=P3(s,x,0);post([p[0],p[1],p[2]-.3],[p[0],p[1],p[2]+2.12],.04,[.52,.48,.42],4);post([p[0]-.34,p[1],p[2]+1.62],[p[0]+.34,p[1],p[2]+1.62],.022,[.50,.46,.40],4)}
  for(let s=s0+.6;s<s1;s+=1.13){const p=P3(s,x,0),j=(hsh(p[0],p[1])-.5)*.12;post([p[0],p[1],p[2]-.1],[p[0]+j,p[1],p[2]+.78],.045,[.42,.34,.27],4,.035)}
  for(const [s,sg] of [[s0,-1],[s1,1]]){const p=P3(s,x,0);post([p[0],p[1],p[2]-.2],[p[0],p[1]+sg*.06,p[2]+1.95],.055,[.44,.40,.35],5,.045);post([p[0],p[1]+sg*.04,p[2]+1.7],[p[0],p[1]+sg*1.35,p[2]-.05],.008,[.25,.25,.26],3)}}
 // the pieces that move: Eli's twelve, the twelve on Grant's face, two lug boxes
 const LUG=[.86,.70,.48];
 function lug(F){const {box}=K;box(F,-.21,-.29,0,.21,.29,.26,LUG,11,.4);box(F,-.18,-.26,.03,.18,.26,.261,mulc(LUG,.55),11,.4)}
 function build(){
  if(typeof K==='undefined'||typeof leafCol!=='function')return;
  if(ROWS)K.group({far:340},()=>{vineRow(A,S0,S1);vineRow(B,S0,S1);
   // the faces nobody picks today: the near row's back, the far row's back
   for(const [x,k0] of [[A-FACE,100],[B-FACE,200]])for(let i=0;i<N;i++){const F=K.frameAt(P3(SS(i)+.3*(hsh(i,k0)-.5),x,TOP+.04*(hsh(k0,i)-.5)),0);bunch(F,true,k0+i)}});
  const g=(name,fn)=>{PIECES[name]={on:0,M:I};K.group({hide:()=>true,piece:name,far:1e9},fn)},F0=K.frameAt([0,0,0],0);
  for(let i=0;i<N;i++){g('gA'+i,()=>bunch(F0,!SOUR.includes(i),i*3.7));g('gB'+i,()=>bunch(F0,true,50+i*2.3))}
  g('lugE',()=>lug(F0));g('lugG',()=>{lug(F0);for(let j=0;j<6;j++){const F=K.frameAt([(j%2-.5)*.17,(floor(j/2)-1)*.17,.33],0);bunch(F,true,90+j)}})}
 // where everything is: J (the job), set by the glue below; this keeps the pieces drawn right on any page
 const J={on:0,picked:Array(N).fill(0),drop:{},fly:{},crate:[S0-.6,A+1.3*SG],crateTo:null,carry:0,gk:-1,gDone:0,gPicked:Array(N).fill(0),glug:[SSG(0)-.6,GAISLE+.55*SG],t0:0,hold:0,lastT:0,warned:0,phase:''};
 const done=()=>typeof Sign13!=='undefined'&&Sign13.flag&&Sign13.flag('err.grapes')==='done';
 const slot=(j)=>[(j%2-.5)*.17,(floor(j/2)-1)*.17,.33];
 function crateM(){const E=W&&W.eli;if(J.carry&&E&&E.M&&!E.hide){const c=RIDER.who.v_eli.I.case||[0,.3,.95];return mm(E.M,mm(tr([c[0],c[1]+.06,c[2]-.2]),rz(PI/2)))}
  const p=J.crate;return tr(P3(p[0],p[1],0))}
 function pose(){
  // after the race or at the cake: the two crates where they were left
  if(!J.on){const d=done();PIECES.lugE&&(PIECES.lugE.on=d?1:0);PIECES.lugG&&(PIECES.lugG.on=d?1:0);for(let i=0;i<N;i++){if(PIECES['gA'+i])PIECES['gA'+i].on=d&&SOUR.includes(i)?0:d?0:1;if(PIECES['gB'+i])PIECES['gB'+i].on=d?0:1}
   if(d){PIECES.lugE.M=tr(P3(CRATES[0][0],CRATES[0][1],0));PIECES.lugG.M=tr(P3(CRATES[1][0],CRATES[1][1],0));let j=0;for(let i=0;i<N&&j<NEED;i++)if(!SOUR.includes(i)){PIECES['gA'+i].on=1;PIECES['gA'+i].M=mm(PIECES.lugE.M,tr(slot(j++)))}}
   else for(let i=0;i<N;i++){if(PIECES['gA'+i])PIECES['gA'+i].M=tr(P3(SS(i),A+FACE,TOP));if(PIECES['gB'+i])PIECES['gB'+i].M=tr(P3(SSG(i),B+FACE,TOP))}
   return}
  const CM=crateM();PIECES.lugE.on=1;PIECES.lugE.M=CM;PIECES.lugG.on=1;PIECES.lugG.M=tr(P3(J.glug[0],J.glug[1],0));
  const now=W.t;
  for(let i=0;i<N;i++){const pc=PIECES['gA'+i],home=P3(SS(i),A+FACE,TOP);pc.on=1;
   if(J.fly[i]){const f=J.fly[i],q=clamp((now-f.t0)/.45),to=f.to==='crate'?(()=>{const M=mm(CM,tr(slot(f.j)));return [M[12],M[13],M[14]]})():f.to;const pos=lerp(home,to,q);pos[2]+=sin(q*PI)*.25;pc.M=tr(pos);if(q>=1){delete J.fly[i];if(f.to==='crate')J.picked[i]=f.j+1;else J.drop[i]=to}}
   else if(J.picked[i]){pc.M=mm(CM,tr(slot(J.picked[i]-1)));}
   else if(J.drop[i])pc.M=mm(tr(J.drop[i]),rx(1.3));
   else pc.M=tr(home)}
  for(let i=0;i<N;i++){const pc=PIECES['gB'+i];pc.on=J.gPicked[i]?0:1;pc.M=tr(P3(SSG(i),B+FACE,TOP))}}
 return {ROWS,SG,A,B,FACE,S0,S1,N,SS,SSG,SOUR,NEED,EAISLE,GAISLE,END,CRATES,J,build,pose,done,slot}})();

// the scenery and the pieces, built with the page (both pages call piecesBuild() in buildRoad), the rows in the way of people walking
{const pb0=piecesBuild;piecesBuild=function(){pb0.apply(this,arguments);try{GRP.build()}catch(e){console.error(e)}};
 const bl0=blocks;blocks=function(){bl0.apply(this,arguments);if(GRP.ROWS)for(const x of [GRP.A,GRP.B])BLOCK.push([GRP.S0,GRP.S1,x+.3,x-.3])};
 // rows off: Eli may walk out of the yard across the yard straight to the estate's row, up to its west face (people.js free(): the yard only)
 if(!GRP.ROWS&&typeof free==='function'){const fr0=free;free=function(s,x,who){if(s>40&&s<76&&x>-4.6&&x<GRP.A-.55){for(const b of BLOCK)if(s>b[0]-.3&&s<b[1]+.3&&x<b[2]+.3&&x>b[3]-.3)return false;return true}return fr0.apply(this,arguments)}}
 const dp0=drawPeople;drawPeople=function(t,S){dp0.apply(this,arguments);try{if(PIECES.lugE){GRP.pose();if(GRP.J.carry||GRP.J.on&&W.eli&&W.eli.hold)PIECES.case.on=CASE.on?1:0}}catch(e){}}}

// the job, on the Taurus page's vineyard step (Away13 and the story are there)
if(typeof Away13!=='undefined'&&typeof STORY!=='undefined'&&STORY&&STORY.step==='vineyard'){
 const J=GRP.J,ui=Away13.ui,ASK_SOUR=(Away13.lines('play-err-grapes-ask')||[]).find(l=>l.who==='GRANT'&&/sour/.test(l.text||''));
 const st=()=>Away13.state('grapes'),ripeIn=()=>J.picked.filter(Boolean).length+Object.values(J.fly).filter(f=>f.to==='crate').length;
 const restore=()=>objective(W.beat==='back'?'Back to the table':'The barn'),ROWW=GRP.ROWS?'the end of the rows':'along the row';
 const hint=()=>{const n=ripeIn();ui.hint(J.carry?'The crate to Grant \u00b7 '+ROWW:n>=GRP.NEED?'Full \u00b7 pick up the crate':'One crate \u00b7 '+n+' of '+GRP.NEED+' \u00b7 the dark, dusty bunches')};
 // Grant: up from his lunch, round the south end of the barn to the far row, and back again after
 const TOROW=GRP.ROWS?[[26,-31],[35.8,-36],[35.8,-47.5],[43.2,GRP.GAISLE]]:[[26,-31],[34,-26],[40,-12],[44,-3],[GRP.SSG(0)-.8,GRP.GAISLE]],
       HOME=GRP.ROWS?[[58.8,-47.5],[44,-47.5],[39.2,-47.6],[35.8,-38],[35.8,-36],[26,-30.6],[24.53,-30]]:[[52,-1.5],[42,-6],[40,-12],[34,-26],[26,-30.6],[24.53,-30]];
 function start(){const g=W.grant;J.on=1;J.t0=W.t;J.gk=-1;J.phase='pick';objective(GRP.ROWS?'One crate \u00b7 the two rows west of the barn':'One crate \u00b7 the vines across the road');hint();
  const go=()=>{g.look=null;g.aim=null;g.carve=0;g.eat=0;g.speed=1.45;walkTo(g,TOROW,-PI/2);J.gWalk=1};
  if(g.sitting)standUp(g,go);else go()}
 function grantStep(h){const g=W.grant;if(!J.on)return;
  if(J.gWalk&&!g.go){J.gWalk=0;J.gAt=W.t}
  if(J.gWalk||g.once)return;
  // his lug box slides along at his heels
  J.glug=[mix(J.glug[0],g.s-.15,min(1,h*3)),mix(J.glug[1],GRP.GAISLE+.55*GRP.SG,min(1,h*3))];
  if(J.phase==='handover'||J.phase==='home'||J.gDone)return;
  // the next bunch on his face: a few seconds each, never far behind Eli and never far ahead of him
  const allow=min(GRP.N,max(floor((W.t-J.t0)/7.5),ripeIn()*2+(ripeIn()>=GRP.NEED?GRP.N:0)));
  if(J.gk<GRP.N-1&&J.gk+1<allow&&(!J.gPause||W.t>J.gPause)){if(!J.gStop){J.gk++;walkTo(g,[[GRP.SSG(J.gk),GRP.GAISLE]],-PI/2*GRP.SG);J.gStop=1}}
  if(J.gStop&&!g.go){if(!J.gPause)J.gPause=W.t+2.6;else if(W.t>J.gPause){J.gPicked[J.gk]=1;J.gPause=0;J.gStop=0}}
  if(J.gk===GRP.N-1&&J.gPicked[GRP.N-1]&&!J.gDone){J.gDone=1;walkTo(g,GRP.ROWS?[[58.9,GRP.GAISLE],GRP.END]:[GRP.END],W.eli)}}
 function pick(i){const e=W.eli,sour=GRP.SOUR.includes(i);e.a=-PI/2*GRP.SG;e.hold=1;J.hold=W.t+.75;
  if(sour){const tx=GRP.A+(.75+.2*hsh(i,1))*GRP.SG,to=[tx,GRP.SS(i)+.25,(GRP.ROWS?YZ:ground(tx,GRP.SS(i)+.25))+.03];J.fly[i]={t0:W.t,to:[to[0],to[1],to[2]]};
   if(!J.warned&&ASK_SOUR){J.warned=1;W.busy=true;wait(500).then(()=>talk([{who:'GRANT',text:ASK_SOUR.text}],{with:['ELI','GRANT']})).then(()=>{W.busy=false})}
   else ui.toast('Sour', 'Left on the ground');}
  else{J.crate=[GRP.SS(i)-.55,GRP.A+1.5*GRP.SG];J.fly[i]={t0:W.t,to:'crate',j:ripeIn()}}
  setTimeout(hint,500)}
 async function give(){const e=W.eli,g=W.grant;W.busy=true;J.phase='handover';e.a=atan2(g.x-e.x,g.s-e.s);g.aim=e;
  await talk('play-err-grapes-give',{with:['ELI','GRANT']});
  J.carry=0;e.hold=0;e.carry=0;J.crate=GRP.CRATES[0].slice();J.glug=GRP.CRATES[1].slice();
  Away13.finish('grapes');J.on=0;ui.clear();W.busy=false;Away13.paid('Sterling \u201903 \u00b7 a bottle, for giving','The last Cabernet');restore();
  // back to his lunch, and down in his chair before Eli can sit
  g.aim=null;g.speed=1.5;walkTo(g,HOME,null);J.phase='home';J.gHome=1}
 const offer0=offer;let lastT=0;
 offer=function(){
  const h=clamp(W.t-lastT,0,.1);lastT=W.t;
  offer0.apply(this,arguments);
  if(!GRP.ROWS)for(const p of [W.eli,W.grant])if(p&&!p.sitting){const zt=p.x>-6?clamp(ground(p.x,p.s)-YZ,-.4,.4):0;p.z0=mix(p.z0||0,zt,.3)}
  if(W.ph!=='walk'){if(J.on)ui.clear();return}
  const e=W.eli,g=W.grant,b=W.beat,s=st();
  if(J.gHome&&!g.go&&!g.sitting&&!g.once){J.gHome=0;sitDown(g,'grant',()=>{g.carve=1})}
  // asked by Grant at the table, in place of his line again (until he has asked once)
  if(!J.on&&!s&&W.prompt==='Grant'&&(b==='barn'||b==='back')&&Away13.can('grapes')){W.act=()=>{W.busy=true;e.a=atan2(g.x-e.x,g.s-e.s);
    Away13.ask('grapes',id=>talk(id,{with:['ELI','GRANT']})).then(yes=>{W.busy=false;if(yes)start()})}}
  // a reload in the middle of it: the crate is empty again and Grant goes back to the row
  if(!J.on&&s==='taken'&&!W.busy&&!W.talking&&(b==='barn'||b==='back'))start();
  // Eli may not sit down to the table while Grant is out in the rows
  if(W.prompt==='Sit down'&&(J.on||J.gHome||g.go||!g.sitting)){W.prompt='';W.act=null}
  if(!J.on){target=-1;return}
  grantStep(h);
  if(J.hold&&W.t>J.hold){J.hold=0;if(!J.carry)e.hold=0}
  if(W.talking||W.busy)return;
  W.prompt='';W.act=null;const say=(t,f)=>{W.prompt=t;W.act=f};
  if(J.carry){if(near(e,g.s,g.x,2.0)&&!g.go)say('Give Grant the crate',give);return}
  const full=ripeIn()>=GRP.NEED;
  if(full){const c=J.crate;if(!Object.keys(J.fly).length&&near(e,c[0],c[1],1.5))say('Pick up the crate',()=>{J.carry=1;e.hold=1;e.carry=1;hint();objective('The crate to Grant \u00b7 '+ROWW);
    if(!J.gDone){J.gDone=1;J.gStop=0;for(let i=0;i<GRP.N;i++)J.gPicked[i]=1;walkTo(g,GRP.ROWS?[[58.9,GRP.GAISLE],GRP.END]:[GRP.END],e)}});return}
  // the bunch in front of him on the near row's east face
  let best=-1,bd=.85;for(let i=0;i<GRP.N;i++){if(J.picked[i]||J.drop[i]||J.fly[i])continue;const d=hypot(e.s-GRP.SS(i),e.x-GRP.EAISLE);if(d<bd){bd=d;best=i}}
  target=best;
  if(best>=0)say('Pick the bunch',()=>pick(best))};
 // close on the bunch in front of him while he stands at it, eased in and out of the page's own camera behind him
 const wc0=walkCam;let target=-1;
 walkCam=function(){const v=wc0.apply(this,arguments);const e=W.eli;const want=J.on&&!J.carry&&target>=0&&e.v<.4&&!W.talking?1:0;J.camK=(J.camK||0)+(want-(J.camK||0))*.05;
  if(J.camK<.01||target<0)return v;const q=sm(0,1,J.camK),z0=GRP.ROWS?YZ:ground(GRP.A,GRP.SS(target)),bp=[GRP.A+GRP.FACE,GRP.SS(target),z0+.92],cv={pos:[bp[0]+2.35*GRP.SG,bp[1]-1.75,z0+1.6],look:[bp[0]+.1*GRP.SG,bp[1]+.2,z0+.95],f:40};
  return {pos:lerp(v.pos,cv.pos,q),look:lerp(v.look,cv.look,q),f:mix(v.f,cv.f,q)}};
 // the hint goes when the step does
 Sign13.on&&Sign13.on('step',()=>{if(STORY&&Sign13.mission.step().id!=='vineyard')ui.clear()});
 window.GRAPES=GRP;
}
