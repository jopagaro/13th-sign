// prepended to every job: free(name, scene, eye, at, fov) shoots one view with the HUD hidden
const hide=`for(const el of document.querySelectorAll('.s13-card,.s13-fade,.s13-bars,.s13-dlg,.s13-obj,.s13-hint,.s13-mini,.s13-ph,#card,#loading'))el.style.display='none';0`;
const info=async()=>e(`JSON.stringify({act:active&&active.name,scenes:Object.keys(scenes),p:active&&[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+(+v).toFixed(1)),step:Sign13.mission.step()&&Sign13.mission.step().id,t:Sign13.time.label()})`);
const free=async(name,env,eye,at,fov=1.0,ms=2000)=>{try{const ok=await e(`(()=>{if(!scenes.${env})return 0;active=scenes.${env};for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:${fov}};return 1})()`);if(!ok){log('no scene',env);return}await sleep(ms);await e(hide).catch(()=>0);await snap(name)}catch(x){log('free fail',name,String(x).slice(0,200))}};
await sleep(5000);log(await info());await e(hide).catch(()=>0);
for(let i=0;i<120;i++){if(await e("!!(window.ready&&scenes.wing&&scenes.wing.scene&&scenes.wing.scene.CK)").catch(()=>0))break;await sleep(2000)}log("wing",await e("!!(scenes.wing&&scenes.wing.scene)"),"CK",await e("!!(scenes.wing&&scenes.wing.scene&&scenes.wing.scene.CK)"));
await sleep(5000);log(await info());await e(hide).catch(()=>0);
await e("(()=>{active=scenes.wing;for(const n in scenes)scenes[n].host.style.opacity=0;active.host.style.opacity=1;const w=active.scene;w.free=null;w.place(23.4,3.3,w.Z3,Math.PI);return 1})()");
await sleep(800);
const walk=async(pts,tag)=>{for(const [x,y,expectBlock] of pts){const t=Date.now();let d;
 while(Date.now()-t<(expectBlock?3500:9000)){d=await e(`(()=>{const w=active.scene,p=w.player,d=Math.hypot(${x}-p.x,${y}-p.y);w.cam={camYaw:Math.atan2(${x}-p.x,${y}-p.y),since:0};w.keys.KeyW=d>.2?1:0;return d})()`);if(d<.2)break;await sleep(50)}
 await e("active.scene.keys.KeyW=0");const p=await e("[active.scene.player.x,active.scene.player.y,active.scene.player.z].map(v=>+v.toFixed(2)).concat([clockGate&&+clockGate.a.toFixed(2)])");
 log(tag,'to',x,y,'at',JSON.stringify(p),d<.2?'OK':expectBlock?'BLOCKED (expected)':'STUCK');}};
const P=(r,deg)=>[+(21.9+r*Math.cos(deg*Math.PI/180)).toFixed(3),+(2.05+r*Math.sin(deg*Math.PI/180)).toFixed(3)];
await walk([[21.3,3.4,1]],'NOOK');
await walk([[22.69,3.27],P(.62,57),P(.5,35)],'GATE');
const up=[];for(let a=15;a>=-295;a-=20)up.push(P(.5,a));up.push(P(.5,-310),P(.6,-330),P(.7,-340));
await walk(up,'UP');
await snap('walk-top');
await walk([[23.5,1.3],[24.6,-1.2],[22.2,-1.4],[21.7,-.7],[22.4,.9],[23.6,0,1],[21.4,1.6,1]],'ROOM');
await snap('walk-room');
const dn=[P(.7,20),P(.6,30),P(.5,50)];for(let a=-295;a<=15;a+=20)dn.push(P(.5,a));dn.push(P(.5,35),P(.62,57),[22.69,3.27],[23.4,3.3]);
await walk(dn.map(([x,y])=>[x,y]).map((q,i)=>q),'DOWN');
await sleep(1500);log('gate',await e("clockGate&&clockGate.a"));
await snap('walk-back-landing');
log(await info());
