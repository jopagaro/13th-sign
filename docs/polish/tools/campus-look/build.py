"""campus-look's test build: runs opening/build.py as it is, with opening/campus/patch.py added after grounds in PATCHES (until it is wired in),
and writes opening/.campus-Opening.html (never the real page). CAMPUS_OFF=1 builds without it (a 'before' from the same sources)."""
import os,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4];B=ROOT/'opening'/'build.py'
src=B.read_text()
if "'campus'/'patch.py'" not in src and not os.environ.get('CAMPUS_OFF'):
    a="r/'grounds'/'patch.py',";assert src.count(a)==1;src=src.replace(a,a+"r/'campus'/'patch.py',")
os.environ.setdefault('OPENING_OUT',str(ROOT/'opening'/'.campus-Opening.html'))
sys.argv=[str(B)]+sys.argv[1:]
exec(compile(src,str(B),'exec'),{'__file__':str(B),'__name__':'__main__'})
