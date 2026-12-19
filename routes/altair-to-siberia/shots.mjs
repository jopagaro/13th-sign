for(let i=0;i<145&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
console.log(await e('window.ready||statusEl.textContent'))
await e(readFileSync('pilot.js','utf8')+`
var cout=document.createElement("canvas");cout.width=1280;cout.height=720;
var out=cout.getContext("2d"),steps=0;
function composite(){out.drawImage(scene,0,0,1280,720);out.drawImage(hud,0,0);return cout.toDataURL("image/jpeg",.93).split(",")[1]}
function show(t,c=0){
 while(steps<Math.round((t-21)*120)){let a=pilot(r);raceStep(r,1/120,a);steps++}
 paint(t,r,c,t<0?'menu':'play',true);return composite()}`)
for(let [t,cam] of JSON.parse(process.env.SHOTS)){
 let a=await e('show('+t+','+cam+')');writeFileSync(process.env.OUT+'/s'+String(t).padStart(5,'0')+'-'+cam+'.jpg',Buffer.from(a,'base64'))}
