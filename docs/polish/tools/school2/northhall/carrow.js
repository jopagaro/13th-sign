for(const v of [
 ['carrow-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['carrow-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['carrow-common-tv','hall',[4.3,24.2,1.55],[4.3,29,1.6]],
 ['carrow-lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['carrow-nearend','hall',[.8,4.5,1.5],[-1.2,0,.4]],
])await free((globalThis.PFX||'')+v[0],...v.slice(1));
log(await info());
