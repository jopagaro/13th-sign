// node opening/lodgegate/test.mjs: Mr. Briggs's round at 10:50 PM on the real yard (yard-geometry.json), played by scripted players.
// Checks: the round's stops are on the floor; running or walking straight for the car gets him caught; following Briggs through the arch and peeling
// off west gets him to the Porsche unseen, in under a minute; the torch boxes fit the shader's 28.
import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),HERE=dirname(fileURLToPath(import.meta.url));
const St=require('../../stealth/stealth.js'),YG=require('./yardguard.js'),LG=require('./lodgegate.js');
const Y=JSON.parse(readFileSync(join(HERE,'yard-geometry.json'),'utf8'));
const H=Math.PI/2,CARS=[{mesh:'porsche',x:-11,y:-48.6,h:H},{mesh:'sedan',x:-11.2,y:-35.2,h:H},{mesh:'suv',x:-11.1,y:-38.9,h:-H},{mesh:'porsche',x:11.3,y:-34.3,h:-H},{mesh:'sedan',x:11.2,y:-37.9,h:-H},{mesh:'suv',x:11.1,y:-45.4,h:H}];
const solid=(x,y)=>!Y.areas.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3])||Y.boxes.some(b=>x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]);
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL',m)}else console.log('ok  ',m)};
// the same defaults as YardGuard.start
const guard=g=>({hearing:1,range:10,half:22*Math.PI/180,torch:null,eye:1.2,closeRange:1.25,touchRange:.6,tNear:.22,tFar:1,drain:.55,drainDelay:.35,noticeAt:.3,investigateAt:.62,walkSpeed:1.55,investigateSpeed:1.7,lookTime:2.2,react:.6,...g});
function play(steps,max=90){
 const sim=St.create({...YG.world(Y.areas,Y.boxes,CARS),ambient:1,guards:[guard({...LG.GUARD,barks:LG.BARKS})],options:{lightMin:1,shoutRadius:0,seed:13},player:{standHeight:.8,crouchHeight:.6,runNoise:3.6,walkNoise:1.3,walk:1.35,run:4}});
 let px=LG.START[0],py=LG.START[1],wall=null;for(const s of steps)if(s.to){const k=Math.ceil(Math.hypot(s.to[0]-px,s.to[1]-py)/.1);for(let i=0;i<=k;i++){const x=px+(s.to[0]-px)*i/k,y=py+(s.to[1]-py)*i/k;if(solid(x,y)&&!wall)wall=[x,y]}px=s.to[0];py=s.to[1]}
 const r=new St.Runner(sim,{x:LG.START[0],y:LG.START[1],h:H},steps),dt=1/30;let t=0;
 for(;t<max;t+=dt){const p=r.update(dt);if(r.done)return {t,wall};sim.update(dt,p);if(sim.guards.some(g=>g.s>=.97||g.state==='chase'))return {caught:t,at:[p.x,p.y],wall}}
 return {timeout:t,wall}}
const B=s=>s.guards[0],run=to=>({to,mode:'run'}),walk=to=>({to});
const toCar=[run([-4,-33]),run([-7.5,-43.5]),run(LG.CAR.map((v,i)=>i?v+.2:v))];
ok(LG.ROUTE.every(w=>!solid(w.x,w.y)),'every stop of the round is on the floor');
ok(YG.shaderBoxes(CARS).length<=28,'torch shadow boxes fit the shader ('+YG.shaderBoxes(CARS).length+'/28)');
const naiveRun=play([run([-6,0]),run([-2.3,-2.3]),run([-1,-6]),run([-1,-17]),run([0,-19.5]),run([0,-29]),...toCar]);
ok(naiveRun.caught&&!naiveRun.wall,'running straight for the car: caught ('+(naiveRun.caught||0).toFixed(1)+' s)');
const naiveWalk=play([walk([-6,0]),walk([-2.3,-2.3]),walk([-1,-6]),walk([-1,-17]),walk([0,-19.5]),walk([0,-29]),walk([-4,-33]),walk([-7.5,-43.5]),walk(LG.CAR.map((v,i)=>i?v+.2:v))]);
ok(naiveWalk.caught&&!naiveWalk.wall,'walking straight for the car: caught ('+(naiveWalk.caught||0).toFixed(1)+' s)');
const follow=[run([-7,0]),{until:s=>B(s).y<-20.5},run([-2.3,-2.3]),run([-1,-6]),run([-1,-16]),run([0,-19.5]),run([0,-23.5]),walk([0,-28.8]),walk([-1.5,-30.1])];
const peel=play([...follow,walk([-5,-31]),...toCar]);
ok(peel.t&&!peel.wall&&peel.t<60,'follow him through the arch, peel off west: through in '+(peel.t||0).toFixed(1)+' s');
const shadow=play([...follow,walk([-5,-30.1]),{until:s=>B(s).y>-31&&!B(s).waiting},...toCar]);
ok(shadow.t&&!shadow.wall&&shadow.t<60,'follow, wait in the arch\u2019s shadow till he turns back: through in '+(shadow.t||0).toFixed(1)+' s');
const north=play([run([-7,0]),{wait:40}],45);
ok(!north.caught,'the north half of the quad is never in his light (40 s by the hedges)');
console.log(fails?`${fails} of ${n} FAILED`:`all ${n} pass`);process.exit(fails?1:0);
