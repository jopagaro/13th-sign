from pathlib import Path
import json,base64
root=Path('media')
def dat(f):return base64.b64encode((root/f).read_bytes()).decode()
imgs={k.split('.')[0]:'data:image/'+('jpeg' if k.endswith('jpg') else 'png')+';base64,'+dat(k) for k in 'actors.png hero.png hall.png sms.png sleep.png road.jpg bark.jpg leather.jpg forest.jpg bay.jpg academy.jpg dial.png'.split()}
data={'parts':json.loads((root/'parts.json').read_text()),'bin':dat('3d.dat'),'images':imgs,'audio':[dat('intro.mp3'),dat('music.mp3')]}
js='\n'.join(Path(f+'.js').read_text() for f in ['engine','landmarks','world','race','sound','ui','main'])
s=Path('game.html').read_text().replace('/*game*/',js).replace('/*media*/',json.dumps(data,separators=(',',':')))
Path('The-13th-Sign-Ridge-Gate.html').write_text(s)
