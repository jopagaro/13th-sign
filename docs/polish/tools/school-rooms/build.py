"""school-rooms test build: opening/build.py as it is, with opening/furnish/patch.py added last to PATCHES (if build.py does not list it yet), written to
opening/The-13th-Sign-Opening.rooms.html (never the real page). Run from the repository root: python3 -B docs/polish/tools/school-rooms/build.py"""
import os,sys
from pathlib import Path
root=Path(__file__).resolve().parents[4];b=root/'opening'/'build.py';t=b.read_text()
if "'furnish'" not in t:
    a="r/'room207'/'patch.py')";assert t.count(a)==1,'PATCHES changed';t=t.replace(a,"r/'room207'/'patch.py',r/'furnish'/'patch.py')")
os.environ['OPENING_OUT']=str(root/'opening'/'The-13th-Sign-Opening.rooms.html');sys.argv=[str(b)]
exec(compile(t,str(b),'exec'),{'__file__':str(b),'__name__':'__main__'})
