{let i=0;for(;i<300&&!(await e("typeof M!=='undefined'&&typeof r!=='undefined'").catch(()=>0));i++)await sleep(300);log('waited',i*0.3,'s for M');await sleep(3000)}
await sleep(2000);await snap('rivalry-00-default');
await e(`window.CW=(()=>{const A0=typeof at0==="function"?at0:at,H0=typeof heading0==="function"?heading0:heading,o=A0(0),h=H0(0),E=[Math.sin(h),Math.cos(h)],N=[-Math.cos(h),Math.sin(h)];return (X,Y,Z=0)=>[o[0]+(X-74.5)*E[0]+(Y+5.8)*N[0],o[1]+(X-74.5)*E[1]+(Y+5.8)*N[1],o[2]+Z]})();0`);
// prepended: install a free camera on a race page. window.CW(X,Y,Z) maps campus -> world (set per page before this runs)
await e(`(()=>{if(window.__inst)return 1;window.__inst=1;for(const el of document.body.querySelectorAll('*'))if(el!==scene&&!el.contains(scene))el.style.visibility='hidden';
 const c0=camera;camera=function(a,l,f,b,n){const k=window.__cam;return k?c0(CW(...k[0]),CW(...k[1]),k[2],0,.3):c0(a,l,f,b,n)};
 const d0=drawEnvironment;drawEnvironment=function(s,...a){return d0(window.__s!=null?window.__s:s,...a)};
 if(typeof openingCamera==='function'){const oc=openingCamera;openingCamera=function(){const k=window.__cam;return k?{eye:CW(...k[0]),at:CW(...k[1]),f:k[2]}:oc.apply(this,arguments)}}return 1})()`);
const view=async(name,eye,look,fov=55,ms=2500)=>{await e(`window.__cam=${JSON.stringify([eye,look,fov])};0`);await sleep(ms);await snap(name)};
const atS=async s=>e(`window.__s=${s};0`);
await atS("M.gate+20");
await view('rivalry-f-front-gates-in',[440,-5.8,3],[30,-6,14],40);
await view('rivalry-g-avenue-mid',[230,-12,4],[35,-6,14],50);
await view('rivalry-h-avenue-aerial',[300,-120,90],[200,-6,0],55);
await view('rivalry-d-front-from-east',[110,-6,8],[25,-6,14],55);
await view('rivalry-b-aerial-se',[70,-130,60],[0,-15,5],55);
