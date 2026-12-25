// ---------- fights, pranks, stealing and the girls' house on the school page (mischief, 24 Dec 2026; round 2: every free-time window) ----------
// The systems are ../systems/{rep13,mischief13,fight13,prank13,steal13}.js and ../stealth/{kit,girlshouse}.js (libs in build.py); this file
// only tells them about the school: who is who, where things are, when they may act. Packed after main.js (HOOKS, active, scenes, stp, director).
// When: any Play13 window (Friday 3:30-10:30 `hall`, Saturday `sat-quad` 9:50-10:40, `sat-dusk` 5:20-6:25: play13.js P.mischief), Mischief13.ALLOW,
// a step's own `mischief:`, or `#mischief` in the address. Never in a talk, a cutscene, a class (Play13.busy), the car, the Friday sneaks at
// 10:40 PM and 3:30 AM (no window there), or while the girls' house is being crept up on.
// Outdoors (the yard) the systems run with bodies: marks, stashes, kits, fights. Indoors (the Great Hall, the Long Room, the Athletic Building,
// Room 9, North Hall's common room) the things of spec §5.2-5.3 are E spots (Interact13), a line and a consequence, no bodies (the wing's
// people are its own).
{const MX=window.Mischief13,FX=window.Fight13,SX=window.Steal13,PX=window.Prank13,GH=window.GirlsHouse;
 if(MX&&FX){
  const Yd=()=>scenes.yard&&scenes.yard.scene,inA=(Y,x,y)=>Y.AREAS.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]),solid=(Y,x,y)=>!inA(Y,x,y)||Y.BOXES.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);
  const PL=()=>window.Play13,clock=()=>(($S.time.get()%1440)+1440)%1440,hm=(h,m)=>h*60+(m||0),win=()=>{const P=PL();return P&&P.current?P.current():null};
  const flag=(k,v)=>v===undefined?$S.flag(k):$S.flag(k,v),said=id=>!!$S.flag('dlg.'+id);
  const sneaking=()=>!!(GH&&(GH.state==='out'||GH.state==='back'));
  let world=null,mounted=0,setFor='',tries=0;
  // line of sight in the yard: the same world the torch guards use (lodgegate/yardguard.js), made once
  const los=(ax,ay,bx,by)=>{const Y=Yd();if(!world&&Y&&window.Stealth&&window.YardGuard){try{world=Stealth.create({...YardGuard.world(Y.AREAS,Y.BOXES,Y.CARS),guards:[]}).world}catch(e){world=false}}return world?world.los(ax,ay,1.6,bx,by,1.1):true};
  const page={get stage(){return stage},scene:()=>active&&active.name,player:()=>active&&active.scene.player,
   people:()=>{const Y=active&&active.name==='yard'?active.scene:null;return Y?[...(Y.chars||[]),...(Y.npcs||[])]:[]},
   move:(c,dx,dy)=>{const s=active.scene,ox=c.x,oy=c.y;c.x+=dx;c.y+=dy;try{s.collide(c,ox,oy)}catch(e){}},
   hold:on=>{const s=active.scene;s.sim=on?{f:0,r:0,run:false}:null},cam:()=>eyeOf(active),canvas:()=>cv,los,
   free:kind=>active&&active.name==='yard'&&!director.hushed&&!$S.busy&&!(active.scene.CAR&&active.scene.CAR.busy)&&active.scene.state==='play'&&!(window.Sneak&&Sneak.on)&&!(PL()&&PL().busy)&&(kind==='sneak'||!sneaking()),
   spawn:(look,x,y,h,o)=>{const Y=Yd();if(!Y||!Y.castLook)return null;
    if(look==='rook'&&Y.CROWD&&Y.CROWD.t&&!(Y.CROWD.t.info.looks||{}).rook)look='sinclair';            // a page packed before Miss Rook had her own look
    let l=null;try{l=Y.castLook(look)}catch(e){return null}const c=Object.assign(Y.makeChar(x,y,h,{...l,as:String(look).replace(/_(night|tux|shirt)$/,'')}),{home:h,clip:'idle',still:1},o||{});Y.chars.push(c);return c},
   despawn:c=>{const Y=Yd();if(!c||!Y)return;c.gone=1;const i=Y.chars.indexOf(c);if(i>=0)Y.chars.splice(i,1)},
   solid:(x,y)=>{const Y=Yd();return Y?solid(Y,x,y):true},boxes:()=>{const Y=Yd();return Y?Y.BOXES:[]},get yard(){return Yd()}};
  const by=as=>{const Y=Yd();return Y?(Y.chars||[]).find(c=>!c.gone&&(c.as===as||String(c.who||'').toLowerCase()===as))||null:null};
  // play-design's barks and talks (systems/dialogue-play.js)
  const playBark=(key,who,kit)=>{const D=window.Sign13Data,B=D&&D.barks&&D.barks[key],L=(Array.isArray(B)?B:(B&&B.barks)||[]).filter(b=>String(b.who||'').toLowerCase()===who&&(!kit||b.kit===kit||b.thing===kit));return L.length?L[Math.floor(Math.random()*L.length)].text:''};
  const talkOf=id=>((window.Sign13Data||{}).dialogue||{})[id]||null,spoken=id=>(talkOf(id)||[]).filter(l=>l&&l.who&&l.text);
  // overheard lines, one group at a time, while he is free in the yard
  const heard=[];let heardT=0;const overhear=(id,lines)=>{if(flag('mx.heard.'+id))return;const L=lines||spoken(id);if(L.length){flag('mx.heard.'+id,1);heard.push(L)}};
  function stepHeard(dt){if(heardT>0){heardT-=dt;return}if(!heard.length||$S.busy||!active||active.name!=='yard')return;let t=0;for(const l of heard.shift()){const q=l;setTimeout(()=>MX.say(q.who,q.text,1400+q.text.length*45),t);t+=1600+l.text.length*45}heardT=t/1000+3}

  // ---------- the things of spec §5.2-5.3 that go in his pockets (play-design's names: writing/play/words.json kits/things)
  MX.item('kit-owner',{name:'One careful owner (card)',text:'FOR SALE \u00b7 $400 \u00b7 one careful owner. And Tripp\u2019s number. Theo\u2019s lettering.',kind:'kit'});
  MX.item('kit-stink',{name:'Stink bomb',text:'A glass ampoule from the prep room. Do not sit down.',kind:'kit'});
  MX.item('kit-itching',{name:'Itching powder',text:'Rose hips, dried and crushed. Briggs\u2019s roses, the old way.',kind:'kit'});
  MX.item('kit-cushion',{name:'Whoopee cushion',text:'Rhys\u2019s catalogue, three dollars. Pink.',kind:'kit'});
  MX.item('kit-tapes',{name:'Name tapes and a needle',text:'C. WHITMORE and L. T. KINGSLEY III, unpicked.',kind:'kit'});
  MX.item('kit-board',{name:'Gold paint',text:'Briggs\u2019s, for the weathervane. A sable brush.',kind:'kit'});
  MX.item('cufflinks',{name:'Cufflinks (not yours)',text:'Gold, a crest. Tripp\u2019s grandfather\u2019s.',kind:'loot'});
  MX.item('regents-cup',{name:'The Regents Cup',text:'Silver, two handles, the First Eight\u2019s names. Heavier than it looks.',kind:'loot'});
  MX.item('tart',{name:'Treacle tart',text:'A slice, in a napkin. Mrs. Caldwell would take it as a bribe.',kind:'gift'});
  MX.item('cologne',{name:'Fitz\u2019s cologne',text:'It costs more than the locker.',kind:'loot'});
  MX.item('protein-bar',{name:'A protein bar',text:'Brooks\u2019s. Peanut. Half of it.',kind:'loot'});
  MX.item('ford-cards',{name:'Ford\u2019s cards',text:'A deck. Fifty-one.',kind:'loot'});
  MX.item('kip-watch',{name:'Kip\u2019s stopwatch',text:'It has his best two hundred on it. It isn\u2019t good.',kind:'loot'});

  // ---------- Friday, 3:30 to 10:30 PM, the quad and the grounds (step `hall`)
  // The Regents, Ashby, Darius and Theo are the story's until their talks are over (chirp, shortcut): nobody fights or robs them before.
  // Marks: Sam, Hugo, Ford, Kip. Rhys sells whoopee cushions from the bench by the north path. Briggs's roses by the porch give itching powder;
  // the laundry's back door (till five) the name tapes; Briggs's workshop (while he is out of it) the gold paint. Carrow's door: Fitz's blazer on
  // the lobby rail inside it (reached in for: Carrow's lobby is not walkable on Friday, its door stays drawn shut), Tripp's dish with his cufflinks (at dinner, 6:00-6:45), the common room's vent beside it for a stink bomb.
  const CARROW={door:[11,-19.35],rail:[11.55,-19.45],dish:[10.45,-19.45],vent:[13.05,-19.7]};
  let fri=null;
  function friQuad(){const Y=Yd(),AF=window.Afternoon,Q=AF&&AF.people;if(!Y||!Q||!Q.TRIPP)return false;
   fri={Q};FX.places.hedges=window.YardGuard?YardGuard.hedges().filter(h=>h[4]<1).map(h=>h.slice(0,4)):[];
   storyHold();
   SX.mark({who:'sam',item:'ipod',glance:false,missed:'Has anybody seen my\u2026 Is it Friday?'});
   SX.mark({who:'hugo',item:'ski-pass',glance:{every:[6,10],dur:1.5,tell:.6}});
   SX.mark({who:'ford',item:'ford-cards',glance:{every:[2.5,5],dur:1.2,tell:.5}});
   SX.mark({who:'kip',item:'kip-watch',glance:{every:[2,4],dur:1.1,tell:.45}});
   // Rhys, on the bench by the north-west path till six, with the catalogue
   if(clock()<hm(18)&&!by('rhys')){const r=page.spawn('s12',-13.4,3.11,Math.PI,{clip:'sit',z:0,mname:'rhys',mlabel:'Rhys',who:'RHYS'});if(r)fri.rhys=r}
   MX.spot({id:'mx-rhys',kind:'buy',r:1.5,at:()=>fri&&fri.rhys&&!fri.rhys.gone?[fri.rhys.x,fri.rhys.y-.55]:null,label:'Buy a whoopee cushion from Rhys \u00b7 $3',
    when:()=>!MX.has('kit-cushion')&&!flag('got.cushion')&&clock()<hm(18),
    use:()=>{if(!MX.spend(3,'Rhys \u00b7 a whoopee cushion')){MX.say('RHYS','Three dollars. It\u2019s a catalogue, not a charity.',1800);return}flag('got.cushion',1);MX.give('kit-cushion');MX.say('RHYS','Pink was all they had. Pink is louder.',1900)}});
   // itching powder: rose hips off Briggs's roses by the porch (Chemistry gold gives it too)
   PX.kit({id:'itching',name:'Itching powder',text:'Rose hips, dried and crushed. Briggs\u2019s roses, the old way.',kind:'plant',
    pickup:{at:[-20.75,4.6,.6],label:'Pick rose hips (itching powder, the old way)',when:()=>clock()<hm(21,30)},
    targets:[{id:'fitz-blazer',at:CARROW.rail,owner:'fitz',r:1.0,label:'Reach in at Carrow\u2019s door \u00b7 itching powder in Fitz\u2019s blazer',when:()=>clock()<hm(18)}],chain:itching});
   // a stink bomb (Chemistry silver): Carrow's common room vent, or the chapel door
   PX.kit({id:'stink',name:'Stink bomb',text:'A glass ampoule from the prep room. Do not sit down.',kind:'throw',range:9,
    targets:[{id:'carrow',at:CARROW.vent,r:1.6,label:'Carrow\u2019s vent'},{id:'chapel',at:[11,23.0],r:2.5,label:'the chapel door'}],chain:stink});
   // name tapes: the laundry, its back door onto the service yard, till five
   PX.kit({id:'tapes',name:'Name tapes and a needle',text:'C. WHITMORE and L. T. KINGSLEY III, unpicked.',kind:'plant',
    pickup:{at:[-35.25,39.6,.9],label:'The laundry: the sewing kit on the table',when:()=>clock()<hm(17)},
    targets:[{id:'shirts',at:[-35.25,41.1],r:1.0,hold:1.6,label:'Swap Tripp\u2019s name tapes for Charlie\u2019s',when:()=>clock()<hm(17)}],chain:tapes});
   // gold paint: Briggs's workshop, while he is on the quad (till 4:30) or at the Kitchen Court (6:00-6:45)
   PX.kit({id:'board',name:'Gold paint',text:'Briggs\u2019s, for the weathervane. A sable brush.',kind:'plant',
    pickup:{at:[-55.3,34.6,1.0],label:'Briggs\u2019s workshop: a tin of gold paint',when:()=>clock()<hm(16,30)||clock()>=hm(18)&&clock()<hm(18,45)},targets:[]});
   // Tripp's cufflinks, from the dish inside Carrow's door, while he is at dinner
   SX.stash({id:'tripp-cufflinks',at:CARROW.dish,label:'Reach in at Carrow\u2019s door \u00b7 Tripp\u2019s dish',item:'cufflinks',owner:'tripp',hold:1.2,when:()=>clock()>=hm(18)&&clock()<hm(18,45)});
   return true}
  // the story's people, kept out of it until their talks are done
  function storyHold(){if(!fri)return;const Q=fri.Q,keep=(k,on)=>{const c=Q[k];if(!c)return;if(on)Object.assign(c,{mfight:false,mcrowd:false,mrespond:false,mwitness:false,mbusy:true});else{delete c.mfight;delete c.mcrowd;delete c.mrespond;delete c.mwitness;delete c.mbusy}};
   const chirp=said('chirp'),short=said('shortcut');for(const k of ['TRIPP','BROOKS','FITZ','ASHBY','HOLLIS'])keep(k,!chirp);for(const k of ['DARIUS','THEO'])keep(k,!short);
   if(Q.TRIPP)Q.TRIPP.mfight=false;                                                      // never (spec §5.1): Brooks steps in
   // Theo's card, made for Tripp's M6, after the green door (spec §5.2 #1)
   if(short&&!flag('got.owner')){flag('got.owner',1);MX.give('kit-owner');MX.toast('Theo\u2019s card','For Tripp\u2019s M6 \u00b7 under the wiper, tomorrow')}}

  // ---------- Saturday morning on the quad (sat-quad): Fitz on a bench, the morning's people as marks, Theo's shoebox under the porch bench,
  // Coach Donnelly by the north lawn. Tripp, Brooks, Ashby, Charlie and Sebastian are in the story: never fought, never sent running.
  function satQuad(){const Y=Yd();if(!Y)return false;
   if(!by('callum')||!by('donnelly'))return false;                   // saturday.js's people are not out yet
   for(const n of ['tripp','brooks','ashby','charlie','sebastian']){const c=by(n);if(c)Object.assign(c,{mfight:false,mcrowd:false,mrespond:false,mbusy:n!=='ashby',mwitness:n==='ashby'||n==='sebastian'?undefined:false})}
   const fitz=by('fitz')||page.spawn('fitz_shirt',-13.4,3.35-.24,Math.PI,{clip:'sit',mname:'fitz',mlabel:'Fitz',mnear:.55,mrole:'regent'});
   if(fitz){fitz.who='FITZ';MX.glancer(fitz,{every:[4.5,8.5],dur:1.4,tell:.6,range:5})}
   FX.places.hedges=window.YardGuard?YardGuard.hedges().filter(h=>h[4]<1).map(h=>h.slice(0,4)):[];
   SX.mark({who:'sam',item:'ipod',glance:false,missed:'Has anybody seen my\u2026 Is it Saturday?'});
   SX.mark({who:'cyrus',item:'money-clip',cash:60,label:'Cyrus\u2019s money clip',glance:{every:[3,6],dur:1.2,tell:.5}});
   SX.mark({who:'hugo',item:'ski-pass',glance:{every:[6,10],dur:1.5,tell:.6}});
   SX.mark({who:'pierce',item:'betting-slip',glance:{every:[1.8,3.4],dur:1.1,tell:.45}});
   // Fitz's blazer hangs on Carrow's lobby rail, inside the door (spec §5.2 #3): go through it, or powder it
   SX.stash({id:'fitz-blazer',at:CARROW.rail,label:'Reach in at Carrow\u2019s door \u00b7 go through Fitz\u2019s blazer',item:'fitz-comb',owner:'fitz',hold:1.3,when:()=>!MX.has('kit-itching')});
   PX.kit({id:'itching',name:'Itching powder',text:'Theo\u2019s label: \u201cDO NOT.\u201d Underlined.',kind:'plant',pickup:{at:[-19.35,1.15,.45],label:'Take Theo\u2019s itching powder'},
    targets:[{id:'fitz-blazer',at:CARROW.rail,owner:'fitz',r:1.0,label:'Reach in at Carrow\u2019s door \u00b7 itching powder in Fitz\u2019s blazer'}],chain:itching});
   PX.kit({id:'stink',name:'Stink bomb',text:'\u201cCHAPEL.\u201d In Theo\u2019s handwriting.',kind:'throw',range:9,pickup:{at:[-19.35,-1.15,.45],label:'Take Theo\u2019s stink bomb'},
    targets:[{id:'chapel',at:[11,23.0],r:2.5,label:'the chapel door'},{id:'carrow',at:CARROW.vent,r:1.6,label:'Carrow\u2019s vent'}],chain:stink});
   m6Card();
   // what Friday left behind, overheard as the morning goes on
   if(flag('sneak.whitcombe')==='delivered')overhear('play-note-back');else if(flag('sneak.whitcombe')==='caught-sloane')overhear('play-note-graded');
   if(flag('prank.tapes'))overhear('play-prank-tapes');
   if(flag('cup.shown'))overhear('play-steal-cup');
   if(flag('steal.fitz-locker'))overhear('play-steal-locker');
   if(flag('n2o.got'))overhear('play-chem-missing');   // chem-heist: Mr. Thackeray has counted his bottles
   return true}
  // Saturday at dusk (sat-dusk): the M6 back at the turning circle, nose to the Lodge Gate (saturday.js carPark): the card, a lean on it
  function satDusk(){const Y=Yd();if(!Y||!m6())return false;generic();m6Card();
   MX.spot({id:'mx-alarm',kind:'prank',r:1.1,at:()=>{const c=m6();return c?side(c,-1.6,1.2):null},label:'Lean on the M6',when:()=>!flag('prank.alarm'),use:alarm});
   if(flag('cup.shown'))overhear('play-steal-cup');
   return true}
  // Tripp's M6: wherever saturday.js has it (on the quad's grass in the morning, the turning circle in the evening, driven between)
  const m6=()=>{const Y=Yd();return Y&&Y.CARS?Y.CARS.find(c=>c.mesh==='v10'&&!c.gone)||null:null};
  const side=(c,f,s)=>{const F=[Math.sin(c.h),Math.cos(c.h)],R=[Math.cos(c.h),-Math.sin(c.h)],a=[c.x+F[0]*f+R[0]*s,c.y+F[1]*f+R[1]*s],b=[c.x+F[0]*f-R[0]*s,c.y+F[1]*f-R[1]*s];
   // the side away from Tripp's talk on the quad (walking up to him starts it: saturday.js, within 3.3 m of (8.75, -4.15))
   const d=q=>Math.hypot(q[0]-8.75,q[1]+4.15);return d(a)>d(b)?a:b};
  function m6Card(){
   PX.kit({id:'owner',name:'One careful owner (card)',text:'FOR SALE \u00b7 $400 \u00b7 one careful owner. And Tripp\u2019s number. Theo\u2019s lettering.',kind:'plant',
    targets:[{id:'m6',at:()=>{const c=m6();return c?side(c,.55,1.3):null},owner:'tripp',r:1.1,hold:1.2,label:'Theo\u2019s card under the M6\u2019s wiper'}],chain:card});
   MX.mark('m6-card',{kind:'item',at:()=>{const c=m6();return c&&flag('tripp.calls')?[c.x+Math.sin(c.h)*.55,c.y+Math.cos(c.h)*.55,1.12]:null},color:'#f4f1e6'});
   // economy's photo spot #2 (systems/phone13.js 'm6-card'): the card on the car
   MX.spot({id:'mx-m6-photo',kind:'photo',r:2.4,cone:1.1,at:()=>{const c=m6();return c&&flag('tripp.calls')?[c.x+Math.sin(c.h)*.55,c.y+Math.cos(c.h)*.55]:null},
    label:'Photograph the M6',when:()=>!!flag('tripp.calls')&&!flag('photo.m6-card')&&!!window.Phone13,use:()=>{try{Phone13.snap('m6-card')}catch(e){console.error(e)}}})}
  function card(x){flag('tripp.calls',1);x.rep('crew',2,'Theo\u2019s card on the M6');MX.toast('Under the wiper','FOR SALE \u00b7 $400 \u00b7 one careful owner');
   x.after(2.5,()=>MX.say('ELI','Tripp will never know who.',1500))}
  // a lean on the M6: the alarm; Mr. Briggs comes down from the arch, looks at the car, looks at Carrow, goes
  function alarm(){flag('prank.alarm',1);MX.spendTime(10);const c=m6();if(!c)return;MX.toast('WEE-OO WEE-OO','The M6\u2019s alarm');
   setTimeout(()=>{const b=page.spawn('briggs',0,-29,Math.PI,{who:'MR. BRIGGS',mname:'briggs',mrole:'staff',mfight:false,mcrowd:false,mrespond:false});if(!b)return;
    PX.walkers.push({c:b,to:[c.x-1.6,c.y+2.2],speed:1.4,then:()=>{MX.say('MR. BRIGGS',playBark('play-prank','mr. briggs','alarm')||'That alarm. Again. That\u2019s a German alarm.',2600);
     setTimeout(()=>PX.walkers.push({c:b,to:[0,-29],speed:1.2,then:k=>page.despawn(k)}),3400)}})},2200)}

  // ---------- the chains
  // itching powder in Fitz's blazer: the next time we see him, he scratches through it (spec: "The next time we see him")
  function itching(x){const t=x.target&&x.target.id;flag('prank.itching.fitz',1);x.rep('carrow',-4,'Itching powder in Fitz\u2019s blazer');x.rep('crew',3,'Fitz\u2019s blazer');
   x.after(1.2,()=>MX.say('ELI',t==='fitz-blazer'?'Italian wool. It\u2019ll go with anything.':'There.',1400))}
  let scratchT=6;function scratching(dt){if(!flag('prank.itching.fitz'))return;const f=by('fitz');if(!f||f.mfighting)return;const p=Yd()&&Yd().player;if(!p||Math.hypot(f.x-p.x,f.y-p.y)>14)return;
   if((scratchT-=dt)>0)return;scratchT=7+Math.random()*5;MX.body(f,'scratch',{dur:2.6});
   if(!flag('mx.fitzItchSaid')){flag('mx.fitzItchSaid',1);MX.say('FITZ',playBark('play-prank','fitz','itch')||'My blazer\u2019s itchy. Is it the wool? It\u2019s never the wool.',2600)}
   else if(Math.random()<.35)MX.say('FITZ','It\u2019s Italian. It shouldn\u2019t do this.',1800)}
  // a stink bomb: at the chapel door Father Benedict comes out; at Carrow's vent the house empties, slowly and with dignity, and Briggs has a word
  function stink(x){const t=x.target&&x.target.id;
   x.mark('stink-cloud',{kind:'cloud',at:[x.x,x.y,1.0],color:'rgba(170,190,120,.9)',alpha:.5,r:t?1.2:.9});
   let a=.5;const fade=setInterval(()=>{a-=.02;if(a<=0){clearInterval(fade);x.mark('stink-cloud')}else x.mark('stink-cloud',{alpha:a})},400);
   for(const c of x.near(t?9:6))if(MXok(c))x.flee(c,[x.x,x.y],6);
   if(t==='carrow'){flag('prank.stink.carrow',1);x.rep('crew',3,'Carrow\u2019s vent');x.rep('carrow',-3,'Carrow\u2019s vent');
    x.after(3,()=>MX.say('ASHBY',playBark('play-prank','ashby','stink')||'Something has died in the vent. Something rich.',2400));
    x.after(9,()=>{const L=spoken('play-prank-stink');MX.say('MR. BRIGGS',L.length?L[0].text:'Who\u2019s dead in Carrow.',2200)});return}
   if(t!=='chapel')return;
   x.after(1.2,()=>{const b=x.spawn('benedict',11,23.1,Math.PI,{who:'BENEDICT',mname:'benedict',mlabel:'Father Benedict',mrole:'staff',mfight:false,mcrowd:false,mrespond:false});if(!b)return;
    x.walk(b,[11,20.8],1.2,()=>{x.body(b,'cough',{dur:2});x.say(b,'Brimstone. Bit early for that.');
     setTimeout(()=>{const p=MX.player();if(p&&MX.sees(b,p.x,p.y,{range:14}))x.say(b,'Mr. Ophiuchus. I didn\u2019t see anything. I\u2019d like that noted.');else x.say(b,'Somebody owes the chapel a candle.');
      setTimeout(()=>x.walk(b,[11,23.1],1.1,()=>x.despawn(b)),4200)},2600)})});
   x.rep('crew',2,'The stink bomb at the chapel')}
  // name tapes: Saturday morning Charlie wears a shirt far too good for him (play-prank-tapes, overheard on the quad)
  function tapes(x){flag('prank.tapes.swapped',1);x.rep('crew',2,'The name tapes');x.after(1,()=>MX.say('ELI','C. WHITMORE. In Tripp\u2019s collar. Sea Island cotton.',2200))}
  const MXok=c=>!c.mbusy&&c.mcrowd!==false&&MX.role(c)!=='staff';
  // Sunday at the car park, and any other step a window opens: whoever is about can be fought or robbed; no set pieces
  function generic(){FX.places.hedges=window.YardGuard?YardGuard.hedges().filter(h=>h[4]<1).map(h=>h.slice(0,4)):[];return true}

  // ---------- indoors, Friday and Saturday's windows: E spots (Interact13), a line and what it does. [x, y] and z in the scene's own frame
  const W0=.3,LR=4.9,ATH=0;                                   // the Great Hall's floor, the Long Room's, the Athletic Building's (campus metres)
  const open=()=>!!win()&&!(PL()&&PL().busy)&&!MX.blocked.size;
  const friAt=(a,b)=>stp()==='hall'&&clock()>=a&&clock()<b,satWin=()=>/^sat-/.test(stp())&&!!win();
  const athOpen=()=>friAt(hm(15,30),hm(20))||satWin();         // spec §2.1: the lobby till 8 on Friday, open on Saturday
  const medal=id=>flag('play.class.'+id),steady=()=>['silver','gold'].includes(medal('class-art'));
  const INSIDE=[
   // the Great Hall: Pembroke's chair at the high table (grace at six), the servery's treacle tart at dinner
   {id:'mx-chair-pembroke',scene:'wing',at:[28.15,18.2],z:W0+.36,r:1.3,label:'Pembroke\u2019s chair \u00b7 the whoopee cushion',when:()=>open()&&friAt(hm(15,30),hm(18))&&MX.has('kit-cushion')&&!flag('prank.cushion.pembroke'),
    lines:['Under the cushion of the middle chair. Grace is at six.'],use:()=>{MX.take('kit-cushion');flag('prank.cushion.pembroke',1);flag('prank.cushion',1);MX.spendTime(10)}},
   {id:'mx-servery',scene:'wing',at:[23.4,18.7],z:W0,r:1.4,label:'The servery \u00b7 a slice of treacle tart',when:()=>open()&&friAt(hm(18),hm(18,45))&&!flag('steal.tart'),
    lines:['Treacle tart, for the masters. One slice is a rounding error.'],use:()=>{flag('steal.tart',1);MX.give('tart');MX.spendTime(5)}},
   // the Long Room: Miss Sinclair's chair before prep; Ashby's desk (the high table) in prep, his notebook and his keys
   {id:'mx-chair-sinclair',scene:'wing',at:[7.95,22.35],z:LR,r:1.3,label:'Miss Sinclair\u2019s chair \u00b7 the whoopee cushion',when:()=>open()&&friAt(hm(15,30),hm(19,30))&&MX.has('kit-cushion')&&!flag('prank.cushion.sinclair'),
    lines:['Her chair for prep. She sits down at half past seven exactly.'],use:()=>{MX.take('kit-cushion');flag('prank.cushion.sinclair',1);flag('prank.cushion',1);MX.spendTime(10);sinclairCushion()}},
   {id:'mx-ashby-book',scene:'wing',at:[6.2,23.6],z:LR,r:1.3,label:'Ashby\u2019s notebook, on the monitor\u2019s desk',when:()=>open()&&friAt(hm(19,30),hm(21,30))&&!flag('steal.ashby-notebook')&&!MX.has('ashby-notebook'),
    lines:['Small, black, every name in the school. Mine on four pages.'],use:()=>{flag('steal.ashby-notebook',1);MX.give('ashby-notebook');const n=MX.demerits();MX.clearDemerits();if(n)MX.toast('Demerits gone',n+' \u00b7 Ashby\u2019s book is the only record');MX.spendTime(5)}},
   {id:'mx-ashby-keys',scene:'wing',at:[6.2,22.4],z:LR,r:1.3,label:'Ashby\u2019s keys, beside it',when:()=>open()&&friAt(hm(19,30),hm(21,30))&&!flag('steal.prefect-keys')&&!MX.has('prefect-keys'),
    lines:['A prefect\u2019s ring. Carrow, the Long Room, the Athletic Building. And one marked W.'],use:()=>{flag('steal.prefect-keys',1);MX.give('prefect-keys');MX.spendTime(5)}},
   // the Athletic Building: the trophy case (a paperclip's work), the honours board over the stair, the open lockers
   {id:'mx-cup',scene:'wing',at:[-43.6,-41.45],z:ATH,r:1.3,label:'The trophy case \u00b7 the Regents Cup',when:()=>open()&&athOpen()&&!flag('steal.cup')&&!flag('cup.shown'),
    lines:['The lock is a paperclip\u2019s work. The Cup is a lamp\u2019s worth of silver.'],use:()=>{flag('steal.cup',1);MX.give('regents-cup');MX.spendTime(5)}},
   {id:'mx-board',scene:'wing',at:[-46.2,-45.2],z:ATH,r:1.6,label:'The honours board \u00b7 gold paint',when:()=>open()&&athOpen()&&MX.has('kit-board')&&!flag('prank.board'),
    lines:[{when:()=>steady(),text:'THE KINGSLEY FAMILY, 1998. (CHECK CLEARED 2001.) In matching gilt.'},{when:()=>!steady(),text:'My hand isn\u2019t steady enough for gilt. Art would fix that.'}],
    use:()=>{if(!steady())return;MX.take('kit-board');flag('prank.board',1);MX.rep('crew',4,'The honours board');MX.rep('carrow',-4,'The honours board');MX.spendTime(10)}},
   {id:'mx-locker-brooks',scene:'wing',at:[-49.2,-41.4],z:ATH,r:1.1,label:'Brooks\u2019s locker (open)',when:()=>open()&&athOpen()&&!flag('steal.brooks-locker'),
    lines:['Twenty dollars and half a protein bar. Peanut.'],use:()=>{flag('steal.brooks-locker',1);MX.earn(20,'Brooks\u2019s locker');MX.give('protein-bar');MX.spendTime(5)}},
   {id:'mx-kit-brooks',scene:'wing',at:[-49.2,-41.4],z:ATH,r:1.1,label:'Itching powder in Brooks\u2019s games kit',when:()=>open()&&athOpen()&&flag('steal.brooks-locker')&&MX.has('kit-itching')&&!flag('prank.itching.brooks'),
    lines:['In the shorts. Games is at quarter past five, and tomorrow is a long drive.'],use:()=>{MX.take('kit-itching');flag('prank.itching.brooks',1);flag('prank.itching',(+flag('prank.itching')||0)+1);MX.rep('crew',2,'Brooks\u2019s kit');MX.spendTime(10)}},
   {id:'mx-locker-fitz',scene:'wing',at:[-51.0,-41.4],z:ATH,r:1.1,label:'Fitz\u2019s locker (open)',when:()=>open()&&athOpen()&&!flag('steal.fitz-locker'),
    lines:['A cologne that costs more than the locker.'],use:()=>{flag('steal.fitz-locker',1);MX.give('cologne');MX.spendTime(5)}},
   {id:'mx-locker-hollis',scene:'wing',at:[-52.8,-41.4],z:ATH,r:1.1,label:'Hollis\u2019s locker (open)',when:()=>open()&&athOpen()&&!flag('steal.hollis-locker'),
    lines:['Thirty dollars, folded round his father\u2019s card. I leave the card.'],use:()=>{flag('steal.hollis-locker',1);MX.earn(30,'Hollis\u2019s locker');MX.spendTime(5)}},
   // Mr. Thackeray's prep room (behind Room 10's board, Main's third floor: lab-room's ROOM10), with the key Eli kept from Friday's heist (chem-heist): Saturday.
   // At the prep-room door, from the lab side (ROOM10.prepDoor 29.85,-8.06)
   {id:'mx-prep-room',scene:'wing',at:[29.85,-7.55],z:8.1,r:1.2,label:'Room 10 \u00b7 the prep-room door (your key) \u00b7 Thackeray\u2019s cupboard',when:()=>open()&&satWin()&&!!flag('key.prep-room')&&!flag('steal.prep-room'),
    lines:['Thackeray\u2019s cupboard. Labelled in his hand: DO NOT, and under it, in Theo\u2019s: DO.'],use:()=>{flag('steal.prep-room',1);MX.give('kit-stink');MX.give('kit-itching');MX.spendTime(5)}},
   // North Hall's common room: the Cup on the mantel (hall frame)
   {id:'mx-cup-mantel',scene:'hall',at:[6.1,25],z:0,r:1.6,label:'Put the Regents Cup on the mantel',when:()=>MX.has('regents-cup')&&!flag('cup.shown'),
    lines:['On the mantel, with a lampshade on it. It\u2019s a lamp now.'],use:()=>{MX.take('regents-cup');flag('cup.shown',1);MX.rep('crew',8,'The Regents Cup in the common room');MX.rep('carrow',-5,'The Regents Cup')}}];
  // the payoffs inside: grace at dinner (dinner's own talk after Pembroke's), Miss Sinclair at prep (before English)
  function wrapDinner(){const P=PL(),d=P&&P.act&&P.act('dinner');if(!d||d.mxWrapped)return;d.mxWrapped=1;const old=d.play;
   d.play=ctx=>{const L=flag('prank.cushion.pembroke')&&!flag('prank.cushion.pembroke.paid')?talkOf('play-prank-cushion-pembroke'):null;if(!L)return old(ctx);flag('prank.cushion.pembroke.paid',1);
    return $S.dialogue.play(L).then(()=>{MX.rep('crew',3,'Grace');const B=playBark('play-prank','nate','cushion');if(B)MX.say('NATE',B,1800);return old(ctx)})}}
  function sinclairCushion(){const P=PL(),e=P&&P.act&&P.act('class-english'),D=window.Sign13Data;if(!e||!D||!D.dialogue)return;const L=talkOf('play-prank-cushion-sinclair');if(!L)return;
   const id='play-mx-eng-cushion';D.dialogue[id]=[...L,...(talkOf(e.intro)||[])];e.mxIntro=e.intro;e.intro=id;
   if(P.on&&!e.mxHooked){e.mxHooked=1;P.on('start',a=>{if(a===e&&e.intro===id)setTimeout(()=>{e.intro=e.mxIntro;flag('prank.cushion.sinclair.paid',1)},0)})}}
  // Tripp's cufflinks to Raj, a third of what they're worth (spec §5.3: $60)
  function fence(){MX.spot({id:'mx-raj',kind:'buy',r:1.5,at:()=>{const r=by('raj');return r?[r.x,r.y]:null},label:'Sell Raj Tripp\u2019s cufflinks \u00b7 $60',when:()=>MX.has('cufflinks'),
   use:()=>{MX.take('cufflinks');MX.earn(60,'Raj \u00b7 the cufflinks');flag('steal.cufflinks.sold',1);const L=spoken('play-steal-raj');let t=0;for(const l of L){const q=l;setTimeout(()=>MX.say(q.who,q.text,1500),t);t+=1700}}})}

  // ---------- Saturday detention (spec §5.1): three demerits by the end of Friday, and Saturday's window begins with Ashby in the Long Room.
  // A short comic scene that costs twenty minutes of the window, never a fail: play-detention-start, the window, play-detention-caught. Served,
  // the demerits are gone.
  let detT=0;function detention(dt){if(flag('detention.done')||stp()!=='sat-quad')return;const w=win();if(!w||w.id!=='sat-morning'||$S.busy||PL().busy)return;
   if((detT+=dt)<2)return;const n=flag('play.demerits.fri');                         // unset (a page started on Saturday): what he has now is Friday's
   if((n==null?MX.demerits():+n||0)<3){flag('detention.done','none');return}
   flag('detention.done',1);
   const a=talkOf('play-detention-start'),b=talkOf('play-detention-caught');
   (a?$S.dialogue.play(a):Promise.resolve()).then(()=>{const m=PL().advance(20);MX.toast('Saturday detention',(m||20)+' minutes \u00b7 the Long Room, Ashby minding');return b?$S.dialogue.play(b):null})
    .then(()=>{MX.clearDemerits();flag('play.demerits.fri',0)})}

  // ---------- the girls' house: Friday, house time (9:30-10:30 PM), once Charlie's note has been said yes to in Room 207 (opening/play.js, flag
  // note.yes). Spec §6.2 has it on Friday only: not done then, nothing (§6.6), so there is no second chance on the walk home on Saturday night.
  function whitcombe(a){if(!GH||GH.state||!flag('note.yes')||flag('sneak.whitcombe')||a.name!=='yard')return;const w=win();if(!w||!/^fri/.test(w.id)||clock()<hm(21,30))return;GH.offer(page)}

  // ---------- every frame
  HOOKS.step.push((dt,a,p)=>{try{
   if(!a)return;const id=stp();
   if(!mounted){mounted=1;MX.mount(page);window.Rep13&&Rep13.boot&&Rep13.boot();if(window.Interact13&&Interact13.add)Interact13.add(INSIDE);fence()}
   if(id!==setFor&&a.name==='yard'&&Yd()){
    if(setFor){SX&&SX.clear();PX&&PX.clear();if(FX.active)FX.end('off');fri=null;for(const k of ['mx-rhys','mx-alarm','mx-m6-photo'])MX.unspot(k);MX.mark('m6-card');fence()}
    const ok=id==='hall'?friQuad():id==='sat-quad'?satQuad():id==='sat-dusk'?satDusk():MX.ALLOW[id]||MX.force?generic():true;
    if(ok||id!=='hall'&&++tries>600){setFor=id;tries=0}}
   if(id==='hall'){storyHold();wrapDinner();if(fri&&fri.rhys&&!fri.rhys.gone&&clock()>=hm(18)&&a.name!=='yard'){page.despawn(fri.rhys);fri.rhys=null}}
   if(id==='room'&&flag('play.demerits.fri')==null)flag('play.demerits.fri',MX.demerits());   // the count that sends him to Saturday detention
   detention(dt);
   // the Regents pick a fight once they think little enough of him (Brooks on Friday, once the chirp is over; Fitz on Saturday)
   if(a.name==='yard'&&!FX.active&&window.Rep13&&Rep13.get('carrow')<=-2&&!flag('fight.provoked')&&MX.allowed('fight')){
    const f=id==='sat-quad'?by('fitz'):id==='hall'&&said('chirp')?by('brooks'):null;if(f&&!f.gone&&!f.mbusy&&Math.hypot(f.x-p.x,f.y-p.y)<2.6){flag('fight.provoked',1);FX.provoke(f,id==='sat-quad'?'Elliot. A word.':'Ophiuchus. Over here.')}}
   if(a.name==='yard'){MX.tick(dt);scratching(dt);stepHeard(dt)}else{if(MX.bars||MX.prompt){MX.bars=null;MX.prompt=null;MX.hint('')}MX.tickHud(dt)}          // indoors: lines still run their time (Whitcombe's are said in the hall)
   whitcombe(a);
   if(GH&&GH.state)GH.step(dt)}catch(e){console.error(e)}});
  // tests (docs/polish/tools/mischief): where things are
  window.MischiefTest={page,by,satQuad,friQuad,satDusk,m6,INSIDE,CARROW,setFor:()=>setFor}}}
