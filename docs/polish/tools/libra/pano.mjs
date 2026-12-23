// open the house page, print errors, save its back-window panorama (paintCity) to shots/libra/after/pano.png
import {open} from './cdp.mjs';import fs from 'fs';
const B=await open('beaumont/The-13th-Sign-Beaumont.html',{extraWait:5000,timeout:120000});
try{const d=await B.e("paintCity().toDataURL('image/jpeg',.8)");fs.writeFileSync('docs/polish/shots/libra/after/20-house-pano.jpg',Buffer.from(d.split(',')[1],'base64'));console.log('pano ok')}catch(e){console.log('ERR',e.message)}
console.log(B.logs.filter(l=>/EXC|rror|ncaught/i.test(l)).slice(0,8).join('\n'));await B.close();
