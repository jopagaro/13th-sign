"""Eli on the men's body, with his own walk (B), for the night pages that are not part of the opening: Altair (../../altair-one) and Siberia (../../siberia).
The same files as the opening's (eli/, motion/, crowd/), so a new export copied here changes every page that is built again. Used by those pages' build.py:
  night.crowd(folder,own)  puts the crowd engine (crowd.js, crowd.glsl.js) that knows Eli into a folder of scene sources (then patch_hair.py may run on it, as before)
  night.data(gz)           DATA for the page: eli {info,bin,morph,atlas} and motion {info,bin,body}; bin, morph and motion's bin are base64, gzipped first if gz
  night.people(p)          a set of women or men of ../../castkit, for the pages that do not gzip
  night.libs()             motion.js and actor.js, the scripts that move him
  night.vertex(text,start,end)   the character program's vertex shader takes his mouth and eyelid shapes (W_VDECL, W_VPOS); start: where the program begins; its vertex shader ends at the first `,`
  night.CREDITS            the credit text that has to ship in the page"""
import json,gzip,base64,shutil
from pathlib import Path
HERE=Path(__file__).resolve().parent
CREDITS=(HERE/'LICENSES-night.txt').read_text()
def crowd(dst,own):
    """dst gets the opening's crowd.js (it knows Eli's set: his own levels of detail, mouth and eyelid shapes) and the page's own crowd.glsl.js from folder own,
    taught Eli's materials (glsl()), so that everybody else in the page is lit exactly as before"""
    shutil.copyfile(HERE/'crowd/crowd.js',Path(dst)/'crowd.js');(Path(dst)/'crowd.glsl.js').write_text(glsl((Path(own)/'crowd.glsl.js').read_text()))
def glsl(t):
    """the night pages' character materials (crowd.glsl.js before Eli) with what the opening's has for him (kind 3, fem 3) and nothing else changed:
    his skin, his sweater's sheen, his face as the hero's, the crest and the zip; his hair and eyes stay with the hero's own branch of the program"""
    if 'W_VDECL' in t:return t
    E=(HERE/'crowd/crowd.glsl.js').read_text();cut=lambda a,b:E[E.index(a):E.index(b,E.index(a))]
    for a,b in (('N=normalize(n);{float nv=dot(N,V);','if(fem<2.5||k>4)N=normalize(n);if(fem<2.5||k>4){float nv=dot(N,V);'),
                ('if(k==5){base=fskin*skin*mix(1.,f,.8);base*=(base*.35+.72)*(1.-vk.y);','if(k==5){base=fskin*skin*mix(1.,f,.8);if(fem<2.5)base*=(base*.35+.72)*(1.-vk.y);else base*=1.-vk.y;'),
                ('base*=1.+.7*fz*fz;','base*=1.+(fem>2.5&&k==6?1.5:.7)*fz*fz;'),
                ('  else if(k==1){vec3 q=texture(atlas,uv).rgb;',cut('  else if(k==1&&fem>2.5)','  else if(k==1){')+'  else if(k==1){vec3 q=texture(atlas,uv).rgb;'),
                ('  else if(k==3){float x=g*4.-2.,',cut('  else if(k==13)','  else if(k==3&&').replace('else if(k==13)','else if(k==13&&fem>2.5)').replace('else if(k==11)','else if(k==11&&fem>2.5)')+'  else if(k==3&&fem<2.5){float x=g*4.-2.,')):
        assert t.count(a)==1,('crowd.glsl.js',t.count(a),a);t=t.replace(a,b)
    new=cut('if(fem>3.5){','if(fem>1.5){');t=t.replace('if(fem>1.5){',new.replace('if(fem>3.5){','if(fem>3.5&&k!=12){')+'if(fem>1.5){',1)                 # the new cast (kind 4; ../../castkit); the glass in a hand (12) stays the tumbler of the page's own men
    return t+'\n'+E[E.index('// vertex shader: W_VDECL'):]
def data(gz=True):
    z=lambda f:base64.b64encode(gzip.compress((HERE/f).read_bytes(),9,mtime=0) if gz else (HERE/f).read_bytes()).decode();j=lambda f:json.loads((HERE/f).read_text())
    return {'eli':{'info':j('eli/n.json'),'bin':z('eli/n.bin'),'morph':z('eli/n.morph'),'anim':z('eli/n.anim'),'atlas':'data:image/webp;base64,'+base64.b64encode((HERE/'eli/n.webp').read_bytes()).decode()},
            'motion':{'info':j('motion/motion.json'),'bin':z('motion/motion.bin'),'body':j('motion/skeleton.json')}}
def people(p):
    """a set of the new cast (../../castkit) as a page takes it, not gzipped: p is its path without the ending"""
    p=Path(p);z=lambda e:base64.b64encode(p.with_suffix(e).read_bytes()).decode();return {'info':json.loads(p.with_suffix('.json').read_text()),**{k:z('.'+k) for k in ('bin','anim','morph')},'atlas':'data:image/webp;base64,'+z('.webp')}
def libs():return [(HERE/'motion/motion.js').read_text(),(HERE/'actor.js').read_text()]
def vertex(t,start='const charPr=program(',end='`,`'):
    a=t.index(start);b=t.index(end,a+len(start));p=t[a:b]
    for x,y in (('uniform mat4 vp,model;','${W_VDECL}uniform mat4 vp,model;'),('void main(){vec4 r0','void main(){${W_VPOS}vec4 r0'),('vec4 P=vec4(a,1.)','vec4 P=vec4(ap,1.)')):
        assert p.count(x)==1,('character program',p.count(x),x);p=p.replace(x,y)
    return t[:a]+p+t[b:]
# the crowd's people are made once: the women, the men and Eli. old: the line that makes them in the crowd engine; new(make): what a page puts in its place
MAKE="const CROWD={};if(DATA.women)CROWD.f=crowdSet('f',DATA.women);if(DATA.men)CROWD.m=crowdSet('m',DATA.men);if(DATA.eli)CROWD.e=crowdSet('e',DATA.eli);if(DATA.school)CROWD.s=crowdSet('s',DATA.school);if(DATA.teachers)CROWD.t=crowdSet('t',DATA.teachers);"
SETS="if(DATA.women)C.f=crowdSet('f',DATA.women);if(DATA.men)C.m=crowdSet('m',DATA.men);if(DATA.eli)C.e=crowdSet('e',DATA.eli);"
