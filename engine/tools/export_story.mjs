// The web game's Friday (systems/friday.js + its dialogue files) as data for Godot: assets/story/friday.json.
// Step functions do not travel: an objective written as a function is kept as its source; scripts/mission.gd says what each means.
import {readFileSync,writeFileSync} from 'node:fs';
const sys=new URL('../../systems/',import.meta.url);
for(const f of ['dialogue-friday.js','dialogue-friday-two.js','friday.js'])(0,eval)(readFileSync(new URL(f,sys),'utf8'));
const D=globalThis.Sign13Data;
const steps=D.missions.friday.filter(s=>!s.off).map(s=>({id:s.id,mode:s.mode,title:s.title||'',time:s.time,loc:s.loc,place:s.place||'',
  objective:typeof s.objective==='function'?String(s.objective):s.objective,tasks:s.tasks||[],hold:s.hold||0}));
writeFileSync(new URL('../assets/story/friday.json',import.meta.url),JSON.stringify({meta:{...D.missionMeta.friday},steps,dialogue:D.dialogue,texts:D.texts},null,1));
console.log(steps.map(s=>s.id).join(' '),'| dialogue',Object.keys(D.dialogue).length,'| texts',Object.keys(D.texts).join(' '));
