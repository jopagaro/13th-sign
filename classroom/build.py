"""Packs the classroom demo into one HTML file that opens straight from disk."""
import base64,json
from pathlib import Path
r=Path(__file__).parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png')}
# the sound library, and the mission, dialogue and phone layer with Friday's data
libs=''.join('<script>'+(r.parent/f).read_text().replace('</script','<\\/script')+'</script>\n' for f in ('audio/sound13.js','systems/sign13.js','systems/friday.js','systems/dialogue-friday.js'))
out=(r/'classroom.html').read_text().replace('/*libs*/',libs).replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*code*/',(r/'classroom.js').read_text())
(r/'The-13th-Sign-English.html').write_text(out);print('wrote',len(out)//1024,'kB')
