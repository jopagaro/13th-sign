from pathlib import Path
import json,base64
here=Path(__file__).resolve().parent;root=here/'media'
def dat(f):return base64.b64encode((root/f).read_bytes()).decode()
imgs={k.split('.')[0]:'data:image/'+('jpeg' if k.endswith('jpg') else 'png')+';base64,'+dat(k) for k in 'actors.png hero.png hall.png road.jpg bark.jpg leather.jpg forest.jpg bay.jpg academy.jpg dial.png'.split()}
# The ride only needs the last key of the stage animation (riding position) and the foot-down boot.
parts=json.loads((root/'parts.json').read_text())
for i,o in enumerate(parts):
 if 'k' in o:
  if i==54:o['down']=o['k'][108]
  o['m']=o.pop('k')[-1]
data={'parts':parts,'bin':dat('3d.dat'),'images':imgs,'audio':[dat('music.mp3')]}
js='\n'.join((here/(f+'.js')).read_text() for f in ['engine','landmarks','world','bike','ride','sound','ui','main'])
s=(here/'game.html').read_text().replace('/*game*/',js).replace('/*media*/',json.dumps(data,separators=(',',':')))
(here/'The-13th-Sign-Bike-Test.html').write_text(s)
print('The-13th-Sign-Bike-Test.html',round(len(s)/1e6,1),'MB')
