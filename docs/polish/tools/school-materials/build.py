"""school-materials' own test build: runs opening/build.py as it is, with opening/materials/patch.py added LAST in PATCHES (after any grounds patch),
and writes opening/The-13th-Sign-Opening.materials.html (never the real page). MAT_OFF=1 builds without it (a same-time before)."""
import os,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4];B=ROOT/'opening'/'build.py'
src=B.read_text()
if "'materials'/'patch.py'" not in src and not os.environ.get('MAT_OFF'):
    a=") if p.exists()]";assert src.count(a)==1;src=src.replace(a,",r/'materials'/'patch.py'"+a)
os.environ.setdefault('OPENING_OUT',str(ROOT/'opening'/'The-13th-Sign-Opening.materials.html'))
sys.argv=[str(B)]+sys.argv[1:]
exec(compile(src,str(B),'exec'),{'__file__':str(B),'__name__':'__main__'})
