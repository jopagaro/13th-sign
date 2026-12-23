// node where.mjs page.html: the inline script that fails to parse, written to the scratchpad and checked by node for a line number
import {readFileSync,writeFileSync} from 'node:fs';import {execSync} from 'node:child_process';
const h=readFileSync(process.argv[2],'utf8'),re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m,i=0;
while((m=re.exec(h))){i++;try{new Function(m[2])}catch(e){const f='/private/tmp/claude-501/s/562095880547/scratchpad/bad'+i+'.js';writeFileSync(f,'function __w(){\n'+m[2]+'\n}');try{execSync('node --check '+f,{stdio:'pipe'})}catch(x){console.log(String(x.stderr).split('\n').slice(0,6).join('\n'))}}}
