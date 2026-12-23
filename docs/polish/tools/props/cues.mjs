// lists every cue in the dialogue data and whether any scene code names it
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const R = process.argv[2];
const files = ['systems/dialogue-friday.js','writing/friday-afternoon/dialogue-friday-afternoon.js','systems/dialogue-friday-two.js','writing/saturday/dialogue-saturday.js','writing/sunday/dialogue-sunday.js'];
const root = {};
globalThis.window = root;
for (const f of files) { try { new Function(fs.readFileSync(path.join(R,f),'utf8'))(); } catch(e){ console.error(f, e.message); } }
const D = root.Sign13Data;
// code corpus
const code = execFileSync('bash',['-c',`cd "${R}" && find . -name '*.js' -not -path './writing/*' -not -path './docs/*' -not -path '*/node_modules/*' -not -name 'dialogue-*.js' -size -3000k`]).toString().trim().split('\n');
const txt = code.map(f=>[f,fs.readFileSync(path.join(R,f),'utf8')]);
const out=[];
for (const [id,lines] of Object.entries(D.dialogue)) lines.forEach((l,i)=>{ if(!l.cue) return; const hits = txt.filter(([f,t])=>t.includes("'"+l.cue+"'")||t.includes('"'+l.cue+'"')||t.includes(l.cue+'(')||t.includes(l.cue+':')).map(([f])=>f);
  out.push({id,i,cue:l.cue,note:l.note||'',hits}); });
for (const o of out) console.log(`${o.hits.length?'HANDLED':'-------'}\t${o.id}\t${o.cue}\t${o.note.slice(0,170)}\t${o.hits.slice(0,3).join(' ')}`);
console.error(out.length,'cues,',out.filter(o=>!o.hits.length).length,'unhandled');
