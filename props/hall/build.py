"""Packs the dorm demo into one HTML file that opens straight from disk (the hall furnished from ../pack)."""
import base64,json
from pathlib import Path
r=Path(__file__).parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png')}
# the prop pack: index, mesh file and atlases, then props13.js after the engine code (its one function is hoisted)
pk=r.parent/'pack';ix=json.loads((pk/'props13.json').read_text());e=lambda f:base64.b64encode((pk/f).read_bytes()).decode();jpg=lambda f:'data:image/jpeg;base64,'+e(f)
data['props']={'index':ix,'bin':e('props13.bin'),'atlas':[jpg('props13_%d.jpg'%l) for l in range(ix['layers'])],'aux':[jpg('props13_%dx.jpg'%l) for l in range(ix['layers'])]}
code=(r/'dorm.js').read_text()+'\n'+(r.parent/'props13.js').read_text()
out=(r/'dorm.html').read_text().replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*code*/',code)
(r/'The-13th-Sign-North-Hall.html').write_text(out);print('wrote',len(out)//1024,'kB')
