{let i=0;for(;i<300&&!(await e("typeof M!=='undefined'&&typeof r!=='undefined'").catch(()=>0));i++)await sleep(300);log('waited',i*0.3,'s for M');await sleep(3000)}
await sleep(2000);await snap('goinghome-00-default');
await e(`window.CW=campusAt;0`);
// prepended: install a free camera on a race page. window.CW(X,Y,Z) maps campus -> world (set per page before this runs)
await e(`(()=>{if(window.__inst)return 1;window.__inst=1;for(const el of document.body.querySelectorAll('*'))if(el!==scene&&!el.contains(scene))el.style.visibility='hidden';
 const c0=camera;camera=function(a,l,f,b,n){const k=window.__cam;return k?c0(CW(...k[0]),CW(...k[1]),k[2],0,.3):c0(a,l,f,b,n)};
 const d0=drawEnvironment;drawEnvironment=function(s,...a){return d0(window.__s!=null?window.__s:s,...a)};
 if(typeof openingCamera==='function'){const oc=openingCamera;openingCamera=function(){const k=window.__cam;return k?{eye:CW(...k[0]),at:CW(...k[1]),f:k[2]}:oc.apply(this,arguments)}}return 1})()`);
const view=async(name,eye,look,fov=55,ms=2500)=>{await e(`window.__cam=${JSON.stringify([eye,look,fov])};0`);await sleep(ms);await snap(name)};
const atS=async s=>e(`window.__s=${s};0`);
await atS("M.lodge-30");
await view('goinghome-a-carpark-to-lodgegate',[0,-30,1.7],[0,-80,8],60);
await view('goinghome-b-aerial-se',[70,-130,60],[0,-15,5],55);
await view('goinghome-c-aerial-nw',[-90,85,55],[0,-5,5],55);
await view('goinghome-d-front-from-east',[110,-6,8],[25,-6,14],55);
await view('goinghome-e-top-down',[0,-3,300],[0,-2,0],65);
await view('goinghome-j-lane-to-gate',[0,-140,4],[0,-20,16],50);
