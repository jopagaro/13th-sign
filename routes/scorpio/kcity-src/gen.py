# Writes ../kcity.js: Keep Up's downtown (../../keep-up), closed inside KCITY, with this road's glue (glue.js) at the end.
from pathlib import Path
H=Path(__file__).resolve().parent;R=H.parent.parent   # routes/; run from anywhere: python3 -B kcity-src/gen.py, then pack
ku=(R/'leo/ku.js').read_text().split('\n')
wd=(R/'keep-up/world.js').read_text().split('\n')
city=(R/'keep-up/city.js').read_text()
glue=(H/'glue.js').read_text()
route='\n'.join(l for l in ku[2:] if not l.startswith('let KU=1'))   # from "// ---------- KEEP UP: the road itself"
kit='\n'.join(wd[1:71])     # seed .. colours (lines 2-71)
old=" function put(){if(n)raw.push({...opt,...pack(buf,n)});if(m)raw.push({...opt,blend:1,...pack(addb,m)});n=m=0}"
new=" function put(){if(n){const a=KEEP(buf,n);if(a.length)raw.push({...opt,...pack(a,a.length)})}if(m){const a=KEEP(addb,m);if(a.length)raw.push({...opt,blend:1,...pack(a,a.length)})}n=m=0}   // Scorpio: only what is kept (KEEP, below)"
assert old in kit;kit=kit.replace(old,new)
old2="return {chunks:out,quads,lamps:lamps.length,glows,lightAt}}"
assert old2 in kit;kit=kit.replace(old2,"return {chunks:out,quads,lamps:lamps.length,lampList:lamps,glows,lightAt}}")
mat='\n'.join(wd[71:286])+'\n'+'\n'.join(wd[286:294])   # materials, halos, buildHalos (lines 72-286)
assert mat.lstrip().startswith('//') and 'function buildHalos' in mat and mat.rstrip().endswith('}`);'), mat[-300:]
people='const FOLK=[],PARKED=[];'
head='''// ---------- SCORPIO: the square in front of City Hall, Keep Up's own ----------
// The race finishes on Union Street beside the square in front of City Hall, the square Leo's race starts from an hour later (the column with
// the star, City Hall and its clock tower, the fountain, the plane trees and their strings of bulbs, the houses round it). It is Keep Up's square,
// built by Keep Up's own code, copied here and closed inside KCITY so that none of its names meet Gemini's or this road's:
//   ../keep-up/route.js: the road (as ../leo/ku.js has it: kAt, kHeading, kHeight; at, heading, height are these here),
//   ../keep-up/world.js: the geometry kit K (changed: its chunks keep only what is kept, KEEP below; done() also hands back its lamps),
//                        the materials, the halos and the sky's program (not its mirrors or drawing: world.js draws, through KCITY.draw and KCITY.sky),
//   ../keep-up/city.js:  the whole of downtown, unchanged.
// Then this road's own glue at the end. Change Keep Up's square and change this copy (and Leo's, which builds the same square).
const KCITY=(()=>{
'''
out=head+route+'\nconst at=kAt,heading=kHeading,height=kHeight;\n'+'// ---------- ../keep-up/world.js (part) ----------\n'+kit+'\n'+people+'\n// ---------- ../keep-up/city.js ----------\n'+city+'\n// ---------- ../keep-up/world.js: materials and halos ----------\n'+mat+'\n'+glue+'})();\n'
(R/'scorpio/kcity.js').write_text(out);print(len(out))
