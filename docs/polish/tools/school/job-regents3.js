await e(`window.CW=(()=>{const o=at(0),h=heading(0),E=[Math.sin(h),Math.cos(h)],N=[-Math.cos(h),Math.sin(h)];return (X,Y,Z=0)=>[o[0]+(X-74.5)*E[0]+(Y+5.8)*N[0],o[1]+(X-74.5)*E[1]+(Y+5.8)*N[1],o[2]+Z]})();0`);
// prepended: install a free camera on a race page. window.CW(X,Y,Z) maps campus -> world (set per page before this runs)
await e(`(()=>{if(window.__inst)return 1;window.__inst=1;for(const el of document.body.querySelectorAll('*'))if(el!==scene&&!el.contains(scene))el.style.visibility='hidden';
 const c0=camera;camera=function(a,l,f,b,n){const k=window.__cam;return k?c0(CW(...k[0]),CW(...k[1]),k[2],0,.3):c0(a,l,f,b,n)};
 const d0=drawEnvironment;drawEnvironment=function(s,...a){return d0(window.__s!=null?window.__s:s,...a)};
 if(typeof openingCamera==='function'){const oc=openingCamera;openingCamera=function(){const k=window.__cam;return k?{eye:CW(...k[0]),at:CW(...k[1]),f:k[2]}:oc.apply(this,arguments)}}return 1})()`);
const view=async(name,eye,look,fov=55,ms=2500)=>{await e(`window.__cam=${JSON.stringify([eye,look,fov])};0`);await sleep(ms);await snap(name)};
const atS=async s=>e(`window.__s=${s};0`);
await view('regents3-quad-to-tower',[-18,-2,1.7],[20,0,16],60);
await view('regents3-quad-to-northhall',[16,3,1.7],[-30,0,12],60);
await view('regents3-carpark-to-tower',[-4,-53,1.7],[12,0,20],60);
await view('regents3-forecourt-north',[50,-6,2],[45,60,15],60);
await view('regents3-lane-south',[0,-75,3],[0,-200,8],60);
