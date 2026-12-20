"""Build an isolated school lighting test, with L toggling character light."""
from pathlib import Path
here=Path(__file__).resolve().parent
page=(here.parents[2]/'classroom/The-13th-Sign-English.html').read_text()
def patch(a,b):
    global page
    assert page.count(a)==1,a
    page=page.replace(a,b)
patch("const charPr=program(", """let painted=true;
addEventListener('keydown', e=>{if(e.code==='KeyL'&&!e.repeat) painted=!painted});
const charPr=program(""")
patch("uniform vec3 eye,sweater","uniform bool painted;uniform vec3 eye,sweater")
patch("common(charPr);","common(charPr);gl.uniform1i(charPr.u.painted,painted?1:0);")
patch("base*rim*.45*sunC*su;col+=shaft", "base*rim*.45*sunC*su;"+(here/'character.glsl').read_text()+"col+=shaft")
(here/'preview.html').write_text(page)
