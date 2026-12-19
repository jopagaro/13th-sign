"""Packs the Siberia demo into one HTML file that opens straight from disk."""
import base64,json,re
from pathlib import Path
r=Path(__file__).parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
# /*#name*/ in siberia.js (or in a file it pulls in) is replaced by that file
inc=lambda s:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc((r/m.group(1)).read_text()),s)
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png'),'bike':{'index':json.loads((r/'media'/'bike.json').read_text()),'bin':b('bike.bin')}}
# the women (media/f.*: see crowd.js); without them the scene builds with men only
if (r/'media'/'f.bin').exists():data['women']={'info':json.loads((r/'media'/'f.json').read_text()),'bin':b('f.bin'),'anim':b('f.anim'),'atlas':'data:image/png;base64,'+b('f.png')}
# the men (media/m.*), the same way
if (r/'media'/'m.bin').exists():data['men']={'info':json.loads((r/'media'/'m.json').read_text()),'bin':b('m.bin'),'anim':b('m.anim'),'atlas':'data:image/jpeg;base64,'+b('m.jpg')}
# the shared sound layer, if it is there (the scene runs silent without it)
snd=r.parent/'audio'/'sound13.js'
# the mission, dialogue and phone layer with both parts of Friday (../systems)
libs=''.join('<script>'+(r.parent/'systems'/f).read_text().replace('</script','<\\/script')+'</script>\n' for f in ('sign13.js','friday.js','dialogue-friday.js','dialogue-friday-two.js'))
out=(r/'siberia.html').read_text().replace('/*libs*/',libs).replace('/*sound*/',snd.read_text() if snd.exists() else '').replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*code*/',inc((r/'siberia.js').read_text()))
# the men come from two MIT libraries: their licence texts travel inside the page
lic=r/'media'/'LICENSES-men.txt'
if lic.exists():out+='\n<script type="text/plain" id="credits">\n'+lic.read_text()+'</script>\n'
(r/'The-13th-Sign-Siberia.html').write_text(out);print('wrote',len(out)//1024,'kB')
