new Promise(r=>{let n=0,t0=0;const f=t=>{if(!t0)t0=t;if(++n<90)requestAnimationFrame(f);else r(((t-t0)/89).toFixed(1)+' ms/frame')};requestAnimationFrame(f)})
