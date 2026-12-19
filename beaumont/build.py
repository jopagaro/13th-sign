"""Packs the Beaumont Residence demo into one HTML file that opens straight from disk."""
import base64,json
from pathlib import Path
r=Path(__file__).parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png')}
out=(r/'beaumont.html').read_text().replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*code*/',(r/'beaumont.js').read_text())
(r/'The-13th-Sign-Beaumont.html').write_text(out);print('wrote',len(out)//1024,'kB')
