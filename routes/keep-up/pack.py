# Packs the route into one HTML file that opens from disk. Shared meshes, pictures and sound come from ../../game/media.
from pathlib import Path
import json,base64,os
root=Path(os.environ.get('GAME_MEDIA','../../game/media'));own=Path('media')
b64=lambda p:base64.b64encode(p.read_bytes()).decode()
imgs={k.split('.')[0]:'data:image/'+('jpeg' if k.endswith('jpg') else 'png')+';base64,'+b64(root/k) for k in 'actors.png hero.png hall.png sms.png sleep.png road.jpg bark.jpg leather.jpg forest.jpg bay.jpg academy.jpg dial.png'.split()}
data={'parts':json.loads((root/'parts.json').read_text()),'bin':b64(root/'3d.dat'),'images':imgs,'audio':[b64(root/'intro.mp3'),b64(root/'music.mp3')]}
if (own/'cars.bin').exists():data['cars']={'index':json.loads((own/'cars.json').read_text()),'bin':b64(own/'cars.bin')}
js='\n'.join(Path(f+'.js').read_text() for f in ['engine','route','academy','tunnels','bridge','city','world','pass','build','race','sound','ui','main'] if Path(f+'.js').exists())
s=Path('game.html').read_text().replace('/*game*/',js).replace('/*media*/',json.dumps(data,separators=(',',':')))
Path('The-13th-Sign-Keep-Up.html').write_text(s)
