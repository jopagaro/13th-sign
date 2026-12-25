// node docs/polish/tools/mischief/run.mjs <scenario> [--shots]   (through docs/polish/tools/slot.sh)
// Headless runs of the mischief systems on the packed Opening page: fight, prank, stink, pickpocket, prefect, staff, girlshouse, caught.
// Each drives Eli from inside the page (Mischief13's test presses, the yard's player) and prints what happened; --shots saves pictures
// to docs/polish/shots/mischief/<scenario>-<tag>.jpg. Exit code 1 if the scenario's check fails or the page threw.
import { spawn } from 'node:child_process'; import { writeFileSync, mkdirSync, rmSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../../..'), OUT = path.join(ROOT, 'docs/polish/shots/decisions'); mkdirSync(OUT, { recursive: true });
const [name, ...flags] = process.argv.slice(2); const SHOTS = flags.includes('--shots'); const W = 1280, H = 720;
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const prof = '/private/tmp/claude-501/s/722965113166/scratchpad/.profile-m' + process.pid;
const proc = spawn(exe, ['--headless', '--mute-audio', '--no-first-run', '--disable-background-networking', '--remote-debugging-pipe', '--user-data-dir=' + prof, '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu', '--allow-file-access-from-files', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
let n = 0, buf = '', sid; const wait = new Map(), errs = [];
proc.stdio[4].on('data', b => { buf += b; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result || m.error); wait.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') { const x = m.params.exceptionDetails; errs.push('line ' + x.lineNumber + ': ' + String(x.exception && x.exception.description || x.text).slice(0, 300)); } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push('console.error ' + JSON.stringify(m.params.args.map(a => a.value || a.description)).slice(0, 400)); } });
const c = (method, params = {}) => new Promise(r => { wait.set(++n, r); proc.stdio[3].write(JSON.stringify({ id: n, sessionId: sid, method, params }) + '\0'); });
const e = async x => { const r = await c('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description); return r.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shot = async tag => { if (!SHOTS) return; const r = await c('Page.captureScreenshot', { format: 'jpeg', quality: 84 }); const f = path.join(OUT, (name.startsWith('@') ? path.basename(name, '.json') : name) + '-' + tag + '.jpg'); writeFileSync(f, Buffer.from(r.data, 'base64')); console.log('shot', path.relative(ROOT, f)); };
// in the page: helpers every scenario uses
const LIB = `(()=>{const Y=()=>scenes.yard.scene,P=()=>Y().player,X=Mischief13;
 window.__m={Y,P,X,
  put(x,y,h){const p=P();Object.assign(p,{x,y,h,hp:h,v:0,vx:0,vy:0});Y().cam={camX:x,camY:y,camYaw:h,camPitch:.1};return 1},
  face(c){const p=P();p.h=p.hp=Math.atan2(c.x-p.x,c.y-p.y);if(Y().cam)Y().cam.camYaw=p.h},
  near(c,d){const p=P(),k=Math.hypot(c.x-p.x,c.y-p.y);if(k>d){const h=Math.atan2(c.x-p.x,c.y-p.y),s=Math.min(k-d,.08);p.x+=Math.sin(h)*s;p.y+=Math.cos(h)*s}return k},
  by:n=>MischiefTest.by(n),
  loop(fn,ms){clearInterval(window.__ml);window.__ml=setInterval(()=>{try{fn()}catch(e){console.error(e)}},ms||33)},
  stop(){clearInterval(window.__ml)},
  // Whitcombe (whitcombe/join.js): walk Eli with the scene's own steering (walls, stairs, doorways), wait for a condition, read where things are
  go(x,y,run){const S=active.scene;S.sim={to:[x,y],f:0,r:0,run:!!run};return 1},
  halt(){active.scene.sim=null;return 1},
  blind(){const r=GirlsHouse.run;if(r)for(const g of r.sim.guards)Object.assign(g,{range:0,hearing:0,closeRange:0,touchRange:0,torch:null});return 1},
  async till(f,ms){const t=Date.now();while(Date.now()-t<(ms||8000)){try{if(f())return true}catch(e){}await new Promise(r=>setTimeout(r,100))}return false},
  async walkTo(x,y,ms,run){this.go(x,y,run);const ok=await this.till(()=>{const p=active.scene.player;return Math.hypot(p.x-x,p.y-y)<.3},ms);this.halt();return ok},
  where(){const p=active.scene.player;return [active.name,+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)]},
  async talk(){for(let i=0;i<30&&Sign13.dialogue.active;i++){Sign13.input.inject('advance');await new Promise(r=>setTimeout(r,450))}return !Sign13.dialogue.active},
  walk(path,speed,crouch,done){let i=0;const p=P(),X=this.X,sys={tick:dt=>{const t=path[i];if(!t){X.systems.splice(X.systems.indexOf(sys),1);done&&done();return}p.crouch=!!crouch;p.cr=crouch?1:0;const dx=t[0]-p.x,dy=t[1]-p.y,d=Math.hypot(dx,dy),s=speed*dt;if(d<.15){i++;return}p.h=p.hp=Math.atan2(dx,dy);p.x+=dx/d*Math.min(s,d);p.y+=dy/d*Math.min(s,d);p.v=speed;p.vx=dx/d*speed;p.vy=dy/d*speed;if(Y().cam)Y().cam.camYaw=p.h}};X.use(sys)}};return 1})()`;
const S = {
  // a fight with Fitz on the quad, Saturday morning: T (his hair), then punches; the crowd; the pratfall; E for the humiliation
  fight: { url: '#alone&m=saturday&s=sat-quad&mischief', ready: `MischiefTest.setFor()==='sat-quad'&&!!__m.by('fitz')`, steps: [
    [`(()=>{const f=__m.by('fitz');for(const n of ['donnelly'])if(__m.by(n))__m.by(n).mwitness=false;__m.put(f.x,f.y-1.25,0);__m.X.press('taunt');return [f.x,f.y]})()`, 'hair', 1800],
    [`(()=>{__m.X.press('hit');const f=__m.by('fitz');let hum=0;__m.loop(()=>{const F=Fight13.active;if(!F)return;__m.face(f);if(F.humO&&!hum){hum=1;setTimeout(()=>__m.X.press('use'),400);return}const d=__m.near(f,1.0);if(!F.eli.act&&d<1.2&&F.lock&&!F.lock.out)__m.X.press('hit')});return !!Fight13.active})()`, 'swing', 900],
    [`[!!Fight13.active,Fight13.active&&Fight13.active.crowd.length]`, 'crowd', 900],
    [`[!!Fight13.active,Fight13.active&&Fight13.active.lock&&+Fight13.active.lock.st.toFixed(2)]`, 'mid', 1200],
    [`[!!Fight13.active,Fight13.active&&Fight13.active.lock&&+Fight13.active.lock.st.toFixed(2),Fight13.active&&!!Fight13.active.humO]`, 'later', 1200],
    [`[!!Fight13.active,Fight13.active&&!!Fight13.active.humO,Fight13.active&&Fight13.active.finished]`, 'down', 1500],
    [`[!!Fight13.active,Fight13.active&&Fight13.active.finished]`, 'humiliate', 2500],
    [`[!!Fight13.active,$S.flag('fight.won'),Rep13.points('carrow'),Rep13.points('crew')]`, 'after', 1500]],
    check: `!Fight13.active&&$S.flag('fight.won')===1` },
  // Theo's itching powder, from under the porch bench into Fitz's blazer; he puts it on, scratches, leaves for North Hall
  prank: { url: '#alone&m=saturday&s=sat-quad&mischief', ready: `MischiefTest.setFor()==='sat-quad'&&!!__m.by('fitz')`, steps: [
    [`(()=>{for(const n of ['donnelly','callum','cyrus','sam','hugo','pierce','raj','kip','felix','adrian','tucker'])if(__m.by(n))__m.by(n).mwitness=false;const f=__m.by('fitz');__m.X.unglance(f);f.h=Math.PI;__m.put(-19.0,1.15,-Math.PI/2);__m.X.hold('use',true);return 1})()`, 'pickup', 1500],
    [`(()=>{__m.X.hold('use',false);return __m.X.has('kit-itching')})()`, 'got', 600],
    [`(()=>{__m.put(11.55,-18.6,Math.PI);__m.X.hold('use',true);return MischiefTest.CARROW.rail})()`, 'plant', 1900],
    [`(()=>{__m.X.hold('use',false);__m.put(-9.5,-1.5,-.8);return $S.flag('prank.itching.fitz-blazer')||0})()`, 'planted', 7000],
    [`(()=>{const f=__m.by('fitz');return [f.clip,f.x.toFixed(1)]})()`, 'scratch', 4000],
    [`[$S.flag('mx.fitzItchSaid'),$S.flag('prank.itching.fitz')]`, 'itches', 4500]],
    check: `$S.flag('prank.itching.fitz-blazer')===1&&!__m.X.has('kit-itching')&&$S.flag('mx.fitzItchSaid')===1` },
  // the stink bomb, thrown at the chapel door; Father Benedict
  stink: { url: '#alone&m=saturday&s=sat-quad&mischief', ready: `MischiefTest.setFor()==='sat-quad'`, steps: [
    [`(()=>{for(const n of ['donnelly'])if(__m.by(n))__m.by(n).mwitness=false;__m.put(-19.0,-1.15,-Math.PI/2);__m.X.hold('use',true);return 1})()`, 'pickup', 1500],
    [`(()=>{__m.X.hold('use',false);__m.put(11,14.5,0);return __m.X.has('kit-stink')})()`, 'aim', 1200],
    [`(()=>{__m.X.press('grab');return 1})()`, 'throw', 700],
    [`(()=>$S.flag('prank.stink.chapel')||0)()`, 'cloud', 3500],
    [`(()=>{const b=__m.by('benedict');return b?[b.x.toFixed(1),b.y.toFixed(1)]:null})()`, 'benedict', 4000]],
    check: `$S.flag('prank.stink.chapel')===1` },
  // Cyrus's money clip, from behind, between his glances
  pickpocket: { url: '#alone&m=saturday&s=sat-quad&mischief', ready: `MischiefTest.setFor()==='sat-quad'&&!!__m.by('cyrus')`, steps: [
    [`(()=>{const c=__m.by('cyrus');for(const n of ['donnelly','sam','callum'])if(__m.by(n))__m.by(n).mwitness=false;const g=__m.X.glancers.find(g=>g.c===c);if(g){g.next=9;g.look=0}window.__cash=__m.X.cash();__m.put(c.x-Math.sin(c.h)*.75,c.y-Math.cos(c.h)*.75,c.h);return [c.x,c.y,c.h.toFixed(2)]})()`, 'behind', 1000],
    [`(()=>{__m.X.hold('use',true);return 1})()`, 'lift', 700],
    [`1`, 'lifting', 600],
    [`(()=>{__m.X.hold('use',false);return __m.X.cash()-window.__cash})()`, 'got', 1500]],
    check: `__m.X.cash()-window.__cash===60` },
  // Ashby's keys (he is moved off the talk's trigger for the test): he looks round mid-lift. A prefect: no deal, a demerit
  prefect: { url: '#alone&m=saturday&s=sat-quad&mischief', ready: `MischiefTest.setFor()==='sat-quad'&&!!__m.by('ashby')`, steps: [
    [`(()=>{const c=__m.by('ashby');Object.assign(c,{x:-4,y:-12,h:Math.PI/2,clip:'stand',z:0,mbusy:0});Steal13.mark({who:'ashby',item:'prefect-keys',glance:{every:[4,8],dur:1.4,tell:.6}});window.__d=Rep13.demerits();const g=__m.X.glancers.find(g=>g.c===c);if(g){g.next=9;g.look=0}__m.put(c.x-Math.sin(c.h)*.75,c.y-Math.cos(c.h)*.75,c.h);__m.X.hold('use',true);return [c.x.toFixed(1),c.y.toFixed(1)]})()`, 'lift', 450],
    [`(()=>{const c=__m.by('ashby'),g=__m.X.glancers.find(g=>g.c===c);if(g)g.next=0;return !!g})()`, 'turns', 900],
    [`(()=>{__m.X.hold('use',false);return [Rep13.demerits()-window.__d,__m.X.has('prefect-keys')]})()`, 'caught', 1800]],
    check: `Rep13.demerits()-window.__d===1&&!__m.X.has('prefect-keys')` },
  // a fight on the quad with Coach Donnelly watching: he comes, "Laps."
  staff: { url: '#alone&m=saturday&s=sat-quad&mischief', ready: `MischiefTest.setFor()==='sat-quad'&&!!__m.by('fitz')&&!!__m.by('donnelly')`, steps: [
    [`(()=>{const f=__m.by('fitz'),d=__m.by('donnelly');Object.assign(f,{x:-2,y:4.5,h:Math.PI,clip:'stand',z:0});d.h=Math.atan2(f.x-d.x,f.y-d.y);__m.put(-2,3.3,0);__m.X.press('taunt');window.__caught=null;Fight13.on('caught',c=>{window.__caught=__m.X.label(c)});return 1})()`, 'start', 1500],
    [`(()=>{__m.X.press('hit');const f=__m.by('fitz');__m.loop(()=>{const F=Fight13.active;if(!F)return;__m.face(f);const d=__m.near(f,1.0);if(!F.eli.act&&d<1.2)__m.X.press('hit')});return 1})()`, 'fight', 1500],
    [`[window.__caught]`, 'running', 2000],
    [`[window.__caught,$S.flag('fight.laps')]`, 'caught', 2500]],
    check: `window.__caught==='Coach Donnelly'` },
  // the girls' house, Friday 9:35 PM (house time, Charlie's note said yes to): along the yew hedge crouched, down by the ivy, up the fire escape
  // the girls' house route by the fire escape: in off the walk, crouched along the yew hedge (Miss Rook's lantern on the lawn), round the north gable, up the iron
  // stair, in over the sill (no cut), the note under No. 12, out of the window again, down, and home across the lawn
  girlshouse: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{__m.put(-41.2,26.6,-Math.PI/2);return GirlsHouse.state})()`, 'lawn', 2200],
    [`(()=>{__m.walk([[-44.4,27.0],[-59.3,27.0],[-59.6,16.4],[-61.5,16.4]],.9,true,()=>{window.__there=1});return GirlsHouse.state})()`, 'hedge', 6000],
    [`[GirlsHouse.run&&GirlsHouse.run.caughtN,__m.P().x.toFixed(1),__m.P().y.toFixed(1)]`, 'rook', 7000],
    [`(async()=>{await __m.till(()=>window.__there,40000);return [GirlsHouse.run&&GirlsHouse.run.caughtN,WhitJoin.on,__m.where()]})()`, 'gable', 1200],
    [`(async()=>{await __m.walkTo(-72.75,16.3,12000);await __m.walkTo(-72.75,14.7,4000);return __m.where()})()`, 'foot', 800],
    [`(async()=>{await __m.walkTo(-65,14.7,12000);const p=__m.P();p.h=Math.PI;__m.Y().cam={camYaw:Math.PI,camPitch:.12};return [__m.where(),__m.X.prompt&&String(__m.X.prompt.id)]})()`, 'landing', 1200],
    [`(()=>{__m.X.press('use');return [!!WhitJoin.climbing]})()`, 'sill', 700],
    [`(async()=>{await __m.till(()=>active===scenes.hall&&!WhitJoin.climbing,9000);return [__m.where(),GirlsHouse.state,WhitJoin.ins&&WhitJoin.ins.way]})()`, 'in', 1000],
    [`(async()=>{await __m.walkTo(1.0,36.5,6000);const p=active.scene.player;p.h=Math.PI/2;return __m.where()})()`, 'no12', 800],
    [`(async()=>{active.scene.keys.KeyE=1;await new Promise(r=>setTimeout(r,120));active.scene.keys.KeyE=0;const H=at('hall');H.SPOTS[0].on();await new Promise(r=>setTimeout(r,1500));return [Sign13.flag('sneak.whitcombe'),Sign13.flag('whitcombe.way')]})()`, 'note', 600],
    [`(async()=>{await __m.talk();await __m.walkTo(0,38.75,5000);return [__m.where(),GirlsHouse.state]})()`, 'window', 600],
    [`(()=>{at('hall').SPOTS[1].on();return !!WhitJoin.climbing})()`, 'climbout', 900],
    [`(async()=>{await __m.till(()=>active===scenes.yard&&!WhitJoin.climbing,9000);return __m.where()})()`, 'landing2', 800],
    [`(async()=>{await __m.walkTo(-72.75,14.7,12000);await __m.walkTo(-72.75,16.3,4000);await __m.walkTo(-59.6,16.6,15000);return __m.where()})()`, 'down', 600],
    [`(async()=>{await __m.walkTo(-59.6,26.8,12000,true);await __m.walkTo(-41.5,26.8,22000,true);await __m.till(()=>!WhitJoin.on,5000);return [__m.where(),GirlsHouse.state,WhitJoin.on,at('hall').ENV.whitcombe()]})()`, 'home', 800]],
    check: `$S.flag('sneak.whitcombe')==='delivered'&&$S.flag('whitcombe.way')==='fire'&&GirlsHouse.state==='done'&&!WhitJoin.on` },
  // the back door with Ashby's keys, past Bursar at a walk, up the back stair, the note, and out the same way
  whback: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{Mischief13.give('prefect-keys');Mischief13.give('note');__m.put(-50,16.4,-Math.PI/2);return GirlsHouse.state})()`, 'lawn', 1500],
    [`(()=>{__m.blind();__m.put(-62.6,16.4,Math.PI);__m.Y().cam={camYaw:Math.PI,camPitch:.12};return [GirlsHouse.state,WhitJoin.on]})()`, 'door', 1500],
    [`(async()=>{await __m.walkTo(-62.6,15.0,4000);await __m.till(()=>WhitJoin.on&&BACKSTAIR.swung>.6,5000);return [BACKSTAIR.swung,__m.where()]})()`, 'open', 600],
    [`(async()=>{__m.go(-62.6,13.0);await __m.till(()=>active===scenes.hall,6000);__m.halt();return [__m.where(),WhitJoin.ins&&WhitJoin.ins.way]})()`, 'in', 900],
    [`(async()=>{await __m.walkTo(-8.6,38.2,3000);await new Promise(r=>setTimeout(r,1200));const S=active.scene;S.cam={camYaw:Math.PI/2,camPitch:.08};await new Promise(r=>setTimeout(r,300));return [__m.where(),!!WhitJoin.ins.alarm,S.player.h.toFixed(2),scenes.hall.open.map(d=>d.name+':'+d.a.x.toFixed(1)+','+d.b.x.toFixed(1)),scenes.yard.open.map(d=>d.name),S.camera().eye.map(v=>+v.toFixed(2)),typeof eyeOf==='function'&&eyeOf(scenes.hall).eye.map(v=>+v.toFixed(2))]})()`, 'bursar', 1500],
    [`(async()=>{await __m.walkTo(-1.4,38.2,12000);await __m.walkTo(1.0,36.5,5000);return [__m.where(),!!WhitJoin.ins.alarm,$S.flag('bursar.friend')]})()`, 'upstairs', 800],
    [`(async()=>{at('hall').SPOTS[0].on();await new Promise(r=>setTimeout(r,800));await __m.talk();return [Sign13.flag('sneak.whitcombe'),Sign13.flag('whitcombe.way')]})()`, 'note', 600],
    [`(async()=>{await __m.walkTo(-1.4,38.2,5000);await __m.walkTo(-9.0,38.2,12000);__m.go(-9.9,38.2);await __m.till(()=>active===scenes.yard,6000);__m.halt();return [__m.where(),GirlsHouse.state]})()`, 'out', 900],
    [`(async()=>{await __m.walkTo(-62.6,16.5,4000);await __m.walkTo(-59.6,26.8,12000,true);await __m.walkTo(-41.5,26.8,22000,true);await __m.till(()=>!WhitJoin.on,5000);return [__m.where(),GirlsHouse.state,WhitJoin.on]})()`, 'home', 600]],
    check: `$S.flag('sneak.whitcombe')==='delivered'&&$S.flag('whitcombe.way')==='back'&&GirlsHouse.state==='done'&&!WhitJoin.on` },
  // inside by the fire window, and Miss Rook comes up the corridor while he stands in it: caught (6.5), a demerit, the clock to ten, Mrs. Caldwell at home
  whrook: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{GirlsHouse.start&&__m.put(-50,16.4,-Math.PI/2);return GirlsHouse.state})()`, 'lawn', 1500],
    [`(()=>{__m.put(-65,14.7,Math.PI);__m.Y().cam={camYaw:Math.PI,camPitch:.12};window.__d0=Mischief13.demerits();return WhitJoin.on})()`, 'landing', 1500],
    [`(async()=>{WhitJoin.climbIn();await __m.till(()=>active===scenes.hall&&!WhitJoin.climbing,9000);await __m.walkTo(0,24,9000);const p=active.scene.player;p.h=Math.PI;active.scene.cam={camYaw:Math.PI,camPitch:.1};const I=WhitJoin.ins;I.t=WhitcombeIn.ROOK.first+12;I.grace=0;return [__m.where(),JSON.stringify(WhitJoin.state().P.rook)]})()`, 'corridor', 2500],
    [`(async()=>{await __m.till(()=>Sign13.dialogue.active,8000);return [Sign13.dialogue.active,JSON.stringify(WhitJoin.state().P.rook)]})()`, 'seen', 1500],
    [`(async()=>{await __m.talk();return [Sign13.flag('sneak.whitcombe'),Mischief13.demerits()-window.__d0,Sign13.time.label(),GirlsHouse.state]})()`, 'caught', 800],
    [`(async()=>{await __m.walkTo(0,38.75,12000);at('hall').SPOTS[1].on();await __m.till(()=>active===scenes.yard&&!WhitJoin.climbing,9000);const p=__m.P();Object.assign(p,{x:-59.6,y:26.8});await new Promise(r=>setTimeout(r,500));await __m.walkTo(-41.5,26.8,22000,true);await __m.till(()=>Sign13.dialogue.active,4000);return [__m.where(),GirlsHouse.state,Sign13.dialogue.active]})()`, 'home', 1200],
    [`(async()=>{await __m.talk();return [Sign13.flag('gh.caldwell'),GirlsHouse.state]})()`, 'caldwell', 500]],
    check: `$S.flag('sneak.whitcombe')==='caught-rook'&&Mischief13.demerits()-window.__d0===1&&Sign13.time.get()%1440>=22*60&&$S.flag('gh.caldwell')===1` },
  // in at the back door and running past Bursar on the back stair: he barks (6.4); up the stair, then crouched behind the far curtain before Miss Rook comes (five seconds) saves him ("Is it the Bursar? It's not the Bursar.")
  whbark: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{Mischief13.give('prefect-keys');Mischief13.give('note');__m.put(-50,16.4,-Math.PI/2);return GirlsHouse.state})()`, 'lawn', 1500],
    [`(()=>{__m.blind();__m.put(-62.6,16.4,Math.PI);window.__d0=Mischief13.demerits();return WhitJoin.on})()`, 'door', 1500],
    [`(async()=>{await __m.walkTo(-62.6,15.0,4000);await __m.till(()=>BACKSTAIR.swung>.6,5000);__m.go(-62.6,13.0);await __m.till(()=>active===scenes.hall,6000);__m.halt();return __m.where()})()`, 'in', 600],
    [`(async()=>{__m.go(-1.0,38.2,true);await __m.till(()=>WhitJoin.ins.alarm,6000);await new Promise(r=>setTimeout(r,500));const b=document.querySelector('#mischief13 .say');window.__say=b&&b.style.opacity!=='0'?b.textContent:'';return [__m.where(),JSON.stringify(WhitJoin.ins.alarm),window.__say]})()`, 'bark', 300],
    [`(async()=>{await __m.till(()=>Math.hypot(active.scene.player.x+1.0,active.scene.player.y-38.2)<.4,8000);await __m.walkTo(0.1,38.2,3000);await __m.walkTo(0.1,38.8,3000);const p=active.scene.player;p.crouch=true;return [__m.where(),!!WhitJoin.ins.alarm,!!WhitJoin.ins.sim.world.hideAt(p.x,p.y)]})()`, 'hide', 600],
    [`(async()=>{await __m.till(()=>!WhitJoin.ins.alarm,8000);await new Promise(r=>setTimeout(r,1200));window.__dl=!!Sign13.dialogue.active;return [WhitJoin.ins.by,active.scene.player.v.toFixed(2),__m.where(),$S.flag('sneak.whitcombe'),Mischief13.demerits()-window.__d0,WhitJoin.ins.over,window.__dl,WhitJoin.ins.busy]})()`, 'foxes', 2400]],
    check: `!WhitJoin.ins.over&&!WhitJoin.ins.busy&&!window.__dl&&Mischief13.demerits()===window.__d0&&/Wuff/.test(window.__say)` },
  // the same bark, standing at the stair's foot: Miss Rook comes out and he is caught (6.5)
  whbarkcaught: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{Mischief13.give('prefect-keys');Mischief13.give('note');__m.put(-50,16.4,-Math.PI/2);return GirlsHouse.state})()`, 'lawn', 1500],
    [`(()=>{__m.blind();__m.put(-62.6,16.4,Math.PI);window.__d0=Mischief13.demerits();return WhitJoin.on})()`, 'door', 1500],
    [`(async()=>{await __m.walkTo(-62.6,15.0,4000);await __m.till(()=>BACKSTAIR.swung>.6,5000);__m.go(-62.6,13.0);await __m.till(()=>active===scenes.hall,6000);__m.halt();return __m.where()})()`, 'in', 600],
    [`(async()=>{__m.go(-7.2,38.2,true);await __m.till(()=>WhitJoin.ins.alarm,6000);__m.halt();return [__m.where(),!!WhitJoin.ins.alarm]})()`, 'bark', 300],
    [`(async()=>{await __m.till(()=>Sign13.dialogue.active,9000);return [__m.where(),Sign13.dialogue.active]})()`, 'rook', 1500],
    [`(async()=>{await __m.talk();return [$S.flag('sneak.whitcombe'),Mischief13.demerits()-window.__d0,GirlsHouse.state]})()`, 'caught', 600]],
    check: `$S.flag('sneak.whitcombe')==='caught-rook'&&Mischief13.demerits()-window.__d0===1` },
  // the three girls (6.5): Margot looks up from her ironing and lets him go, Paige reads the note and points at the back stair, Clem shrieks (Miss Rook in
  // five seconds: he gets downstairs); then the treacle tart for Bursar, who wags instead of barking
  whgirls: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{Mischief13.give('tart');__m.put(-50,16.4,-Math.PI/2);return GirlsHouse.state})()`, 'lawn', 1500],
    [`(()=>{__m.put(-65,14.7,Math.PI);window.__d0=Mischief13.demerits();return WhitJoin.on})()`, 'landing', 1500],
    [`(async()=>{WhitJoin.climbIn();await __m.till(()=>active===scenes.hall&&!WhitJoin.climbing,9000);WhitJoin.ins.t=-30;await __m.walkTo(-.2,11.6,25000,true);const p=active.scene.player;p.h=Math.PI;active.scene.cam={camYaw:Math.PI,camPitch:.12};return __m.where()})()`, 'margot', 900],
    [`(async()=>{WhitJoin.caughtBy('margot');await new Promise(r=>setTimeout(r,700));await __m.talk();return [WhitJoin.ins.done.margot,WhitJoin.ins.over,Sign13.flag('sneak.whitcombe')]})()`, 'margot2', 600],
    [`(async()=>{await new Promise(r=>setTimeout(r,2200));WhitJoin.caughtBy('paige');await new Promise(r=>setTimeout(r,700));await __m.talk();return [WhitJoin.ins.done.paige,WhitJoin.ins.over]})()`, 'paige', 600],
    [`(async()=>{await new Promise(r=>setTimeout(r,2200));WhitJoin.ins.t=-30;await __m.walkTo(-.6,2.6,9000);WhitJoin.caughtBy('clem');await new Promise(r=>setTimeout(r,700));await __m.talk();return [WhitJoin.ins.done.clem,JSON.stringify(WhitJoin.ins.alarm)]})()`, 'clem', 300],
    [`(async()=>{__m.go(-6.35,-3.6,true);await __m.till(()=>!WhitJoin.ins.alarm,9000);__m.halt();await new Promise(r=>setTimeout(r,800));return [__m.where(),WhitJoin.ins.over,WhitJoin.ins.busy,WhitJoin.ins.by]})()`, 'downstairs', 900],
    [`(async()=>{active.scene.player.x=-7.3;active.scene.player.y=38.2;active.scene.player.z=WhitcombeIn.FL;await new Promise(r=>setTimeout(r,500));const s=at('hall').SPOTS.find(o=>/tart/.test(o.label));s.on();await new Promise(r=>setTimeout(r,700));await __m.talk();return [Sign13.flag('bursar.friend'),Mischief13.has('tart')]})()`, 'tart', 900],
    [`(async()=>{__m.go(-1.0,38.2,true);await new Promise(r=>setTimeout(r,2500));__m.halt();return [__m.where(),!!WhitJoin.ins.alarm]})()`, 'wag', 300]],
    check: `!WhitJoin.ins.over&&WhitJoin.ins.done.margot&&WhitJoin.ins.done.paige&&WhitJoin.ins.done.clem&&!WhitJoin.ins.alarm&&$S.flag('bursar.friend')===1&&Mischief13.demerits()===window.__d0` },
  // in at the front door while Sloane is looking up from her book: caught-sloane, the note taken
  whfront: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{__m.put(-50,1,-Math.PI/2);return GirlsHouse.state})()`, 'lawn', 1500],
    [`(()=>{__m.blind();__m.put(-57.6,1,-Math.PI/2);__m.Y().cam={camYaw:-Math.PI/2,camPitch:.12};return [WhitJoin.on,D.out.d.b.x]})()`, 'porch', 1500],
    [`(async()=>{await __m.walkTo(-59.6,1,4000);await __m.till(()=>D.out.d.isOpen&&D.out.a>.6,5000);return [D.out.a,__m.where()]})()`, 'opens', 600],
    [`(async()=>{__m.go(-62,1);await __m.till(()=>active===scenes.hall,6000);__m.halt();const I=WhitJoin.ins;I.sl=9;I.grace=0;return [__m.where(),I&&I.way]})()`, 'in', 900],
    [`(async()=>{await __m.walkTo(-6.35,-8,6000);await __m.till(()=>Sign13.dialogue.active,6000);return [__m.where(),Sign13.dialogue.active]})()`, 'sloane', 1500],
    [`(async()=>{await __m.talk();return [Sign13.flag('sneak.whitcombe'),Mischief13.has('note'),GirlsHouse.state]})()`, 'caught', 600]],
    check: `$S.flag('sneak.whitcombe')==='caught-sloane'&&!Mischief13.has('note')` },
  ghprobe: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-40.6,2,Math.PI);1`, ready: `true`, steps: [
    [`[active.name,Sign13.mission.step().id,Play13.current()&&Play13.current().id,Sign13.time.label(),Sign13.flag('note.yes'),GirlsHouse.state,Sign13.busy,Sign13.flag('play.open'),MischiefTest.setFor()]`, 'a', 4000],
    [`[active.name,Play13.current()&&Play13.current().id,Sign13.time.label(),GirlsHouse.state,Sign13.busy,Sign13.flag('play.open'),Sign13.flag('play.fri-afternoon.closed'),Sign13.flag('play.fri-afternoon.end')]`, 'b', 500]], check: '1' },
  // indoors (Interact13 spots), Friday 4 PM: the Regents Cup out of the Athletic Building's trophy case, onto North Hall's common-room mantel
  inside: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(16*60);1`, ready: `!!scenes.wing&&!!scenes.hall&&!!Play13.current()`, steps: [
    [`(()=>{active=scenes.wing;const p=active.scene.player;Object.assign(p,{x:-43.6,y:-42.3,z:0,h:0,v:0,vx:0,vy:0});active.scene.free=null;return [!!Interact13.spots.find(s=>s.id==='mx-cup')]})()`, 'case', 1500],
    [`(()=>{const ok=Interact13.use();return [ok,Mischief13.has('regents-cup'),Sign13.time.label()]})()`, 'took', 2500],
    [`(()=>{active=scenes.hall;const p=active.scene.player;Object.assign(p,{x:4.9,y:25,z:0,h:Math.PI/2,v:0,vx:0,vy:0});active.scene.free=null;return 1})()`, 'mantel', 1500],
    [`(()=>{const ok=Interact13.use();return [ok,Sign13.flag('cup.shown'),Rep13.get('crew')]})()`, 'shown', 2000]],
    check: `Sign13.flag('steal.cup')===1&&Sign13.flag('cup.shown')===1` },
  // Friday afternoon on the quad: Kip's stopwatch from behind, Rhys's whoopee cushion ($3), rose hips by the porch, the powder in Fitz's blazer on Carrow's rail
  friday: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(15*60+50);active=scenes.yard;__m.put(-10,-8,0);1`, ready: `MischiefTest.setFor()==='hall'&&!!__m.by('kip')`, steps: [
    [`(()=>{for(const c of __m.Y().chars)if(c!==__m.P())c.mwitness=false;const k=__m.by('kip');k.h=0;__m.put(k.x-Math.sin(k.h)*.7,k.y-Math.cos(k.h)*.7,k.h);__m.X.hold('use',true);return [k.x,k.y,__m.X.prompt&&String(__m.X.prompt.id)]})()`, 'kip', 1800],
    [`(()=>{__m.X.hold('use',false);const r=MischiefTest.by('rhys');__m.put(r.x,r.y-1.2,0);__m.X.press('use');return [__m.X.has('kip-watch'),!!r]})()`, 'rhys', 1200],
    [`(()=>{__m.put(-19.9,4.6,-Math.PI/2);__m.X.press('use');return [__m.X.has('kit-cushion'),Mischief13.cash()]})()`, 'roses', 1200],
    [`(()=>{__m.put(11.55,-18.6,Math.PI);__m.X.hold('use',true);return [__m.X.has('kit-itching'),__m.X.prompt&&String(__m.X.prompt.id)]})()`, 'rail', 2200],
    [`(()=>{__m.X.hold('use',false);return [Sign13.flag('prank.itching.fitz-blazer'),Sign13.flag('prank.itching.fitz'),Sign13.time.label()]})()`, 'done', 800]],
    check: `__m.X.has('kip-watch')&&__m.X.has('kit-cushion')&&Sign13.flag('prank.itching.fitz-blazer')===1` },
  // Saturday at dusk: Theo's card under the M6's wiper at the turning circle, then the photograph (economy's spot #2)
  card: { url: '#alone&m=saturday&s=sat-dusk&mischief', ready: `MischiefTest.setFor()==='sat-dusk'&&!!MischiefTest.m6()`, steps: [
    [`(()=>{for(const c of __m.Y().chars)if(c!==__m.P())c.mwitness=false;Mischief13.give('kit-owner');const c=MischiefTest.m6(),F=[Math.sin(c.h),Math.cos(c.h)],R=[Math.cos(c.h),-Math.sin(c.h)],q=[c.x+F[0]*.55+R[0]*1.9,c.y+F[1]*.55+R[1]*1.9];__m.put(q[0],q[1],Math.atan2(c.x+F[0]*.55-q[0],c.y+F[1]*.55-q[1]));__m.X.hold('use',true);return [c.x,c.y,c.h,__m.X.prompt&&String(__m.X.prompt.id)]})()`, 'plant', 2200],
    [`(()=>{__m.X.hold('use',false);return [Sign13.flag('tripp.calls'),__m.X.prompt&&String(__m.X.prompt.id)]})()`, 'planted', 1500],
    [`(()=>{__m.X.press('use');return [__m.X.prompt&&String(__m.X.prompt.id)]})()`, 'photo', 2500],
    [`[Sign13.flag('photo.m6-card'),Sign13.flag('photo.count')]`, 'snapped', 600]],
    check: `Sign13.flag('tripp.calls')===1&&Sign13.flag('photo.m6-card')===1` },
  // Saturday detention: three demerits on Friday, and the morning's window begins with Ashby in the Long Room
  detention: { url: '#alone&m=saturday&s=sat-quad&mischief', pre: `Sign13.flag('play.demerits.fri',3);Sign13.flag('play.demerits',3);window.__t0=Sign13.time.get();1`, ready: `!!Play13.current()`, steps: [
    [`[Sign13.flag('detention.done'),Sign13.dialogue.active,Sign13.time.label()]`, 'start', 3000],
    [`(async()=>{for(let i=0;i<40&&Sign13.flag('play.demerits.fri')!==0;i++){if(Sign13.dialogue.active)Sign13.input.inject('advance');await new Promise(r=>setTimeout(r,400))}return [Sign13.flag('detention.done'),Mischief13.demerits(),Sign13.time.label(),Sign13.time.get()-window.__t0]})()`, 'served', 800]],
    check: `Sign13.flag('detention.done')===1&&Mischief13.demerits()===0&&Sign13.time.get()-window.__t0>=19` },
  // athletic/join.js's car park side doors at 2 AM (sat-home): walk out through the west one and back, log any throw
  parkdoor: { url: '#alone&m=saturday&s=sat-home&mischief', ready: `!SatEnd.locked&&!Sign13.busy&&!SatEnd.shot`, steps: [
    [`(()=>{window.__pd=[];const Y=__m.Y();__m.put(-15.2,-45.5,0);__m.walk([[-15.2,-43.2],[-15.2,-41.0],[-18,-42.3],[-15.2,-42.1],[-15.2,-45.5],[-12,-46]],1.3,false,()=>{window.__pdone=1});return [!!Y.parkWay,Y.swing&&Object.keys(Y.swing)]})()`, 'walk', 9000],
    [`[window.__pdone,__m.P().x.toFixed(1),__m.P().y.toFixed(1),JSON.stringify(__m.Y().swing)]`, 'back', 800]],
    check: `window.__pdone===1` },
  parkdoor2: { url: '#alone&m=saturday&s=sat-home&mischief', ready: `true`, steps: [
    [`[SatEnd.locked,Sign13.busy,!!scenes.wing,!!scenes.yard]`, 'early', 6000],
    [`(()=>{__m.put(-15.2,-44.5,0);__m.walk([[-15.2,-41.0],[-15.2,-45]],1.3,false);return 1})()`, 'walk', 6000],
    [`[SatEnd.locked,Sign13.busy,GirlsHouse.state]`, 'late', 500]], check: '1' },
  probe: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{__m.put(-50,2.6,-Math.PI/2);return 1})()`, 'p1', 1500],
    [`(()=>{const R=GirlsHouse.run;if(!R)return ['norun',GirlsHouse.state];const g=R.sim.guards[0],o=R.out();return [GirlsHouse.state,!!R.chars.rook,R.chars.rook&&[R.chars.rook.x.toFixed(1),R.chars.rook.y.toFixed(1),!!R.chars.rook.gone],g.x.toFixed(1),g.y.toFixed(1),g.state,o&&o.detect&&[o.detect.level,+o.detect.value.toFixed(2)],R.on,Sign13.busy,__m.Y().chars.length]})()`, 'p2', 3000],
    [`(()=>{const R=GirlsHouse.run;const g=R.sim.guards[0],o=R.out();return [g.x.toFixed(1),g.y.toFixed(1),g.state,o&&o.detect&&[o.detect.level,+o.detect.value.toFixed(2)],R.caughtN]})()`, 'p3', 500]], check: '1' },
  // straight across the lit lawn to the porch: Miss Rook
  caught: { url: '#alone&m=friday&s=hall&mischief', pre: `Sign13.time.set(21*60+35);Sign13.flag('note.yes',1);Sign13.flag('note.asked',1);active=scenes.yard;__m.put(-18.5,2.5,Math.PI);1`, ready: `GirlsHouse.state==='offered'&&!Sign13.busy`, steps: [
    [`(()=>{__m.put(-41.2,2.6,-Math.PI/2);return 1})()`, 'start', 1200],
    [`(async()=>{for(let k=0;k<80;k++){const R=GirlsHouse.run,g=R&&R.sim.guards[0];if(g&&g.wp===0&&Math.hypot(g.x+58.1,g.y-1)<.5)break;await new Promise(r=>setTimeout(r,250))}__m.put(-48.5,2.4,-Math.PI/2);__m.walk([[-53,2.4]],1.4,false);return GirlsHouse.state})()`, 'across', 2500],
    [`[GirlsHouse.run&&GirlsHouse.run.caughtN,Sign13.dialogue.active]`, 'seen', 1800],
    [`[GirlsHouse.run&&GirlsHouse.run.caughtN,Sign13.dialogue.active,$S.flag('sneak.whitcombe')]`, 'rook', 2500]],
    check: `$S.flag('sneak.whitcombe')==='caught-rook'` }
};
if (name && name.startsWith('@')) S[name] = JSON.parse((await import('node:fs')).readFileSync(name.slice(1), 'utf8'));   // a scenario from a JSON file (probes)
const sc = S[name]; if (!sc) { console.log('scenarios:', Object.keys(S).join(' ')); process.exit(2); }
let ok = false;
try {
  const { targetId } = await c('Target.createTarget', { url: 'about:blank' }); sid = (await c('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  await c('Page.enable'); await c('Runtime.enable'); await c('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await c('Page.navigate', { url: encodeURI('file://' + (process.env.PAGE||path.join(ROOT, 'opening/The-13th-Sign-Opening.html'))) + sc.url });
  const t0 = Date.now(); for (let i = 0; i < 300 && !await e('window.ready===true').catch(() => 0); i++) await sleep(300);
  console.log(name, 'ready after', (Date.now() - t0) / 1000, 's');
  await e(LIB);
  if (sc.pre) { for (let i = 0; i < 100 && !await e('!!(window.ready&&scenes.yard&&Sign13.mission)').catch(() => 0); i++) await sleep(300); console.log('pre:', await e(sc.pre).catch(x => String(x).slice(0, 200))); }
  for (let i = 0; i < 100 && !await e(sc.ready).catch(() => 0); i++) await sleep(300);
  console.log('set up:', await e(sc.ready).catch(x => String(x)));
  // skip the step card and any opening talk, so the yard is in play
  for (let i = 0; i < 20 && await e('!!(Sign13.busy||Sign13.dialogue.active)').catch(() => 0); i++) { await e(`document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));1`); await sleep(600); }
  for (const [js, tag, ms] of sc.steps) { console.log(' ', tag, JSON.stringify(await e(js).catch(x => String(x).slice(0, 300)))); await sleep(ms || 1500); await shot(tag); }
  ok = !!await e(sc.check).catch(x => (console.log('check threw', String(x)), false));
  console.log(name, ok ? 'PASS' : 'FAIL');
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 6).join('\n'));
} finally { proc.kill(); await sleep(400); rmSync(prof, { recursive: true, force: true }); }
process.exit(ok && !errs.length ? 0 : 1);
