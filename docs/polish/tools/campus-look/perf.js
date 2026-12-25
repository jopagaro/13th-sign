// campus-look perf: draw cost (ms a frame, the yard's own draw() with a 1-pixel read-back) at fixed cameras, 40 frames each, two rounds
const cams=[['forecourt',[60.5,-14,1.7],[46,-4,3]],['avenue',[66,-5.8,1.7],[160,-5.8,5]],['west-lawn',[-40,-12,1.7],[-62,6,3.5]],['kitchen-court',[6,33.5,1.7],[-18,38,2.6]],['whitcombe',[-46,8,1.7],[-60.5,1,2.6]],['quad',[-19,-17.5,1.7],[8,10,3]]];
await sleep(4000);const out={};
for(const H of ['16:00','21:30']){await e(`Sign13.time.set('${H}')`);await sleep(4000);
 for(let r=0;r<2;r++)for(const [n,eye,at] of cams){await e(`(()=>{active=scenes.yard;active.scene.free={eye:${JSON.stringify(eye)},at:${JSON.stringify(at)},fov:1};return 1})()`);await sleep(900);
  const ms=await e(`(()=>{const S=scenes.yard.scene,gl=S.gl,px=new Uint8Array(4);for(let i=0;i<3;i++)S.draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t=performance.now();for(let i=0;i<40;i++){S.draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return (performance.now()-t)/40})()`);
  (out[H+' '+n]=out[H+' '+n]||[]).push(+ms.toFixed(2))}}
log('PERF',TAG,JSON.stringify(out));
