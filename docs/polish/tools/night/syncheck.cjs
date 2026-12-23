// syntax-checks every inline <script> of a built page: node docs/polish/tools/night/syncheck.cjs page.html
const fs=require('fs'),vm=require('vm');const h=fs.readFileSync(process.argv[2],'utf8');let i=0,n=0;
for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)){n++;try{new vm.Script(m[1])}catch(e){const L=m[1].split('\n');const ln=+((e.stack.match(/:(\d+)/)||[])[1]||0);console.log('script',n,e.message,'line',ln,(L[ln-1]||'').slice(0,300))}}
console.log('scripts',n);
