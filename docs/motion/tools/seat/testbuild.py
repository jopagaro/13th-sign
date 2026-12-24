"""motion-seat: build a test copy of a crowd page with people/seat.js packed after acting.js, into docs/motion/shots/build/seat-<page>.html
   python3 -B testbuild.py beaumont|elysium|observatory|siberia|altair|altair-street   (the page's own build.py, run unchanged but for these two things)"""
import sys,re,runpy
from pathlib import Path
R=Path(__file__).resolve().parents[4];page=sys.argv[1];b=R/page/'build.py';src=b.read_text()
src2=re.sub(r"(\(([\w.]+)(?:/'people'|\.parent/'people')/'acting\.js'\)\.read_text\(\))",lambda m:m.group(1)+"+'\\n'+(R0/'people'/'seat.js').read_text()",src)
assert src2!=src,'no acting.js include found'
out=R/'docs/motion/shots/build'/f'seat-{page}.html'
src2=re.sub(r"\(r/'(The-13th-Sign-[\w-]+\.html)'\)\.write_text",f"Path({str(out)!r}).write_text",src2)
assert str(out) in src2,'no output line found'
g={'__file__':str(b),'__name__':'__main__','R0':R};exec(compile('from pathlib import Path\n'+src2,str(b),'exec'),g)
print('test copy',out)
