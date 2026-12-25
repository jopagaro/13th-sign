// opening/lodgegate/escape.js: Friday 10:50 PM, out of North Hall and past Mr. Briggs to the Porsche (step 'courtyard'). fun-escape, 24 Dec 2026.
// It hooks into main.js (HOOKS) like afternoon.js; the data is lodgegate.js, the man and his torch are yardguard.js, the torch's light is patch.py.
// Nothing here runs on any other step. When he gets into the Porsche the round freezes where it is (the torch stays on for the crane shot).
(()=>{
 const LG=window.LodgeGate,YG=window.YardGuard;if(!LG||!YG||!window.Stealth)return;
 let G=null,Y=null,t=0,intro=0,frozen=false,engine=false;
 const gait=v=>{if($S.gait!==v&&($S.gait==null||$S.gait==='walk'||$S.gait==='run'))$S.gait=v||undefined};
 function begin(){Y=at('yard');if(!Y||!Y.makeChar)return false;
  G=YG.start(Y,{guards:[LG.GUARD],barks:LG.BARKS,caught:LG.caught,floor:LG.floor,grace:0,safe:LG.safe,
   onCaught(){$S.flag('esc.caught',($S.flag('esc.caught')|0)+1)}});
  return true}
 HOOKS.step.push((dt,a,p)=>{
  if(stp()!=='courtyard'||director.home){if(G&&!frozen){G.stop();frozen=true;gait(null)}return}
  if(!G){if(!begin())return}
  if(a.name!=='yard'||frozen)return;
  const s=a.scene;
  // in the Porsche: he stops where he is, and has a word to say about the engine
  if(s.state!=='play'){G.stop(true);frozen=true;gait(null);$S.flag('esc.through',1);
   const g=G.sim.guards[0];if(!engine&&Math.hypot(g.x-p.x,g.y-p.y)<34){engine=true;setTimeout(()=>YG.say(...LG.ENGINE,2600),1400)}return}
  t+=dt;
  // out of the porch: Eli sees him, and the player is told the one rule
  if(!intro&&t>.9&&!$S.busy){intro=1;$S.mission.objective(LG.OBJECTIVE);let w=0;for(const [who,x] of LG.INTRO){setTimeout(()=>YG.say(who,x,1500+x.length*40),w);w+=1700+x.length*40}setTimeout(()=>YG.tip(LG.TIP,7),w)}
  G.step(dt);
  // near him Eli drops to a careful walk by himself (Shift still runs); everywhere else he runs, as on every other walk (fun-walks' Sign13.gait)
  const g=G.sim.guards[0];gait(Math.hypot(g.x-p.x,g.y-p.y)<8.5&&!G.caught?'walk':'run')});
 window.LodgeGateRun={get guard(){return G},get frozen(){return frozen}};
})();
