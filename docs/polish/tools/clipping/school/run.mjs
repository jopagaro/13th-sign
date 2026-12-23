// node run.mjs <name> <page#hash> '<probe options json>' [cam]
// Loads the page (?test), injects probe.js, writes docs/polish/shots/clipping/clubs/<name>-L<n>.png and <name>.json. Run via slot.sh.
import {open,ROOT,sleep} from '../cdp.mjs';import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import path from 'node:path';
const [name,page,opts='{}',cam]=process.argv.slice(2);const O=JSON.parse(opts);
const OUT=path.join(ROOT,'docs/polish/shots/clipping/school');mkdirSync(OUT,{recursive:true});
const [f,h]=page.split('#');const B=await open(f+'?test'+(h?'#'+h:''),{timeout:90000,extraWait:3000});
try{
 await B.e(readFileSync(new URL('./probe.js',import.meta.url),'utf8'));
 if(O.pre)console.log('pre',await B.e(O.pre));
 const r=await B.e('JSON.stringify(__probe('+JSON.stringify(O)+'))');const {out,pics}=JSON.parse(r);
 pics.forEach((p,i)=>writeFileSync(path.join(OUT,`${name}-L${i}.png`),Buffer.from(p.split(',')[1],'base64')));
 if(cam){const c=await B.e('JSON.stringify(__camprobe('+JSON.stringify(O)+'))');out.cam=JSON.parse(c)}
 writeFileSync(path.join(OUT,name+'.json'),JSON.stringify(out,null,1));
 console.log(JSON.stringify({geo:out.geo,bounds:out.bounds,err:out.err,levels:out.levels.map(l=>({lz:l.lz,allowed:l.allowed,nclusters:l.clusters.length,top:l.clusters.slice(0,12).map(c=>c.n+'@'+c.box.join(',')+' z'+c.ztop+' m'+Object.keys(c.mats).join('/')),floors:l.floors.slice(0,8).map(c=>c.type+' '+c.n+'@'+c.box.join(',')+' dz'+c.meanDz)})),cam:out.cam&&{n:out.cam.n,bad:out.cam.bad?.length,err:out.cam.err},props:out.props&&out.props.length}));
 console.log('logs',B.logs.filter(l=>/EXC|rror/.test(l)).slice(0,5));
}catch(e){console.log('ERR',e.message,B.logs.slice(-5))}finally{await B.close()}
