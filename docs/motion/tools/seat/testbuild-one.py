"""motion-seat: a test copy of Altair One (the club and the street) with people/seat.js packed after acting.js in both scenes, into
   docs/motion/shots/build/seat-altair-one.html. altair-one/build.py and adapt.py run unchanged but for the read of acting.js and the output path."""
import sys
from pathlib import Path
R=Path(__file__).resolve().parents[4];b=R/'altair-one'/'build.py';src=b.read_text();seat=(R/'people'/'seat.js').read_text()
a="''.join(adapt.wrap(v[0](read)) for v in src.values())";assert a in src
src=src.replace(a,"''.join(adapt.wrap(v[0](lambda p:read(p)+('\\n'+SEATJS if p=='people/acting.js' else ''))) for v in src.values())")
out=R/'docs/motion/shots/build/seat-altair-one.html';a="(r/'The-13th-Sign-Altair-One.html').write_text(out)";assert a in src
src=src.replace(a,f"Path({str(out)!r}).write_text(out)")
sys.argv=[str(b)];g={'__file__':str(b),'__name__':'__main__','SEATJS':seat};exec(compile(src,str(b),'exec'),g);print('test copy',out)
