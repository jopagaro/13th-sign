// lead: every inline script of the given packed pages parses. Usage: node parsecheck.cjs page.html [...]
const fs=require('fs'),vm=require('vm');let bad=0;
for(const f of process.argv.slice(2)){const s=fs.readFileSync(f,'utf8');let n=0,e=0,m;const re=/<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
 while(m=re.exec(s)){if(/\bsrc=/.test(m[1])||/type=["']?(application\/|text\/(?!javascript)|x-)/i.test(m[1])||!m[2].trim())continue;n++;
  try{/type=["']?module/i.test(m[1])?new vm.Script('(async()=>{'+m[2].replace(/^\s*(import|export)\b.*$/gm,'')+'\n})'):new vm.Script(m[2])}catch(x){e++;console.log('PARSE FAIL',f,'script',n,x.message)}}
 if(!n){e++;console.log('NO SCRIPTS',f)}if(e)bad=1;else console.log('ok',n,f)}
process.exit(bad);
