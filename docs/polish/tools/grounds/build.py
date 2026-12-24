"""school-grounds' own test build: runs opening/build.py as it is, with opening/grounds/patch.py added after outbuildings in PATCHES
(until fix-school-2 wires it in), and writes opening/The-13th-Sign-Opening.grounds.html (never the real page)."""
import os,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4];B=ROOT/'opening'/'build.py'
src=B.read_text()
if "'grounds'/'patch.py'" not in src:
    a="r/'outbuildings'/'patch.py',";assert src.count(a)==1;src=src.replace(a,a+"r/'grounds'/'patch.py',")
os.environ.setdefault('OPENING_OUT',str(ROOT/'opening'/'The-13th-Sign-Opening.grounds.html'))
sys.argv=[str(B)]+sys.argv[1:]
exec(compile(src,str(B),'exec'),{'__file__':str(B),'__name__':'__main__'})
