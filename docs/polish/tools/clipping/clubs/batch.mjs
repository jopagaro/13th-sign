// node batch.mjs jobs.json  -- runs run.mjs's work for several pages one after another (one browser at a time), inside one slot
import {execFileSync} from 'node:child_process';import {readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const jobs=JSON.parse(readFileSync(process.argv[2],'utf8'));
for(const j of jobs){const t=Date.now();try{const o=execFileSync('node',j.shots?[fileURLToPath(new URL('./shots.mjs',import.meta.url)),j.page,fileURLToPath(new URL('./'+j.shots,import.meta.url))]:[fileURLToPath(new URL('./run.mjs',import.meta.url)),j.name,j.page,JSON.stringify(j.opts||{}),...(j.cam?['cam']:[])],{encoding:'utf8',timeout:600000});console.log('##',j.name,((Date.now()-t)/1000|0)+'s\n'+o)}catch(e){console.log('##',j.name,'FAILED',e.message.slice(0,300))}}
