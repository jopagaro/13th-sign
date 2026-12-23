// ---------- Saturday's steps for this page, until they are in ../../systems/saturday.js (WIRING.md has them to paste). Loaded before
// ../road-story.js, which starts the story from #m=…&s=…, so #alone&m=saturday&s=scorpio-orpheus finds its step ----------
const HERE='../routes/scorpio/The-13th-Sign-Scorpio.html',LEO_HERE='../routes/leo/The-13th-Sign-Leo.html';
const SSTEPS=[
 {id:'scorpio-orpheus',scene:HERE,mode:'onfoot',title:'Scorpio',time:'22:25',loc:'city',place:'Orpheus',objective:'Find Bianca \u00b7 Orpheus'},
 {id:'scorpio-kerb',scene:HERE,mode:'cine',time:'22:38',loc:'city',place:'Orpheus Street',objective:''},
 {id:'scorpio',scene:HERE,mode:'race',time:'22:40',loc:'city',place:'Orpheus Street',objective:'Beat Scarlett to the plaza \u00b7 City Hall'}];
// Leo's three (../leo/story.js), so the run goes on to the plaza from here while they are not in saturday.js either
const SLEO=[
 {id:'leo-plaza',scene:LEO_HERE,mode:'onfoot',title:'Leo',time:'23:45',loc:'city',place:'City Hall plaza',objective:S=>S.flag('dlg.sat-aria')?'':'Aria \u00b7 sitting on her red car, at the front'},
 {id:'leo',scene:LEO_HERE,mode:'race',time:'23:50',loc:'city',place:'Over the bridge and back to Altair',objective:'Keep up \u00b7 over the bridge, round the island, back to Altair'},
 {id:'leo-after',scene:LEO_HERE,mode:'onfoot',time:'23:58',loc:'city',place:'Outside Altair',objective:S=>S.flag('dlg.sat-wheres-vera')?'':'Aria and Coralie \u00b7 by Altair\u2019s doors'}];
(()=>{const D=window.Sign13Data,M=D&&D.missions&&D.missions.saturday;if(!M)return;
 // after Libra's last step (its race to Orpheus, once it is there), before anything of Scorpio's that is already in the list
 if(!M.some(s=>s.id==='scorpio-orpheus')){let i=-1;M.forEach((s,k)=>{if(/^libra/.test(s.id))i=k});const at=M.findIndex(s=>s.id==='scorpio');
  M.splice(at>=0?at:i+1,0,...SSTEPS.filter(s=>!M.some(m=>m.id===s.id)).map(s=>({...s})))}
 if(!M.some(s=>s.id==='leo-plaza')){const i=M.findIndex(s=>s.id==='scorpio');if(i>=0)M.splice(i+1,0,...SLEO.map(s=>({...s})))}})();

