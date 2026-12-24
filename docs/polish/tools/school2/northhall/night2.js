for(const v of [
 ['night-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['night-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['night-lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['night-lostprop','hall',[-1.1,27.2,1.5],[1.8,30.6,1.0]],
 ['night-lobby-bike','hall',[-5.3,-7.5,-1.6],[-8.15,-4.2,-2.6]],
])await free((globalThis.PFX||'')+v[0],...v.slice(1));
log(await info());
