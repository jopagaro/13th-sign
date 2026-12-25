// ---------- a road as a step of the run (../systems): chapter card, what is said and texted on the way, the result, the hand-over ----------
// One file for every road that has lines in Sign13Data.road[ROUTE.id]. Last name in the road's files.txt, after the systems scripts and the
// road's own files. Opened alone, with a plain #next= or with ?test, none of this does anything.
if(!testing&&/[#&]m=/.test(location.hash)&&window.Sign13&&Sign13Data.road&&Sign13Data.road[ROUTE.id])(()=>{
 const S=window.Sign13,D=window.Sign13Data,T=D.road[ROUTE.id];
 // the kit skips its title screen for #from=; main.js reads the address after this file has run
 if(!/[#&]from=/.test(location.hash))history.replaceState(null,'','#from=story&'+location.hash.slice(1));
 const style=document.createElement('style');style.textContent='.s13{font-style:normal;font-weight:normal}.s13-obj{display:none}.s13.racing .s13-obj{display:block}';document.head.append(style);
 S.phone.enabled=false;S.boot({manual:true,fadeIn:false});
 if(!S.mission.here){S.ui.fade(false,1);return}
 // siberia-exits (23 Dec): reached by a join, the intro (fly-by, the talk on the line, the countdown) starts when the held picture of the page before
 // has gone. In the Mac app a slow page (Going Home: 10 to 20 s) was ready, and its intro running, under the held picture, so the first lines on the
 // grid played unseen. main.js calls start() at ready; the menu it draws until then is under the held picture. Released at most 2 s after ready.
 if(S.join.arriving&&typeof start==='function'){const start0=start;start=d=>{if(S.join.released)return start0(d);S.join.whenShown(()=>{if(phase==='menu')start0(d)})}}
 // on a page that plays the next step as well there is no black at the end: the result is kept, the step ends with the cars still rolling or
 // standing in the picture, and the page takes it from there (it hears Sign13's 'step'; whatever drew the arrival keeps drawing it)
 const joined=()=>{const n=S.mission.next();return !!n&&n.scene===step.scene};
 const step=S.mission.step(),long=t=>max(1.5,.75+t.length*.052),lengthOf=l=>(l||[]).reduce((a,x)=>a+(x.text?long(x.text)+.12:0),0);
 const grid=S.flag('dlg.leaving')||!T.grid_cold?T.grid||[]:T.grid_cold;
 // race.js reads ROUTE after this file: too late also goes on, and the crane shot lasts as long as the talk on the line
 ROUTE.failGo=true;if(T.when)ROUTE.when=T.when;if(grid.length)ROUTE.flyby=max(ROUTE.flyby||4.2,2.4+lengthOf(grid));
 // the card stands there, also after a reload, until the road is ready
 const card=step.title?{date:S.time.dateLabel(),title:step.title,sub:S.time.label()}:null;if(card&&!S.join.arriving){S.ui.card(card,6e5);document.querySelector('.s13-card').style.transition='none'}   // reached by a join: the last picture of the page before stands there instead (../systems/held.js)
 const show=setInterval(()=>{if(!window.ready)return;clearInterval(show);wrap();if(card){document.querySelector('.s13-card').style.transition='';S.ui.card(card,1500)}S.ui.fade(false);
  const box=document.querySelector('.s13'),tell=setInterval(()=>{if(clock<21.5)return;box.classList.toggle('racing',clock<28&&!r.end);if(clock>=28)clearInterval(tell)},250)},30);

 const TINT={ARIA:'#ff9d8c',GEMMA:'#8fdcec',THEO:'#f0b483',ELI:'#ffb3a3'};
 function caption(who,text,f,y=616){if(f<=0)return;ctx.save();ctx.globalAlpha=f;ctx.font='500 23px Arial';const w=ctx.measureText(text).width,x=640-w/2;
  fill(x-24,y-35,w+48,62,'#060a12b0');txt(who,640,y-19,'bold 12px Arial',TINT[who]||pearl,'center',2.4);txt(text,640,y+8,'500 23px Arial','#fffaf0','center');ctx.restore()}
 const line=(who,text,q,y)=>{const n=long(text);if(q>0&&q<n)caption(who,text,sm(0,.14,q)*(1-sm(n-.16,n,q)),y)};
 // the phone on the passenger seat: who, and the texts as they come
 function texts(p,q){const f=sm(0,.2,q)*(1-sm(p.end-.5,p.end,q)),n=p.rows.filter(m=>q>=m.t).length;if(f<=0||!n)return;const w=388,x=1280-w-34,y=134;ctx.save();ctx.globalAlpha=f;
  fill(x,y,w,32,'#0d2c46ee');fill(x,y+32,w,2,'#8fd0ff');txt(p.rows[0].who,x+16,y+17,'bold 14px Arial',ice,'left',1.6);txt(S.time.label(),x+w-16,y+17,'bold 13px Arial','#cfe6f5','right');
  for(let i=0;i<n;i++){const a=p.rows[i],v=y+40+i*46,g=sm(0,.16,q-a.t);ctx.globalAlpha=f*g;fill(x+(1-g)*18,v,w,40,'#e0f1eae8');txt((a.who===p.rows[0].who?'':a.who+'  ')+a.text,x+16+(1-g)*18,v+21,'bold 16px Arial','#10243c')}
  ctx.restore()}
 function arrive(S2,id){const list=D.texts[id];if(!list)return;let t=.3;const rows=list.map((m,i)=>{t+=i?m.delay/1000:0;return {t,who:S.phone.contact(m.from).name.toUpperCase(),text:m.text}});S2.phone={at:S2.told,rows,end:t+3.6};
  if(!S.phone.delivered(id)){for(const m of list)S.phone.receive(m.from,m.text,{silent:true,nosave:true});S.flag('sms.'+id,list.length);S.save()}}
 function speak(S2,list){let t=max(S2.told,S2.until||0);S2.say=S2.say||[];for(const l of list)if(l.text){S2.say.push([t,l.who,l.text]);t+=long(l.text)+.12}S2.until=t+.4}

 // for a road that has something to say about the driving: it queues behind what is being said. roadSay([{who:'ARIA',text:'Boat.'}])
 window.roadSay=list=>{if(!r.end)speak(r,list)};

 function wrap(){
  // In the campaign a late driver still reaches school. Show elapsed time instead of "0 M SHORT".
  if(ROUTE.id==='home'){
   const original=verdict;
   verdict=state=>state.late?['Too late',RT.title+'     /     '+scoreTime(state.finishTime)]:original(state);
   RT.winText='Back at Redwood';
  }
  const step0=raceStep,title0=movie,ui0=raceUI,card0=result,park0=parkCard;
  // runClock (../systems/friday.js): the minutes between this step's time and the next step's go by along the road, so the next step
  // begins where this one ended. The kit's HUD shows the time under its own timer.
  const nx=step.runClock&&S.mission.next(),hm=nx&&/^(\d{1,2}):(\d{2})$/.exec(nx.time||''),c0=S.time.get(),
   c1=hm?(()=>{let t=Math.floor(c0/1440)*1440+(+hm[1])*60+(+hm[2]);if(t<c0)t+=1440;return t})():c0;
  const runClock=r=>{if(c1<=c0)return;const t=c0+Math.floor((c1-c0)*clamp(r.s/finish));if(t>S.time.get()&&t<=c1)S.time.set(t)};
  if(typeof phone==='function')phone=()=>{};                      // Going Home's own messages: they come from the run's data here
  raceStep=(r,h,a)=>{
   r.told=(r.told||0)+h;step0(r,h,a);runClock(r);
   if(!r.end){r.heard=r.heard||[];(T.at||[]).forEach((e,i)=>{if(r.heard[i]||r.s<e.s)return;
     if(r.s>e.s+420){r.heard[i]=1;return}                          // long past it, for example after being put back
     if(e.after){const t=e.after.split('.').reduce((o,k)=>o&&o[k],r);if(!t||r.time<t+1.5)return}
     if(e.near&&!r.o.some(o=>o.d.name===e.near&&abs(o.s-r.s)<30))return;
     // Queue each conversation at its landmark. A fast driver can cover the next block
     // before the last line finishes, especially while Aria is giving directions.

     r.heard[i]=1;if(e.lines)speak(r,e.lines);if(e.texts)arrive(r,e.texts)})}
   else{
    r.after=(r.after||0)+h;
    if(!r.last&&RT.stop&&!r.fail&&!(r.still>0)&&r.after<12)r.talk=r.after+1;   // the cars are still rolling up to each other
    else if(!r.last){r.last=1;r.say=[];r.until=r.told+.9;r.phone=null;const l=[...((r.won?T.won:T.lost)||[]),...(T.after||[])];r.talk=0;if(l.length&&RT.mode!=='cruise'){speak(r,l);r.talk=r.after+r.until-r.told+.2}}
    if(r.after<r.talk)r.end=min(r.end,1.2);                        // the talk first, with the picture clear; the caption after it
    else if(r.over||joined()){r.end=min(r.end,1.2);if(!r.over){r.over=1;keep();S.goal()}}
   }
  };
  // skip-race (24 Dec): after the line the kit's ESC skip runs the talk and the park ahead to the hand-off (../racekit/main.js cutKind). On a page that
  // plays the next step as well, that step's own scenes say what is skipped once this one is over
  {const cut0=window.RACE_CUT;window.RACE_CUT=()=>r.over&&joined()?cut0?cut0():false:cut0?cut0():undefined}
  const keep=()=>{
   S.flag(step.id+'.time',+r.finishTime.toFixed(2));
   S.flag(step.id+'.place',r.place);
   S.flag(step.id+'.won',+r.won);
   if(T.flag&&T.flag!==step.id+'.won')S.flag(T.flag,+r.won);
  };
  const captions=S2=>{for(const [t,w,x] of S2.say||[])line(w,x,S2.told-t);if(S2.phone)texts(S2.phone,S2.told-S2.phone.at)};
  movie=t=>{title0(t);let a=RT.fly+1.9;for(const l of grid){line(l.who,l.text,t-a,648);a+=long(l.text)+.12}};
  raceUI=(S2,t)=>{ui0(S2,t);if(c1>c0&&!S2.end)txt(S.time.label(),1232,RT.mode==='cruise'?80:113,'bold 14px Arial',gold,'right',1.2);captions(S2)};
  const talking=S2=>{if(!(S2.after<S2.talk||S2.over))return false;const b=round(32*sm(.1,.9,S2.after));fill(0,0,1280,b,'#020204');fill(0,720-b,1280,b,'#020204');captions(S2);return true};
  result=(S2,v)=>{if(!talking(S2))card0(S2,v)};parkCard=S2=>{if(!talking(S2))park0(S2)};
  // the picture is black: keep the result and go on, whichever it was
  const alone=depart;depart=()=>{if(leaving)return;leaving=true;keep();silence();if(!S.goal()){leaving=false;alone()}};
  // Esc on the pause screen: back to the list of scenes, where Continue picks this road up again
  title=()=>{if(!r.end){silence();location.href='../../PLAY.html'}}
 }
})();
