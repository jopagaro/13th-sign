const PFX=globalThis.PFX||"";
log(await e(`JSON.stringify({wing:!!scenes.wing,yard:!!scenes.yard,ch:!!(scenes.wing&&scenes.wing.scene.CHAPEL),d:doorways.map(d=>d.name)})`));
for(const v of [
 ['nave-from-screen','wing',[15.4,29.6,1.7],[15.4,41,4.5],1.1],
 ['antechapel-to-door','wing',[16.5,27.5,1.7],[11,23.8,1.6],1.1],
 ['up-to-rose','wing',[15.4,34,2.0],[15.4,20.3,10],1.1],
 ['gallery','wing',[14,22.6,6.6],[15.4,38,3],1.1],
 ['yard-door','yard',[11,17.5,1.7],[11,23.6,2.0],1.0],
])await free(PFX+v[0],...v.slice(1));
log(await info());
