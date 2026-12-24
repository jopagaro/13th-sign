const NEED=["classroom"];
const PFX=globalThis.PFX||"";
for(const v of [
 ['class-front','classroom',[0,1.2,1.7],[0,9,1.4],1.1],
 ['class-back','classroom',[1,8.5,1.7],[-1,0,1.2],1.1],
 ['class-side','classroom',[-3,2,1.7],[4,6,1.2],1.1],
 ['class-side2','classroom',[3,7,1.7],[-4,3,1.2],1.1],
])await free(PFX+v[0],...v.slice(1));
log(await info());
