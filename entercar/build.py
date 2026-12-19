"""Packs the demo into one HTML file that opens straight from disk. python3 build.py"""
import base64,json,subprocess,sys
from pathlib import Path
r=Path(__file__).resolve().parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
subprocess.run([sys.executable,str(r/'src'/'append_clips.py'),str(r/'media')],check=True,stdout=subprocess.DEVNULL)
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png'),'car':b('porsche.bin'),'ecar':json.loads((r/'media'/'entercar.json').read_text())}
out=(r/'demo.html').read_text().replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*entercar*/',(r/'entercar.js').read_text()).replace('/*code*/',(r/'demo.js').read_text())
(r/'The-13th-Sign-Enter-Car.html').write_text(out);print('wrote',len(out)//1024,'kB')
