const PFX=globalThis.PFX||"";
for(const v of [
 ['room-207','room',[4.1,.8,1.6],[4.1,5,1.2]],
 ['room-207-desk','room',[4.3,1.5,1.55],[2.4,3.3,.82]],
 ['room-207-wide','room',[5.9,.4,1.7],[2.6,4.6,.9]],
])await free(PFX+v[0],...v.slice(1));
log(await info());
