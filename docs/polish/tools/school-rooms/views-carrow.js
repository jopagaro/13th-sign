const NEED=["hall"];
const PFX=globalThis.PFX||"";
for(const v of [
 ['carrow-decanter','hall',[-.6,24.0,1.45],[-1.5,24.5,.95],.7],
 ['carrow-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['carrow-common','hall',[.6,22,1.6],[6,27,1.0]],
])await free(PFX+v[0],...v.slice(1));
