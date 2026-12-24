const PFX=globalThis.PFX||"";
for(const v of [
 ['hall-notice','hall',[.2,28.6,1.7],[1.8,29.75,1.7]],
 ['hall-crate','hall',[.1,29.2,1.3],[1.6,30.45,.3]],
 ['hall-stand','hall',[.3,11.2,1.3],[1.65,12.25,.6]],
 ['hall-kettle','hall',[3.4,22.6,1.45],[2.2,21.2,.85]],
 ['hall-hearth','hall',[5.0,23.2,1.3],[6.3,24.5,.2]],
 ['hall-lobby-front','hall',[-6.0,-8.5,-1.6],[-7.8,-12,-2.0]],
])await free(PFX+v[0],...v.slice(1));
log(await info());
