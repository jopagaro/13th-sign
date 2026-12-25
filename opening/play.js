// ---------- free time on the school page (activities, 24 Dec 2026): systems/play13.js, systems/minigames/ (docs/design/WEEKEND-PLAY.md §1-4) ----------
// Saturday: 9:50-10:40 AM in `sat-quad` (Charlie's radio up the tower; at 10:40 Charlie on the radio), and 5:20-6:25 PM in the new step `sat-dusk`
// (golden hour; Father Benedict's candles; walking up to Mrs. Caldwell at North Hall's door starts Black Tie in place, its card shown here).
// Friday 3:30 to 10:30 PM (6:00 with playFlags.friTurnIn false), step `hall`: classes at their rooms by the timetable (Room 10, the Long Room, Room 12), dinner in the Great Hall,
// Mrs. Finch's ringing phone and Darius's shirts are E spots (Interact13); a class opens over the scene (Mini13) and moves the clock on.
// The phone's Free time page lets the afternoon go to the next period. People leave the quad as the day goes, while he can't see them go.
// The light follows the clock: the quad from afternoon to golden hour, dusk and night (courtyard HOURS, as blacktie.js does it), Room 207's
// window by its own hours. Sitting on his bed runs the evening from the window's clock to 10:38 (main.js sitting()). By default (the lead's
// switch Sign13Data.playFlags.friTurnIn off) free time ends at six; on, it runs to last call at 10:30 and the room does not sit him down by
// itself while free time is left. At the end the objective is Room 207. No step, door or story beat is moved.
{const PL=()=>window.Play13;let on=0,toast=null,shownOpen={},left={},ring=null,yl=null,tagged=0,endTalk={},pose=null,ob=null,eat=0,drop=null,slide=0,held=0,gaitSet=0;const night={};let lastClock=null;
 // who goes when (minutes after midnight): never someone a talk still needs, never in front of him
 const LEAVE=[['PEMBROKE',16*60+20],['HOLLIS',16*60+30],['BRIGGS',16*60+45],['PARKER',16*60+50],['BRAM',16*60+50],['HUGO',17*60],['KIP',17*60+10],['CALLUM',17*60+15],['DASH',17*60+15],['SAM',17*60+20],['NATE',17*60+30],['RAJ',17*60+40],['FORD',17*60+40],['BENEDICT',17*60+40],['DONNELLY',17*60+45],
  ['TRIPP',17*60+5],['BROOKS',17*60+5],['FITZ',17*60+5],['ASHBY',17*60+5],['DARIUS',18*60],['THEO',18*60]];
 const needed=k=>{const AF=window.Afternoon,said=AF&&AF.said,E=window.Errands13;
  if(['TRIPP','BROOKS','FITZ','ASHBY'].includes(k))return !(said&&said('chirp'));
  if(k==='DARIUS'||k==='THEO')return !(said&&said('shortcut'))||k==='DARIUS'&&!!E&&E.state('shirts')==='taken';
  return false};
 function people(a){const AF=window.Afternoon,Q=AF&&AF.people;if(!Q)return;const t=$S.time.get()%1440,unseen=covered(a),Y=at('yard');
  for(const [k,at_] of LEAVE){const n=Q[k];if(!n||left[k]===1||n.gone&&!left[k]||t<at_||needed(k))continue;
   if(unseen||!Y||!inView(Y,n)){n.gone=1;left[k]=1;continue}               // nobody watching: he has gone in
   if(/^sit/.test(n.clip||''))continue;                                     // a seated boy waits until nobody is looking (no stand-up pop)
   if(!left[k]){const door=HOMES[k];if(!door)continue;const r=route(Y,n.x,n.y,door);if(!r)continue;left[k]=2;delete n.path;delete n.home;n.clip='idle';n.way=r;n.wi=0}
   const dt=1/60;let g=n.way[n.wi],dx=g[0]-n.x,dy=g[1]-n.y,d=Math.hypot(dx,dy);                 // walks the route (on the paving and the grass, round the hedges)
   if(d<.3&&n.wi<n.way.length-1){n.wi++;g=n.way[n.wi];dx=g[0]-n.x;dy=g[1]-n.y;d=Math.hypot(dx,dy)}
   const rest=d+(n.way.length-1-n.wi)*1.5;n.v+=(Math.min(1.1,rest*2)-n.v)*Math.min(1,dt*5);const m=Math.min(d,n.v*dt);
   const tw=((Math.atan2(dx,dy)-n.h+Math.PI*3)%(Math.PI*2))-Math.PI;n.h+=tw*Math.min(1,dt*6);
   if(d>1e-3){const c=Math.max(0,Math.cos(tw));n.x+=dx/d*m*c;n.y+=dy/d*m*c}
   if(n.wi===n.way.length-1&&d<.25){n.gone=1;left[k]=1;n.v=0}}}       // through his door
 // where each one goes when his hour comes: his own house door (docs/CAMPUS.md, the doors of the quad; houses from writing/roster.json; staff by
 // docs/design/WEEKEND-PLAY.md 2.2). North Hall's porch, Carrow's door, the chapel, Pembroke's office door, and the gatehouse arch for the
 // workshop and the gym (Briggs, Donnelly), which lie past the car park.
 const PORCH=[-22,0],CARROW=[11,-20],CHAPEL=[11,23.6],DEAN=[-6.6,23.6],ARCH=[0,-24];
 const HOMES={CALLUM:PORCH,DASH:PORCH,DARIUS:PORCH,THEO:PORCH,NATE:PORCH,HUGO:PORCH,KIP:PORCH,FORD:PORCH,RAJ:PORCH,BRAM:PORCH,SAM:PORCH,PARKER:PORCH,
  TRIPP:CARROW,BROOKS:CARROW,FITZ:CARROW,ASHBY:CARROW,HOLLIS:CARROW,BENEDICT:CHAPEL,PEMBROKE:DEAN,BRIGGS:ARCH,DONNELLY:ARCH};
 // the quad's walk grid: in its walk areas (AREAS) and 0.4 m clear of every hedge, wall, bench and car (BOXES); 0.4 m cells, A*, then pulled tight
 let GR=null;const CELL=.4,BODY=.4;
 function grid(Y){if(GR&&GR.Y===Y)return GR;const A=Y.AREAS||[],B=Y.BOXES||[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const a of A){x0=Math.min(x0,a[0]);y0=Math.min(y0,a[1]);x1=Math.max(x1,a[2]);y1=Math.max(y1,a[3])}
  const W=Math.ceil((x1-x0)/CELL)+1,H=Math.ceil((y1-y0)/CELL)+1,ok=new Uint8Array(W*H),inA=(x,y)=>A.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]);
  const free=(x,y)=>inA(x,y)&&inA(x+BODY*.7,y)&&inA(x-BODY*.7,y)&&inA(x,y+BODY*.7)&&inA(x,y-BODY*.7)&&!B.some(b=>x>b[0]-BODY&&x<b[2]+BODY&&y>b[1]-BODY&&y<b[3]+BODY);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)ok[j*W+i]=free(x0+i*CELL,y0+j*CELL)?1:0;return GR={Y,x0,y0,W,H,ok,free}}
 function route(Y,sx,sy,door){const G=grid(Y),{x0,y0,W,H,ok}=G,id=(x,y)=>{const i=Math.round((x-x0)/CELL),j=Math.round((y-y0)/CELL);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
  const nearOk=(x,y,R)=>{let best=-1,bd=1e9;const ci=Math.round((x-x0)/CELL),cj=Math.round((y-y0)/CELL),r=Math.ceil(R/CELL);for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){if(i<0||j<0||i>=W||j>=H||!ok[j*W+i])continue;const d=(i-ci)**2+(j-cj)**2;if(d<bd){bd=d;best=j*W+i}}return best};
  const s0=nearOk(sx,sy,1.6),g0=nearOk(door[0],door[1],2.2);if(s0<0||g0<0)return null;
  const gi=g0%W,gj=(g0/W)|0,h=c=>Math.hypot(c%W-gi,((c/W)|0)-gj),cost=new Float32Array(W*H).fill(1e9),from=new Int32Array(W*H).fill(-1),open=[s0];cost[s0]=0;
  const N8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];let found=false,it=0;
  while(open.length&&it++<60000){let bi=0;for(let q=1;q<open.length;q++)if(cost[open[q]]+h(open[q])<cost[open[bi]]+h(open[bi]))bi=q;const c=open.splice(bi,1)[0];if(c===g0){found=true;break}
   const ci=c%W,cj=(c/W)|0;for(const [di,dj,w] of N8){const i=ci+di,j=cj+dj;if(i<0||j<0||i>=W||j>=H)continue;const n=j*W+i;if(!ok[n]||di&&dj&&(!ok[cj*W+i]||!ok[j*W+ci]))continue;const nc=cost[c]+w;if(nc<cost[n]){if(cost[n]>=1e9)open.push(n);cost[n]=nc;from[n]=c}}}
  if(!found)return null;const pts=[];for(let c=g0;c>=0;c=from[c])pts.unshift([x0+(c%W)*CELL,y0+((c/W)|0)*CELL]);
  const see=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.15);for(let q=1;q<n;q++){const t=q/n;if(!G.free(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false}return true};
  const out=[pts[0]];let a=0;while(a<pts.length-1){let b=pts.length-1;while(b>a+1&&!see(pts[a],pts[b]))b--;out.push(pts[b]);a=b}
  out.push([door[0],door[1]]);return out}                                 // the last step is into the doorway itself
 // in the camera's view: in front of it within about 55 degrees (a wide-screen half-width with margin) and 60 m
 function inView(Y,n){const c=Y.camera&&Y.camera();if(!c||!c.eye||!c.at)return true;const dx=n.x-c.eye[0],dy=n.y-c.eye[1],d=Math.hypot(dx,dy);   // unsure: treat as seen
  if(d<2.5)return true;if(d>60)return false;const fx=c.at[0]-c.eye[0],fy=c.at[1]-c.eye[1],f=Math.hypot(fx,fy)||1;return (dx*fx+dy*fy)/(d*f)>Math.cos(.95)}
 function say(html,ms){if(!toast){toast=document.createElement('div');toast.id='play13';toast.innerHTML='<style>#play13{position:absolute;left:50%;top:13%;transform:translateX(-50%);z-index:39;pointer-events:none;font-family:Georgia,"Times New Roman",serif;color:#eadfc4;text-shadow:0 1px 3px #000;text-align:center;opacity:0;transition:opacity .4s;letter-spacing:.16em;text-transform:uppercase;font-size:clamp(11px,1.15vw,16px)}#play13 b{display:block;color:#c9a24a;font-weight:normal;font-size:1.35em;letter-spacing:.2em;margin-bottom:.3em}#play13 kbd{font-family:Helvetica,Arial,sans-serif;border:1px solid #c9a24a;border-radius:.3em;padding:.05em .35em;color:#c9a24a;letter-spacing:0;margin:0 .3em}</style><div></div>';stage.append(toast)}
  toast.lastChild.innerHTML=html;toast.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>toast.style.opacity=0,ms||4200)}
 // ---- the quad's light by the clock. Afternoon until five, then golden hour (the afternoon set warmed in place), dusk after 6:35 (the
 // preset changes its sun, so only while he can't see the sky: indoors, in a class, or as the clock jumps), dusk deepening to night by
 // eight. Eased over a few seconds while he watches.
 const GOLD={sunC:[1.45,.82,.42],amb0:[.24,.19,.15],amb1:[.30,.30,.36],fog:[.58,.48,.38],glow:[.62,.30,.10],hill:[.24,.24,.26],zen:[.14,.24,.48],hor:[.80,.58,.38]};
 const KEYS=['sunC','amb0','amb1','fog','glow','fogD','hill','zen','hor'],mx=(a,b,k)=>a+(b-a)*k;
 const SA5C={sunC:[1.30,1.12,.88],amb0:[.24,.235,.235],amb1:[.34,.40,.52],fog:[.55,.57,.60],glow:[.40,.30,.20],hor:[.64,.64,.64]};   // continuity: SA5, the bay's late light as the yard's set says it
 // the screen is covered: he is indoors, a cutscene (or its skip) is on, or a minigame fills the screen. Only then may the quad change at once.
 const covered=a=>a.name!=='yard'||!!($S.cutscene&&$S.cutscene.active)||!!(window.Mini13&&Mini13.state&&Mini13.state());
 const LF=['lamp','win','ex','day','wet'],ALL=KEYS.concat(LF),cp=v=>Array.isArray(v)?v.slice():v;
 // what the quad should look like at minute-of-day m: its preset and that preset's values, warmed (gold) or darkened (dark)
 function lookAt(m,O){const h=m/60,want=h>=20?'night':h>=18.6?'dusk':'afternoon',gold=Math.max(0,Math.min(1,(h-17)/1.5)),dark=Math.max(0,Math.min(1,(h-18.9)/1.1)),v={};
  for(const f of ALL)v[f]=cp(O[want][f]);
  if(want==='afternoon'){for(const k of KEYS)if(GOLD[k])v[k]=v[k].map((x,i)=>mx(x,GOLD[k][i],gold))}
  else if(want==='dusk'){for(const k of KEYS)v[k]=v[k].map((x,i)=>mx(x,O.night[k][i],dark));v.lamp=mx(O.dusk.lamp,O.night.lamp,dark)}
  return {want,v}}
 const put=(dst,v,src,k)=>{for(const f of ALL){if(v[f]===undefined)continue;if(Array.isArray(dst[f]))for(let i=0;i<3;i++)dst[f][i]=src?mx(src[f][i],v[f][i],k):v[f][i];else dst[f]=src?mx(src[f],v[f],k):v[f]}};
 const snap=N=>{const o={};for(const f of ALL)o[f]=cp(N[f]);return o};
 // Friday's quad by the clock. Covered: the preset and its values change at once. In view, time passing by play eases (a few seconds);
 // a clock cut in view (booked minutes, the phone letting time go, the clock set) sweeps the shown light to the new hour in 2.5 s, then the
 // preset changes under it (only the sun's direction and the shadows it bakes are left to change, in the dark). No pops.
 function yardLight(dt,a,jump){const Y=at('yard');if(!Y||!Y.HOURS||!Y.setHour)return;const H=Y.HOURS,first=!yl;
  if(!yl)yl={O:JSON.parse(JSON.stringify(H)),mode:null,sw:null};
  const L=lookAt(clock(),yl.O),hide=first||covered(a),N=Y.NOW||H[yl.mode]||H.afternoon;
  // continuity (24 Dec), SA5: sat-dusk opens four minutes after Sagittarius leaves Eli at the bay in its cooler light (racekit day light, warmed a
  // little at the end there). The yard starts half way to that and comes to its own gold over the first ten seconds it is seen (then the usual easing)
  if(stp()==='sat-dusk'){yl.sa5=(yl.sa5||0)+(window.S13HELD&&!S13HELD.gone?0:dt);const c=.5*(1-smooth(1.5,10,yl.sa5));if(c>0)for(const k in SA5C)if(L.v[k])L.v[k]=L.v[k].map((x,i)=>mx(x,SA5C[k][i],c))}
  if(hide){yl.sw=null;if(L.want!==yl.mode){yl.mode=L.want;Y.setHour(L.want==='night'?21:L.want==='dusk'?18.6:15.5)}put(H[L.want],L.v);return}
  if(jump||L.want!==yl.mode&&!yl.sw)yl.sw={t:0,from:snap(N),N};                 // a cut, or the preset fell behind its hour: sweep
  if(yl.sw){const w=yl.sw;w.t+=dt;const k0=Math.min(1,w.t/2.5),k=k0*k0*(3-2*k0);put(w.N,L.v,w.from,k);
   if(k0>=1){yl.sw=null;if(L.want!==yl.mode){const old=yl.mode;yl.mode=L.want;Y.setHour(L.want==='night'?21:L.want==='dusk'?18.6:15.5);if(old)put(H[old],yl.O[old])}put(H[L.want],L.v)}
   return}
  const e=Math.min(1,dt*.35);put(H[yl.mode],L.v,snap(H[yl.mode]),e)}
 function yardRestore(){const Y=at('yard');if(!yl||!Y||!Y.HOURS)return;for(const h in yl.O)if(Y.HOURS[h])put(Y.HOURS[h],yl.O[h]);yl=null}
 const H_=(dst,src)=>{for(let i=0;i<3;i++)dst[i]=src[i]};
 // ---- Mrs. Finch's errand: a flip phone on the library gallery plays its tune every forty seconds (WebAudio, louder as he gets nearer);
 // the first time it rings with her book in his hand, she asks him to find it
 const LIB=[22.4,-19.6,34.1,-4.4],PHONE=[32.95,-10.4,3.9],inLib=(a,p)=>a.name==='wing'&&p.x>LIB[0]&&p.x<LIB[2]&&p.y>LIB[1]&&p.y<LIB[3]&&(p.z||0)<7.5;
 function ringStep(dt,a,p){const E=window.Errands13;if(!E)return;const s=E.state('library-phone'),live=(!s&&E.canAsk('library-phone'))||s==='taken';
  if(!live||!inLib(a,p)){if(ring)ring.t=Math.min(ring.t,30);return}
  ring=ring||{t:32};ring.t+=dt;if(ring.t<40)return;ring.t=0;const d=Math.hypot(p.x-PHONE[0],p.y-PHONE[1],(p.z||0)-PHONE[2]);tune(Math.max(.05,Math.min(.5,1.6/(1+d*.55))));
  if(!s)setTimeout(()=>{if(E.canAsk('library-phone')&&!$S.busy)E.ask('library-phone')},2600)}
 let ac=null;function tune(g){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const N=[[76,.12],[74,.12],[66,.24],[68,.24],[73,.12],[71,.12],[62,.24],[64,.24],[71,.12],[69,.12],[61,.24],[64,.24],[69,.5]];let t=ac.currentTime+.05;
   for(let r=0;r<2;r++){for(const [n,l] of N){const o=ac.createOscillator(),v=ac.createGain();o.type='square';o.frequency.value=440*Math.pow(2,(n-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*.22,t+.01);v.gain.setValueAtTime(g*.22,t+l*.8);v.gain.linearRampToValueAtTime(0,t+l*.95);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+l);t+=l}t+=.5}}catch(x){}}
 // Friday's end in Room 207: "Call it a day" plays Charlie's play-fri-turn-in, last call Mrs. Caldwell's play-fri-lastcall (she holds the door
 // until he has sat down); then he sits on his bed and the evening goes by from the clock (main.js)
 function friEnd(w,a){const P=PL();if(!P.ending()||a.name!=='room'||endTalk.fri||$S.busy||scenes.room.sit)return;const why=$S.flag('play.'+w.id+'.end'),id=why==='time'?w.lastCallTalk:w.turnInTalk;endTalk.fri=1;
  if(why!=='time')scenes.room.mate=1;const go=()=>{if(!scenes.room.sit&&stp()==='hall')director.sit()};
  if(id&&Sign13Data.dialogue[id])$S.dialogue.play(id).then(()=>setTimeout(go,400));else go()}
 // Saturday dusk: up to Mrs. Caldwell at North Hall's front doors and Black Tie begins where he stands (blacktie.js, step bt-card at 6:30). The card
 // and the change of light (golden hour to dusk) happen while she starts talking
 function duskDoor(a,p){if(endTalk.dusk||a.name!=='yard'||$S.busy||Math.hypot(p.x+21.05,p.y-.98)>4.4)return;endTalk.dusk=1;const P=PL();if(P.current())P.close();yardRestore();
  const Y=at('yard');if(Y&&Y.setHour)Y.setHour(18.5);$S.goal();$S.ui.card({date:$S.time.dateLabel(),title:'Black Tie',sub:$S.time.label()},3600)}
 // ---- Friday house time, 9:30-10:30 PM (round 3; spec §1.2, §2.1, §4 #1, §6.2). Outside is out of bounds: Mr. Briggs walks his round with
 // the torch (lodgegate/yardguard.js with lodgegate.js's round: the quad, the arch, the car park), from the first time he steps out after 9:30.
 // Caught: Briggs's lines and a few metres back (never a game over). Adrian, in North Hall's common room, wants the pizza he had sent to the
 // Lodge Gate: carried, it slides if he runs; caught with it, he drops it, Briggs has a slice (play-err-pizza-drop) and stands eating it for
 // twenty-five seconds while Eli gets the box back. Charlie, in 207 for the night, has written Vera's friend a note (play-note-ask, a choice;
 // yes sets note.yes, and mischief's GirlsHouse offer takes it from there, opening/mischief.js). Miss Rook has the lawn and the torch while that runs.
 const HOUSE=21*60+30,clock=()=>(($S.time.get()%1440)+1440)%1440,talkOf=id=>(Sign13Data.dialogue||{})[id]||(Sign13Data.playTodo||{})[id]||null;
 const carrying=()=>{const E=window.Errands13;return !!E&&E.state('pizza')==='taken'&&E.step('pizza')===1};
 function house(a){if(night.adrian||clock()<21*60||a.name==='hall')return;const H=at('hall');if(!H||!H.makeChar||!H.castLook)return;   // in while he isn't looking
  const k=night.adrian=Object.assign(H.makeChar(3.35,26.4,-PI/2,{...H.castLook('adrian'),as:'adrian'}),{still:1,clip:'idle',who:'ADRIAN',home:-PI/2,z:0});for(const l of [H.npcs,H.chars])if(l)l.push(k)}
 function note(a){if(night.note||a.name!=='room'||clock()<HOUSE||$S.busy||PL().busy||PL().ending()||scenes.room.sit||$S.flag('note.asked')||!talkOf('play-note-ask'))return;
  night.note=1;$S.flag('note.asked',1);const C=window.Sign13Choices,ok=!!(C&&C._installed&&typeof C.moment==='function'),L=id=>(talkOf(id)||[]).filter(l=>l&&l.who&&l.text);
  if(ok){const last=L('play-note-ask').pop(),y=L('play-note-yes'),n=L('play-note-no');if(last&&y.length&&n.length)C.moment({id:'note',in:'play-note-ask',after:{who:last.who,text:last.text},
   options:[{key:'yes',tone:'Help',label:'Charlie\u2019s note',say:y[0].text,then:y.slice(1)},{key:'no',tone:'Pass',label:'Not tonight',say:n[0].text,then:n.slice(1)}]})}
  $S.dialogue.play(talkOf('play-note-ask')).then(()=>{const r=ok?C.pick('note'):'yes';if(r==='yes'){$S.flag('note.yes',1);if(!ok&&talkOf('play-note-yes'))$S.dialogue.play(talkOf('play-note-yes'));
   setTimeout(()=>say('<b>Charlie\u2019s note</b>Whitcombe, across the west lawn \u00b7 under Vera\u2019s door',5200),600)}})}
 function dropPizza(where,why){const E=window.Errands13,P=PL();if(!E||!P.PIZZA)return;P.PIZZA[0]=where[0];P.PIZZA[1]=where[1];E.back('pizza',0);drop=null;held=0;
  if(why==='caught'){$S.flag('pizza.dropped',1);eat=25;const t=talkOf('play-err-pizza-drop');if(t)$S.dialogue.play(t)}else{const t=talkOf('play-err-pizza-slide');if(t)$S.dialogue.play(t)}}
 function oob(dt,a){const LG=window.LodgeGate,YG=window.YardGuard;if(!LG||!YG||!window.Stealth)return;
  if(stp()!=='hall'){if(ob){ob.stop();for(const k in ob.chars)ob.chars[k].gone=1;ob=null}return}
  if(clock()<HOUSE||a.name!=='yard')return;const Y=at('yard'),GH=window.GirlsHouse;if(!Y||!Y.makeChar)return;
  if(GH&&(GH.active?GH.active():GH.state==='out')){if(ob)for(const g of ob.sim.guards){g.v=0;if(g.char){g.char.v=0;g.char.clip='idle'}}return}   // the Whitcombe sneak is on (mischief): his round stands still until it is over
  if(!ob){ob=YG.start(Y,{guards:[Object.assign({},LG.GUARD,{route:LG.ROUTE.map(w=>Object.assign({},w))})],barks:LG.BARKS,caught:LG.caught,grace:1.5,
    onCaught(){$S.flag('oob.caught',($S.flag('oob.caught')|0)+1);if(carrying())drop=[Y.player.x,Y.player.y]},onBack(){if(drop)dropPizza(drop,'caught')}});
   const L=talkOf('play-oob-briggs');let w=900;const quiet=()=>GH&&GH.active&&GH.active();if(L)for(const l of L){const ms=1500+l.text.length*40;setTimeout(()=>{if(!quiet())YG.say(l.who,l.text,ms)},w);w+=ms+200}setTimeout(()=>{if(!quiet())YG.tip(LG.TIP,7)},w)}
  if(eat>0){eat-=dt;for(const g of ob.sim.guards){g.v=0;if(g.char){g.char.v=0;g.char.clip='idle'}}return}
  ob.step(dt)}
 function pizzaStep(dt,a,p){const c=carrying();
  if(!c){if(gaitSet){gaitSet=0;if($S.gait==='walk')$S.gait=undefined}held=0;return}
  if(!held){held=1;say('<b>Adrian\u2019s pizza</b>Walk it back to North Hall \u00b7 it slides if you run \u00b7 keep out of the torch',5200)}
  if(a.name!=='yard')return;if($S.gait==null||$S.gait==='run'){$S.gait='walk';gaitSet=1}
  const v=Math.hypot(p.vx||0,p.vy||0);const led=!!(ob&&(ob.caught||ob.walk))||!!(a.scene&&a.scene.sim)||!!drop;slide=v>3.2&&!$S.busy&&!led?slide+dt:Math.max(0,slide-dt*2);if(slide>.9){slide=0;dropPizza([p.x,p.y],'slide')}}
 // Saturday dusk: Father Benedict at the chapel's door, for the candles
 function benedict(){if(night.ben||stp()!=='sat-dusk')return;const Y=at('yard');if(!Y||!Y.makeChar||!Y.castLook)return;
  const k=night.ben=Object.assign(Y.makeChar(11,22.5,PI,{...Y.castLook('benedict'),as:'benedict'}),{still:1,clip:'idle',who:'FATHER BENEDICT',home:PI});Y.chars.push(k)}
 window.PlayNight={routes:()=>{const Y=at('yard'),Q=window.Afternoon&&Afternoon.people,o={};if(Y&&Q)for(const k in HOMES)if(Q[k])o[k]=route(Y,Q[k].x,Q[k].y,HOMES[k]);return {o,AREAS:Y&&Y.AREAS,BOXES:Y&&Y.BOXES}},get ob(){return ob},get eat(){return eat},carrying,dropPizza,night};
 // the "or" line under the objective (WEEKEND-PLAY.md §1.1: "Free until dinner · or: Room 207, turn in"): Friday's window, while free time is left
 // and the objective is not Room 207 already; the period's note from the timetable, then the story's next beat (qa-fix)
 function orLine(w){const box=document.querySelector('.s13-obj');if(!box)return;let el=box.querySelector('.s13-or');const P=PL(),obj=String($S.mission.objective()||''),
   n=w&&w.id==='fri-afternoon'&&stp()==='hall'&&!P.ending()&&!/Room 207/.test(obj)?(window.Wayfind13&&Wayfind13.on()&&Wayfind13.target().kind!=='story'?'':String(P.note()||'')):null,txt=n==null?'':/Room 207/.test(n)?n:(n?n+' \u00b7 ':'')+'or: Room 207, turn in';
  if(!el){if(!txt)return;el=document.createElement('span');el.className='s13-or';el.style.cssText='display:block;margin-top:calc(var(--s13u)*.45);font-size:calc(var(--s13u)*.86);letter-spacing:.14em;text-transform:uppercase;color:#d9b45c;line-height:1.35';box.appendChild(el)}
  if(el.textContent!==txt){el.textContent=txt;el.style.display=txt?'block':'none'}}
 HOOKS.step.push((dt,a,p)=>{const P=PL();if(P&&typeof document!=='undefined')orLine(a&&p&&!director.home?P.current():null);if(!P||!a||!p||director.home)return;
  if(!on){on=1;const I=window.Interact13;if(I){I.add(P.classSpots());if(window.Errands13)I.add(Errands13.spots());
    // economy's photo spot #3 (systems/phone13.js 'vii-pane'): the quad through the clock room's VII pane, the west dial (the Channel 13 radio's pane)
    const PH=window.Phone13,v=PH&&PH.spots&&PH.spots.find(o=>o.id==='vii-pane');if(v)I.add([{id:'play-photo-vii',scene:'wing',at:[21.25,.7],z:13.3,r:1.15,steps:['hall','sat-quad','sat-dusk'],label:v.label,lines:[v.line],when:()=>!$S.flag('photo.vii-pane'),use:()=>PH.snap('vii-pane')}])}
   P.on('start',act=>{const k=active&&active.scene.keys;if(k)for(const n in k)k[n]=0;if(window.Interact13)Interact13.hide();
    // Eli at the bench, the easel or the desk while the teacher talks (characters' MOVES13; the game itself covers the screen)
    const A=window.People&&People.actor;if(act.pose&&typeof MOVES13!=='undefined'&&A&&MOVES13.has(A,act.pose))try{pose=MOVES13.play(A,act.pose,{})}catch(x){pose=null}});
   const unpose=()=>{if(pose)try{pose.stop()}catch(x){}pose=null};P.on('quit',()=>unpose());P.on('done',()=>setTimeout(unpose,2600));
   P.on('done',(act,out)=>{const r=out&&out.reward,bits=[];if(r&&r.cash)bits.push('+$'+r.cash);if(r&&r.rep)bits.push('+'+r.rep+' reputation');
    say('<b>'+act.title+(out.medal?' \u00b7 '+out.medal:out.grade?' \u00b7 '+out.grade:'')+'</b>'+(bits.join(' \u00b7 ')||'Done')+' \u00b7 '+$S.time.label(),3800)});
   P.on('pass',n=>{if(n>0){P._jump=1;say('<b>'+$S.time.label()+'</b>'+P.note(),3200)}});
   P.on('close',()=>yardRestore());
   P.on('ending',(w,why)=>{if(!w)return;say('<b>'+P.note()+'</b>'+(w.endToast?w.endToast(why):'Room 207'),4600);
    // last call on Saturday: Charlie on the radio, Mrs. Caldwell across the grass, as the clock reaches it (Friday's is played at 207's door, below)
    if(why==='time'&&w.lastCallTalk&&w.id!=='fri-afternoon')setTimeout(()=>{if(!$S.busy&&Sign13Data.dialogue[w.lastCallTalk])$S.dialogue.play(w.lastCallTalk)},1800)})}
  // Friday's reaction spots belong to Friday: on Saturday's windows only ours and mischief's show (opening/reactions.js lets Interact13 run there)
  if(!tagged&&window.Interact13&&window.Interact13Data&&Interact13Data.friday){const F=new Set(Interact13Data.friday.opening||[]);if(F.size){tagged=1;for(const sp of Interact13.spots)if(F.has(sp)&&!sp.steps)sp.steps=['hall','room','sneak','courtyard']}}
  P.tick();
  // Saturday 9:55 AM: Adrian, if he got his pizza (play-design's play-adrian-owes), once
  if(stp().startsWith('sat-')&&$S.flag('adrian.backup')&&!$S.flag('play.adrian.texted')){const m=clock();if(m>=9*60+55&&m<12*60&&!$S.busy&&(Sign13Data.texts||{})['play-adrian-owes']){$S.flag('play.adrian.texted',1);$S.phone.receiveScript('play-adrian-owes')}}
  const st=stp();if(st==='sat-dusk'){benedict();duskDoor(a,p)}
  if(st==='hall'||ob){oob(dt,a);if(st==='hall'){pizzaStep(dt,a,p);house(a);note(a)}}
  const w=P.current();if(!w)return;
  if(!shownOpen[w.id]&&!$S.busy&&a.name!=='classroom'){shownOpen[w.id]=1;const k='<kbd>'+($S.input.device==='pad'?'Y':'Tab')+'</kbd>';
   say('<b>Free until '+$S.time.label(P.untilAt(w))+'</b>'+(w.id==='fri-afternoon'?'Chemistry at 3:45 \u00b7 '+((window.Wayfind13&&Wayfind13.firstHint())||'Room 10, Main, third floor')+' \u00b7 the timetable is on the phone '+k:w.id==='sat-morning'?'Tripp can wait \u00b7 Free time is on the phone '+k:'The long light \u00b7 Mrs. Caldwell at North Hall when you\u2019re ready \u00b7 '+k),5600)}
  // a clock jump (an activity or errand booked its minutes, the phone let time go, the clock set) changes the light and the people at once, in view
  // or not: the jump is the cut. Time passing by itself is eased (yardLight). Mischief's 9:35 PM shots found the quad still in daylight after one.
  {const m=clock();if(lastClock!==null&&Math.abs(m-lastClock)>3)P._jump=1;lastClock=m}
  if(w.id==='fri-afternoon'){people(a);ringStep(dt,a,p);friEnd(w,a)}
  if(w.id!=='sat-morning')yardLight(dt,a,P._jump);P._jump=0;
  if(w.id!=='fri-afternoon')return;
  // Room 207's window keeps up with the clock until he sits down (main.js takes over from there); Charlie is in from house time
  const R=scenes.room;if(R&&director.day&&!R.sit){const h=Math.max(15.5,Math.min(22.5,($S.time.get()%1440)/60));R.hour=h;R.mate=smooth(21.4,21.6,h)}})}
