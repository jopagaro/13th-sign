// ---------- free time at Ellery Cove (activities, round 3, 24 Dec 2026; docs/design/WEEKEND-PLAY.md §1.5) on the Rivalry page, step `rivalry-terms` ----------
// Packed after ../../routes/rivalry/story.js (files.txt): W, STORY, offer, objective, near, talk are that page's. The window (play13's sun-cove,
// 3:25-3:55, data in weekend.js) is the start of the step, after the arrival beat at the harbour wall and before Tripp's talk:
//   - while it is open, E where he stands offers the three things at the Cove (the sea wall, the Crab Pot's chowder, the Porsche), in the page's
//     own prompt (W.prompt / W.act, as its 'Tripp' prompt), ten minutes each on the clock; the phone (Free time) can let the afternoon go;
//   - it closes when he walks up to Tripp at the long table (the page's beat 'terms', unchanged), or at 3:55 last call: Charlie's texts
//     (play-sun-lastcall) and the objective stays on Tripp, whose prompt is there all along.
// The Interact13 reaction spots are not used here: this page has its own E (one prompt at a time), so the window's spots go through it.
(()=>{
 if(typeof W==='undefined'||typeof STORY==='undefined'||!STORY||!window.Play13||typeof offer!=='function')return;
 const S=STORY.S,P=window.Play13;if(P.installWords)P.installWords();
 const C={open:0,shown:0,phone:null,busy:0};
 window.CovePlay=C;
 const mine=()=>{const w=P.current();return !!w&&w.id==='sun-cove'};
 const free=()=>W.ph==='cove'&&W.beat==='totripp'&&!W.talking&&!W.busy&&!C.busy&&!W.P.ELI.hide&&!S.busy;
 const spotsNow=()=>P.acts.filter(a=>(a.windows||[]).includes('sun-cove')).map(a=>{const i=P.slotNow(a),x=a.slots&&a.slots[i];return x&&x.place?{a,x}:null}).filter(Boolean);
 async function run(a){C.busy=1;W.busy=true;const e=W.P.ELI;e.want='stand';
  try{await P.start(a.id)}catch(x){console.error(x)}
  W.busy=false;C.busy=0;const n=P.note();if(n&&!P.ending())objective(n+' \u00b7 Tripp at the long table when you\u2019re ready')}
 P.on('ending',w=>{if(!w||w.id!=='sun-cove')return;objective('Tripp \u00b7 at the long table outside the Crab Pot')});
 const offer0=offer;
 offer=function(){
  offer0();
  if(STORY.step!=='rivalry-terms'&&S.mission.step().id!=='rivalry-terms')return;
  P.tick();
  if(!mine()){if(C.open){C.open=0;if(C.phone!==null){S.phone.enabled=C.phone;C.phone=null}}return}
  // Tripp's talk has begun: the window is over (the page's beat, unchanged)
  if(W.beat!=='totripp'&&W.beat!=='arrive'){P.close();return}
  if(W.beat!=='totripp')return;
  if(!C.open){C.open=1;C.phone=S.phone.enabled;S.phone.enabled=true;objective('Free until '+S.time.label(P.untilAt())+' \u00b7 Tripp at the long table when you\u2019re ready')}
  if(W.prompt||!free())return;
  const e=W.P.ELI;
  for(const {a,x} of spotsNow()){if(!P.can(a.id))continue;const [s,xx]=x.place.at;if(near(e,s,xx,x.place.r||1.8)){W.prompt=x.label;W.act=()=>run(a);return}}};
})();
