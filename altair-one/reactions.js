
// E on things and people for a short line, Altair outside and in (fun-reactions; systems/interact13.js, the words in systems/reactions-friday.js).
// Packed after night.js (build.py). It never takes E while the page has its own: the door, a talk, getting in, a favour (director.offer() shows in #tip).
{const I=window.Interact13,DATA=window.Interact13Data;
 if(I&&DATA&&DATA.friday){
  const near=(list,x,y,r)=>list.filter(n=>n&&!n.off&&n.who!=='Aria'&&n.who!=='Vera'&&Math.hypot(n.x-x,n.y-y)<r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]||null,keep={};
  // the people the lines belong to, found once by where they stand (altair-street/street.js, altair/altair.js CAST)
  const who=name=>{if(keep[name])return keep[name];let n=null;
   if(name==='doorman')n=near(S.npcs,9.55,27.25,1.2);
   else if(name==='Marina')n=S.npcs.find(q=>q.who==='Marina')||null;
   else if(name==='bartender')n=near(C.npcs,3.08,7.5,.6);
   else if(name==='stool')n=near(C.npcs,1.40,8.7,.5);
   else if(name==='booth')n=near(C.npcs,-3.6,3.35,.5);
   else if(name==='sofa')n=near(C.npcs,2.35,21.17,.6);
   else if(name==='dj')n=near(C.npcs,0,21.68,.6);
   return n&&(keep[name]=n)};
  const step0=director.step;let on=0;
  director.step=function(dt){step0.call(this,dt);
   if(!on){on=1;I.mount(document.getElementById('stage'),{accent:'#8fa8e0',who,ctx:c=>{c.veraGone=director.vera&&director.vera.state==='gone'}});I.load(DATA.friday.altair)}
   const a=active,s=a.scene,p=s.player;
   const free=s.state==='play'&&!$S.busy&&!director.act&&!director.ring&&!T.on&&!s.talk&&tip.style.opacity!=='1';
   I.tick({scene:a===street?'street':'club',x:p.x,y:p.y,z:p.z||0,h:p.h,free})}}}
