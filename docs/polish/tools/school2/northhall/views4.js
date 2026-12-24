const PFX=globalThis.PFX||"";
for(const v of [
 ['hall-crate','hall',[.1,29.2,1.3],[1.6,30.45,.3]],
 ['hall-lostprop','hall',[-1.1,27.2,1.5],[1.8,30.6,1.0]],
])await free(PFX+v[0],...v.slice(1));
log(await info());
