# friday-siberia: old-vs-new strip from road.mjs shots (old-*.jpg, new-*.jpg in <shots dir>)
#   python3 strip.py <shots dir> <out.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1], sys.argv[2]
F=lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', n)
rows=[("The start: the Long Pier's shed (on a downtown street before; on the water now)",'start',-240,-240),
      ('The Chinatown gate (Lantern Row)','gate2',915,1345),
      ("The Chinese quarter: Lantern Row's lanterns",'china',1100,1530),
      ('The container docks near the end','docks2',2720,4230),
      ("Siberia's door, Kessler Street",'door',2915,4465)]
W,H=960,540; TOP=110; LAB=46
out=Image.new('RGB',(W*2+12,TOP+len(rows)*(H+LAB)),(20,20,22)); d=ImageDraw.Draw(out)
d.text((16,12),'The drive to Siberia, Friday 12:40 AM: the same moments, before and now (chase camera, as driven)',font=F(30),fill='white')
d.text((16,58),'BEFORE (commit 98e8f65): 3.2 km to the door',font=F(28),fill=(255,140,70)); d.text((W+28,58),'NOW (this round): 4.7 km to the door',font=F(28),fill=(120,160,255))
for i,(t,n,so,sn) in enumerate(rows):
    y=TOP+i*(H+LAB); d.text((16,y+8),t,font=F(26),fill='white')
    for j,(pre,s) in enumerate([('old',so),('new',sn)]):
        out.paste(Image.open(f'{S}/{pre}-{n}.jpg').resize((W,H),Image.LANCZOS),(j*(W+12),y+LAB))
        km=max(0,(s+250)/1000); tag=f'{km:.1f} km in' if km>0 else 'start'
        x0=j*(W+12)+W-190; d.rectangle([x0,y+LAB+10,x0+176,y+LAB+50],fill=(0,0,0)); d.text((x0+12,y+LAB+14),tag,font=F(26),fill='white')
out.save(OUT,quality=86); print(out.size)
