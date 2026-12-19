"""Packs the Altair lounge demo into one HTML file that opens straight from disk."""
import base64,json,re
from pathlib import Path
r=Path(__file__).parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png')}
# the women's model is packed in when it is there (here in media/, or straight from the local character sources); without it everyone is the hero
for w in (r/'media',r.resolve().parents[1]/'character-work'/'women'/'export'):
 if all((w/('f.'+x)).exists() for x in ('json','bin','anim','png')):
  f=lambda x:base64.b64encode((w/('f.'+x)).read_bytes()).decode();data['women']={'info':json.loads((w/'f.json').read_text()),'bin':f('bin'),'anim':f('anim'),'atlas':'data:image/png;base64,'+f('png')};break
# the men, the same way; their two MIT licence texts travel inside the page
lic=''
for w in (r/'media',r.resolve().parents[1]/'character-work'/'men'/'export'):
 if all((w/('m.'+x)).exists() for x in ('json','bin','anim','jpg')):
  f=lambda x:base64.b64encode((w/('m.'+x)).read_bytes()).decode();data['men']={'info':json.loads((w/'m.json').read_text()),'bin':f('bin'),'anim':f('anim'),'atlas':'data:image/jpeg;base64,'+f('jpg')}
  lic='\n<script type="text/plain" id="credits">\n'+(w/'LICENSES-men.txt').read_text()+'</script>\n';break
# the sound layer (music, the crowd, the door) is packed in when it is there; without it the demo is silent
snd=r.parent/'audio'/'sound13.js';sound=snd.read_text() if snd.exists() else ''
assert '</script' not in sound
# the mission, dialogue and phone layer with Friday's data (../systems)
libs=''.join('<script>'+(r.parent/'systems'/f).read_text().replace('</script','<\\/script')+'</script>\n' for f in ('sign13.js','friday.js','dialogue-friday.js','dialogue-friday-two.js'))
out=(r/'altair.html').read_text().replace('/*libs*/',libs).replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*sound*/',sound).replace('/*code*/',re.sub(r'/\*#([\w.]+)\*/',lambda m:(r/m.group(1)).read_text(),(r/'altair.js').read_text()))+lic
(r/'The-13th-Sign-Altair.html').write_text(out);print('wrote',len(out)//1024,'kB','with sound' if sound else 'no sound')
