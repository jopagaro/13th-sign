// node dry.cjs: runs props.js's builders against a fake K (no GL) to catch errors and NaNs, and counts quads per builder
const fs=require('fs'),vm=require('vm'),path=require('path');const R=path.join(__dirname,'../../../../');
const eng=fs.readFileSync(R+'racekit/engine.js','utf8'),math=eng.slice(eng.indexOf('const {sin'),eng.indexOf('\n',eng.indexOf('const add=')));
let n=0,bad=0;const chk=(...ps)=>{for(const p of ps)if(Array.isArray(p)&&p.some(v=>typeof v!=='number'||!isFinite(v)))bad++};
const src=`${math}
var n=0;const hsh=(i,j=0)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};let seed=1;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],height=()=>0,at=(s,x=0)=>[x,s,0],heading=()=>0,ground=()=>0,halfW=()=>4.25,finish=3002,ROW=2.6,A={gate:-330,fork:80,hank:1171,cake:1981},CLEAR=[],STUB=[];
function frameAt(o,h){const U=[cos(h),-sin(h)],V=[sin(h),cos(h)];return (u,v,z=0)=>[o[0]+U[0]*u+V[0]*v,o[1]+U[1]*u+V[1]*v,o[2]+z]}
const K={q:(a,b,c,d)=>{chk(a,b,c,d);n++},q4:(a,b,c,d)=>{chk(a,b,c,d);n++},tri:(a,b,c)=>{chk(a,b,c);n+=.5},post:(P,Q,r,c,s=6)=>{chk(P,Q);if(!isFinite(r))bad++;n+=s},
 box:(F,...a)=>{chk(F(a[0],a[1],a[2]),F(a[3],a[4],a[5]));n+=6},frame:(s,x=0)=>frameAt(at(s,x),0),frameAt,group:(o,f)=>f(),put:()=>{},done:()=>({})};
function oak(){};function cypress(){};function tuft(){};function shrub(){n+=20};function card(){};const FL=()=>[0,0,1,1],GOLD=[[1,1,1]],EST={rose:[1,0,0]};
`;
const ctx={chk,console};vm.createContext(ctx);
vm.runInContext(src+fs.readFileSync(R+'routes/taurus/places.js','utf8')+'\n'+fs.readFileSync(R+'routes/taurus/sterling.js','utf8')+'\n'+fs.readFileSync(R+'routes/taurus/props.js','utf8')+
`\n;globalThis.run=(name,f)=>{const a=n;try{f()}catch(e){console.log(name,'ERROR',e.stack.split('\\n').slice(0,3).join(' | '))}console.log(name,'quads',Math.round(n-a))};
HANK.z=0;run('prTable',prTable);run('stParty',stParty);run('stStart',stStart);run('prTrailer',prTrailer);
const cv={fillRect(){},strokeRect(){},fillText(){},set fillStyle(v){},set strokeStyle(v){},set lineWidth(v){},set font(v){}};run('prSigns',()=>prSigns(cv,128,()=>{}));console.log('YCLUT',YCLUT.length)`,ctx);
console.log('bad numbers',bad);
