// node parse.mjs page.html ...: every inline <script> of a built page must parse (new Function); prints the first error per page
import {readFileSync} from 'node:fs';
let bad=0;
for(const f of process.argv.slice(2)){const h=readFileSync(f,'utf8');const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m,i=0,err=null,n=0;
 while((m=re.exec(h))){i++;if(/src=|type="(?!text\/javascript|module)/.test(m[1])&&!/type="module"/.test(m[1]))continue;const code=m[2];if(!code.trim())continue;n++;
  try{if(/type="module"/.test(m[1]))continue;new Function(code)}catch(e){err=`script ${i}: ${e.message}`;const mm=/(\d+)/.exec(e.stack||'');break}}
 console.log(err?'FAIL':'ok  ',f.split('/').slice(-2).join('/'),n,'scripts',err||'');if(err)bad++}
process.exit(bad?1:0)
