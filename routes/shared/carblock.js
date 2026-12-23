// ---------- carBlock: a parked car or bike as something to walk round, whichever way it stands (fix-clipping, polish round) ----------
// The route pages keep BLOCK as axis boxes in road metres, pushed through their own b(s,x,halfAlongS,halfAcrossX). Typed by hand, a car standing across
// the road got a box turned 90° (walked into its nose, an invisible wall beside its doors). carBlock takes the car's heading instead:
// a: against the road as everywhere in the route pages (0 up the road along s, π/2 to the right, +x); L: half its length; Wd: half its width.
// Along or across the road it is one exact box; turned in between, a row of overlapping squares down its length (free() is a point test with
// Eli's radius added, so the row is as good as an oriented box and needs no change to any page's free()).
function carBlock(b,s,x,a,L=2.3,Wd=.95){
 const c=Math.cos(a),n=Math.sin(a),ac=Math.abs(c),an=Math.abs(n);
 if(ac>.97||an>.97){if(ac>an)b(s,x,L,Wd);else b(s,x,Wd,L);return}
 // a square of half h, turned by a against the car, reaches h(|cos|+|sin|) out from its axis: between that and h is close to the body's half-width
 const h=Wd*(1+1/(ac+an))/2,run=Math.max(0,L-h),k=Math.max(2,Math.ceil(run/(h*.7))+1);
 for(let i=0;i<k;i++){const l=-run+2*run*i/(k-1);b(s+c*l,x+n*l,h,h)}}
// the kit's own sizes for what stands about (half length, half width)
const CARSIZE={car:[2.3,.95],sports:[2.25,.95],slr:[2.35,1.0],gt:[2.35,1.0],c996:[2.2,.9],bike:[1.05,.4]};
