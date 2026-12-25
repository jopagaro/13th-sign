// node routes/road-story.test.cjs
// Add --drive for continuous runs from the grid through departure.
// The default tests advance race physics at selected landmarks. No rendering, audio or browser.
// Left out of the pages' files: music, and going-home's walkout (the walk out of Siberia: it wraps the drawing kit, which is not loaded here).
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8');
const math=read('../racekit/engine').split('function program')[0].slice(read('../racekit/engine').indexOf('const {sin'));
const driving=process.argv.includes('--drive');
async function checkRoads(){
for(const [folder,id,next] of [['keep-up','keep-up','altair-street'],['aries','aries','cruise'],['altair-to-siberia','cruise','siberia'],['gemini','gemini','going-home'],['going-home','race-home','service-entrance']]){
 if(id==='keep-up'&&!driving)continue;
 const files=fs.readFileSync(path.join(__dirname,folder,'files.txt'),'utf8').trim().split(/\s+/);
 const source=files.map(f=>read(folder+'/'+f));
 const n=files.findIndex(f=>!f.startsWith('../../systems/'));
 for(const won of id==='cruise'?[true]:[false,true]){
  const intervals=[],location=new URL('file:///road.html#m=friday&s='+id);
  const context=vm.createContext({console,assert,btoa,atob,won,location,history:{replaceState(a,b,h){location.hash=h}},
   setTimeout:queueMicrotask,clearTimeout(){},setInterval(fn){intervals.push(fn)},clearInterval(){},queueMicrotask:fn=>intervals.unshift(fn)});
  const run=code=>vm.runInContext(code,context);
  run('const window=globalThis;'+source.slice(0,n).join('\n'));
  const S=context.Sign13;
  const scene=step=>context.Sign13Data.missions.friday.find(s=>s.id===step).scene;
  const page=scene(id);
  let destination;
  Object.assign(S._env,{page:()=>page,setHash:h=>location.hash=h,go:url=>destination=url});
  async function checkArrival(){
   await S.settled();
   assert.equal(S.mission.step().id,next);
   assert(destination,'no scene navigation');
   const [file,hash]=destination.split('#'),params=new URLSearchParams(hash);
   assert.equal(params.get('s'),next);
   assert(params.get('sv'),'missing transfer save');
   const filePath=path.resolve(__dirname,folder,file);
   assert.equal(filePath,path.resolve(__dirname,scene(next)));
   assert(fs.existsSync(filePath),filePath);
  }
  // Gemini normally varies the field on each run.
  run('Math.random=(()=>{let q=5;return ()=>(q=q*16807%2147483647)/2147483647})();');
  run(math+`
   const testing=false,ready=true,full='',program=()=>{},document={head:{append(){}},createElement:()=>({}),querySelector:()=>({style:{}})};
   window.ready=true;
   const textures={city:true},aniso=false;function standings(){} function soundTick(){} function movie(){} function raceUI(){} function result(){} function parkCard(){} function verdict(){} function silence(){}
   function title(){} function depart(){throw Error("unexpected standalone departure")}
   let leaving=false;
  `+source.slice(n).filter((_,i)=>files[i+n]!=='music'&&files[i+n]!=='walkout').join('\n')+'\n'+read('../racekit/bike')+'\n'+read('../racekit/race')+`
   const hashArg={m:'friday'};
   if(typeof setupRoute==='function'&&RT.mode!=='cruise')setupRoute();
   if(typeof hooks==='function')hooks();
  `);
  for(const f of intervals.slice())f();
  if(driving){
   const pilot=id==='keep-up'||id==='aries'?read(folder+'/pilot'):read('friday-pilot.test');
   run(pilot+`
    r=fresh();r.park=1;
    let input={},hit=false,hits=0;
    for(let i=0;i<120*360&&r.end<5.3;i++){
      // On loss runs slow down on the final approach. For the time trial, leave 30 s late.
      const slow=!won&&(RT.mode==='timetrial'?r.time<30:r.s>finish-170);
      if(i%4===0)input=r.end?{}:slow?{brake:r.v>1,gas:r.v<1}:pilot(r);
      raceStep(r,1/120,input);
      if(!hit&&r.damage>.5)hits++;hit=r.damage>.5;
    }
    console.log(ROUTE.id,Math.round(r.s),'m',r.time.toFixed(1),'s',r.won?'won':'lost',hits,'hits',r.heard||[]);
    assert(r.end>=5.3,'handoff stalled');
    assert.equal(r.won,won,ROUTE.id);
    depart();
    const road=Sign13Data.road?.[ROUTE.id];
    if(!road)assert.equal(Sign13.flag('race.won'),+r.won);
    else {
      if(road.flag)assert.equal(Sign13.flag(road.flag),+r.won);
      for(const [i,beat] of road.at.entries())if(!beat.near)assert(r.heard[i],JSON.stringify(beat));
    }
   `);
   await checkArrival();
   continue;
  }
  run(`
    const tick=()=>raceStep(r,1/120,{});
    const road=Sign13Data.road?.[ROUTE.id];
    for(const beat of road.at){
      r.s=beat.s+4;if(r.p)r.p=BIKE.fresh(r.s,r.x); r.time+=15;
      if(beat.near)r.o.find(o=>o.d.name===beat.near).s=r.s+16;
      if(beat.after){r.life.vera.passed=r.time;tick();assert(!r.heard[road.at.indexOf(beat)]);r.time+=2}
      tick();
      if(beat.texts)assert(Sign13.phone.delivered(beat.texts),beat.texts);
      if(beat.lines)assert(r.say.some(x=>x[2]===beat.lines[0].text),beat.lines[0].text);
    }
    if(RT.mode==='timetrial'&&!won){r.time=RT.limit;tick();assert(r.late&&!r.end)}
    r.s=finish-(won?0:10);r.v=1;
    if(RT.mode==='cruise'){r.s=RT.park.from+2;r.x=RT.park.x[0]+.5;r.v=0}
    else if(RT.mode==='timetrial')r.s=finish;
    else if(!won)r.o[0].s=finish;
    if(r.p){r.p=BIKE.fresh(r.s,r.x);delete r.po;}tick();assert(r.end);assert.equal(r.won,won);r.park=1;
    for(let i=0;i<120*60&&r.end<5.3;i++)tick();
    assert(r.end>=5.3,'handoff stalled');
    for(const line of (won?road.won:road.lost)||[])assert(r.say.some(x=>x[2]===line.text));
    depart();
    if(road.flag)assert.equal(Sign13.flag(road.flag),+won);
  `);
  await checkArrival();
  console.log(id,won?'won':'lost','→',next);
 }
}
}
checkRoads().catch(e=>{console.error(e);process.exitCode=1});
