for(const v of [
 ['night-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['night-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['night-lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
])await free((globalThis.PFX||'')+v[0],...v.slice(1));
log(await info());
