# w3-head: before / now sheet of Ascension Head from each page (docs/polish/shots/head/head-sheet.jpg)
import sys
from PIL import Image,ImageDraw
A,B,OUT=(sys.argv[1:4]+['before','after','head-sheet.jpg'][len(sys.argv)-1:])[:3]   # sheet.py [before-phase now-phase out.jpg]
D='docs/polish/shots/head/';rows=[('Capricorn','ca',['road','high','view']),('Pisces road','pr',['deck','head','high']),('Long Way Home','lwh',['deck','head','high'])]
W,H=480,270;S=Image.new('RGB',(W*3+130,(H*2+8)*3+20),(18,18,22));d=ImageDraw.Draw(S)
for r,(name,k,angs) in enumerate(rows):
  y0=10+r*(H*2+8)
  d.text((8,y0+H-20),name,fill=(230,230,230));d.text((8,y0+20),A,fill=(160,160,160));d.text((8,y0+H+30),'now ('+B+')',fill=(160,160,160))
  for c,a in enumerate(angs):
    for j,ph in enumerate([A,B]):
      try:im=Image.open(f'{D}{k}-{ph}-{a}.jpg').convert('RGB').resize((W,H))
      except Exception:continue
      S.paste(im,(130+c*W,y0+j*H))
S.save(D+OUT,quality=86);print(S.size)
