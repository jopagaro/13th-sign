// node parse.cjs page.html ...: compiles every inline <script> of a page as one script (syntax and clashing top-level names), runs nothing
const fs=require('fs'),vm=require('vm');
for(const f of process.argv.slice(2)){const h=fs.readFileSync(f,'utf8');const js=[...h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>!/^\s*\{/.test(s)||s.length<1e6).join('\n;\n');
 try{new vm.Script(js,{filename:f});console.log('ok  ',f)}catch(e){console.log('FAIL',f,e.message)}}
