const PFX=globalThis.PFX||"";
for(const v of [
 ['room-207-desk-close','room',[3.3,2.6,1.45],[2.45,3.75,.8]],
])await free(PFX+v[0],...v.slice(1));
log(await info());
