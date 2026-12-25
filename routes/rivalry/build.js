// ---------- THE RIVALRY: puts the road together (../regents/build.js; the scenery in Saturday's metres, the doors of the cars as in ../leo) ----------
// squeeze (../leo/squeeze.py) packs the big meshes gzipped, listed in data.gz: back to the base64 the kit reads, before meshes() and kitCars()
async function setupRoute(){await unzip();matArrays();doorsRaw();hooks()}
async function unzip(){
 for(const path of data.gz||[]){const k=path.split('.'),n=k.pop();let o=data;for(const x of k)o=o[x];
  const b=atob(o[n]),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);
  const u=new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));o[n]=btoa(s)}
 data.gz=null}
function signs(){
 // rows 0-5 and 7: boards 8:1; row 6: eight square signs
 const img=document.createElement('canvas');img.width=1024;img.height=2304;   // fix-approaches: 18 rows (was 16); rows 16 and 17 the fingerpost at the fork (GATES.paint)
 const g=img.getContext('2d'),H=128;g.textAlign='center';g.textBaseline='middle';
 const fit=(t,x,y,f,w)=>{g.font=f;g.fillText(t,x,y,w)},bd=(i,bg,edge)=>{g.fillStyle=bg;g.fillRect(0,i*H,1024,H);g.strokeStyle=edge;g.lineWidth=5;g.strokeRect(9,i*H+9,1006,H-18);g.fillStyle=edge};
 bd(0,'#16201b','#d9b26a');fit('REDWOOD  ACADEMY',512,64,'bold 70px Georgia',930);
 bd(1,'#23463c','#f4ead0');fit('Ellery Cove General Store',512,H+64,'italic bold 66px Georgia',940);
 bd(2,'#7d2a20','#f6ead2');fit('THE  CRAB  POT   ·   CHOWDER',512,2*H+64,'bold 56px Georgia',940);
 bd(3,'#e6dcc2','#3a2c20');fit('HALE & SONS  ·  SAWMILL  ·  1911',512,3*H+64,'bold 56px Georgia',940);
 bd(4,'#4a3322','#f1e2bd');fit('ABBEY  GROVE',512,4*H+48,'bold 62px Georgia',940);fit('PLEASE  DO  NOT  CARVE  THE  TREES',512,4*H+98,'bold 28px Arial',940);
 bd(5,'#4a3322','#f1e2bd');fit('GULL  POINT',512,5*H+48,'bold 62px Georgia',940);fit('ELEV  345  FT     ·     NO  OVERNIGHT  PARKING',512,5*H+98,'bold 28px Arial',940);
 for(const [i,t,bg,fg] of [[8,'OYSTERS  ·  ONE DOLLAR','#f4ead0','#7a2a20'],[9,'HOT  CHOWDER','#24506b','#f6ead2'],[10,'APPLE  CIDER','#7a2f1e','#f6e2b0'],[11,'THE  HARBOR  INN','#1d3140','#e9d6a4'],[12,'SMOKED  SALMON','#f0e6cc','#23463c'],[13,'BAIT  &  TACKLE','#e9dfc8','#1f3a5a'],[14,'KETTLE  CORN','#c9952c','#2a1a10'],[15,'ELLERY  COVE  ·  POP. 640','#2c5a44','#f2ecd8']]){bd(i,bg,fg);fit(t,512,i*H+66,'bold 66px Georgia',940)}
 bd(7,'#f1e9d4','#1f4a63');fit('ELLERY COVE OYSTER FAIR',512,7*H+46,'bold 62px Georgia',960);fit('SATURDAY  &  SUNDAY     ·     OCTOBER  14  –  15',512,7*H+98,'bold 30px Arial',940);
 const tile=(j,f)=>{g.save();g.translate(j*H,6*H);g.beginPath();g.rect(0,0,H,H);g.clip();f();g.restore()},Y='#ffb41e',B='#16181b';
 for(const j of [0,1])tile(j,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.strokeStyle=B;g.lineWidth=24;g.beginPath();const m=j?x=>H-x:x=>x;g.moveTo(m(84),8);g.lineTo(m(35),64);g.lineTo(m(84),120);g.stroke()});
 tile(2,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.fillStyle=B;fit('STEEP',64,44,'bold 25px Arial');fit('8 %',64,72,'bold 30px Arial');fit('GRADE',64,98,'bold 18px Arial')});
 for(const [j,d] of [[3,1],[4,-1]])tile(j,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.strokeStyle=g.fillStyle=B;g.lineWidth=10;g.translate(64,64);g.scale(d,1);g.beginPath();g.moveTo(-18,34);g.lineTo(-18,-8);g.arc(0,-8,18,PI,0);g.lineTo(18,12);g.stroke();g.beginPath();g.moveTo(4,8);g.lineTo(32,8);g.lineTo(18,30);g.fill()});
 tile(5,()=>{g.fillStyle='#4a3322';g.fillRect(0,0,H,H)});
 // 6: the limit through the village; 7: the narrow bridge (both put up in scenery.js)
 tile(6,()=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,H,H);g.strokeStyle=B;g.lineWidth=5;g.strokeRect(10,6,H-20,H-12);g.fillStyle=B;fit('SPEED',64,26,'bold 19px Arial');fit('LIMIT',64,47,'bold 19px Arial');fit('25',64,92,'bold 50px Arial')});
 tile(7,()=>{g.fillStyle=Y;g.fillRect(0,0,H,H);g.fillStyle=B;fit('NARROW',64,52,'bold 21px Arial');fit('BRIDGE',64,78,'bold 21px Arial')});
 if(typeof GATES!=='undefined')GATES.paint(g,16*H,H);if(typeof CK!=='undefined')CK.paint(g,16*H,H,[0,0,0,1]);   // w3-coast: the fourth half, BLACKWOOD PASS, for Hale Farm's fingerpost
 texture('signs',img,false);
}
function buildRoad(){
 const T=performance.now(),step=n=>{if(testing)console.log(n,round(performance.now()-T))};
 cutDoors();
 forest();schoolWoods();farWood();step('forest');academy();timberBridge();sawmill();giants();gullPoint();meadow();coast();village();fair();roadside();slopes();scenery();if(typeof vssCrab==='function')vssCrab();farmland();step('places');
 carriageway(-14,A.end-8);edges();step('road');terrain();step('terrain');far();airLight();bayDress({at:at0,heading:heading0,ground,kept});   // w3-coast: ../regents/bayroad.js, in Saturday's metres
 sceneInfo=K.done();chunks=sceneInfo.chunks;step('done '+round(sceneInfo.quads/1000)+'k quads '+chunks.length)
}
