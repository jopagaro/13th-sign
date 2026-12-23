await sleep(2000);await snap('ridge-00-default');
await e(`window.CW=(X,Y,Z=0)=>[-5.8-Y,X-62,Z+at(0)[2]];0`);
// prepended: install a free camera on a race page. window.CW(X,Y,Z) maps campus -> world (set per page before this runs)
await e(`(()=>{if(window.__inst)return 1;window.__inst=1;for(const el of document.body.querySelectorAll('*'))if(el!==scene&&!el.contains(scene))el.style.visibility='hidden';
 const c0=camera;camera=function(a,l,f,b,n){const k=window.__cam;return k?c0(CW(...k[0]),CW(...k[1]),k[2],0,.3):c0(a,l,f,b,n)};
 const d0=drawEnvironment;drawEnvironment=function(s,...a){return d0(window.__s!=null?window.__s:s,...a)};
 if(typeof openingCamera==='function'){const oc=openingCamera;openingCamera=function(){const k=window.__cam;return k?{eye:CW(...k[0]),at:CW(...k[1]),f:k[2]}:oc.apply(this,arguments)}}return 1})()`);
const view=async(name,eye,look,fov=55,ms=2500)=>{await e(`window.__cam=${JSON.stringify([eye,look,fov])};0`);await sleep(ms);await snap(name)};
const atS=async s=>e(`window.__s=${s};0`);
await view('ridge-d-front-from-east',[110,-6,8],[25,-6,14],55);
await view('ridge-b-aerial-se',[90,-90,50],[25,-6,5],55);
await view('ridge-e-forecourt',[60,-30,3],[30,-6,14],60);
