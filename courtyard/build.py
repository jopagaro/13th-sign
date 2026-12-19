"""Packs the courtyard scene into one HTML file that opens straight from disk."""
import base64,json,re
from pathlib import Path
r=Path(__file__).resolve().parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode();js=lambda f:json.loads((r/'media'/f).read_text())
# /*#name*/ is replaced by that file
inc=lambda s:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc((r/m.group(1)).read_text()),s)
data={'info':js('hero.json'),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png'),'cars':{k:{'info':js(k+'.json'),'bin':b(k+'.bin')} for k in ('porsche','sedan','suv')}}
# getting into the car: ../entercar's script, its car with a door that opens, and the clips, added after the hero's own (left out if that folder is missing)
ec=r.parent/'entercar';ecjs=''
if (ec/'entercar.js').exists():
    C=json.loads((ec/'media'/'entercar.json').read_text());I=data['info'];F=I['bones']*12*4;raw=(r/'media'/'hero.anim').read_bytes();n0=len(raw)//F
    for c in (C['in'],C['out']):I['clips'][c['clip']]=[n0+c['first'],c['frames']];I['dur'][c['clip']]=c['dur']
    data.update(anim=base64.b64encode(raw+(ec/'media'/'entercar.anim').read_bytes()).decode(),ecar=C,car=base64.b64encode((ec/'media'/'porsche.bin').read_bytes()).decode())
    ecjs=(ec/'entercar.js').read_text()
# the shared sound layer, if it is there (the scene runs silent without it)
snd=r.parent/'audio'/'sound13.js'
# the mission, dialogue and phone layer with Friday's data, and the texts that reach Eli out here
js1=lambda s:'<script>'+s.replace('</script','<\\/script')+'</script>\n'
libs=''.join(js1((r.parent/'systems'/f).read_text()) for f in ('sign13.js','friday.js','dialogue-friday.js') if (r.parent/'systems'/f).exists())
wt=r.parent/'writing'/'texts-friday-night.json'
if wt.exists():libs+=js1('window.WRITING='+json.dumps([{'id':t['id'],'messages':t['messages']} for t in json.loads(wt.read_text())['threads'] if t['id']=='charlie-which-one']))
out=(r/'courtyard.html').read_text().replace('/*libs*/',libs).replace('/*sound*/',snd.read_text() if snd.exists() else '').replace('/*entercar*/',ecjs).replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*code*/',inc((r/'courtyard.js').read_text()))
(r/'The-13th-Sign-Courtyard.html').write_text(out);print('wrote',len(out)//1024,'kB')
