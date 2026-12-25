"""Packs the Beaumont Street demo into one HTML file that opens straight from disk."""
import base64,json
from pathlib import Path
r=Path(__file__).parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
car=json.loads((r/'media'/'car.json').read_text());car['bin']=b('car.bin')
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png'),'car':car}
out=(r/'street.html').read_text().replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*code*/',(r/'street.js').read_text()).replace('/*#npcstep.js*/',(r.parent/'people'/'npcstep.js').read_text()).replace('/*#steer.js*/',(r.parent/'people'/'steer.js').read_text())   # motion-player: Eli's steering   # motion-npc-clubs: the shared NPC step
out=out.replace('<head>','<head><script>'+(r.parent/'systems'/'pause13.js').read_text().replace('</script','<\\/script')+'</script>',1)   # pause: ../systems/pause13.js (the pause menu) first
(r/'The-13th-Sign-Beaumont-Street.html').write_text(out);print('wrote',len(out)//1024,'kB')
