// hitch agent: a page's first picture on a normal load (headless Chrome): node shot.mjs <page#hash> <out.png> [secs after ready=1]
import {browser,sleep} from '/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/transitions/cdp.mjs';
import {writeFileSync} from 'node:fs';
const [P,out,secs='1']=process.argv.slice(2);const b=await browser();
try{await b.go(b.file(P.split('#')[0],P.split('#')[1]));const r=await b.ready();await sleep(+secs*1000);const x=await b.c('Page.captureScreenshot',{format:'png'});writeFileSync(out,Buffer.from(x.data,'base64'));console.log('ready',r,await b.e('JSON.stringify(window.times||null)'),b.logs.join(' | '))}finally{await b.close()}
