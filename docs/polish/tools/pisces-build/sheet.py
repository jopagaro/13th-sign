# pisces-build: the route sheet. python3 sheet.py <shots dir> <look.mjs output> <out.jpg> [names...]: a frame a leg and junction, captioned leg and clock
import sys,json,re,os
from PIL import Image,ImageDraw,ImageFont
d,log,out=sys.argv[1:4];want=sys.argv[4:]
NAME={'pre':'the observatory','old':'1  the old state road','bridge':'2  Ascension Bridge, south, fog','town':'3  downtown to Altair','kess':'4  Kessler St, Siberia, the docks',
 'harb':'5  the harbour front (new)','tunnel':'6  the headland bore','coast':'6  Presidio Beach, the shore road','emb':'7  the Embarcadero, Pier St','back':'8-9  north at dawn, home'}
rows=[]
for line in open(log):
 m=re.match(r'shot (\S+) (\{.*\})',line)
 if m and (not want or m.group(1) in want):rows.append((m.group(1),json.loads(m.group(2))))
W,H=640,360;cols=3;n=len(rows);sheet=Image.new('RGB',(cols*W,((n+cols-1)//cols)*(H+34)),(20,20,24))
try:F=ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia.ttf',19)
except Exception:F=ImageFont.load_default()
for k,(nm,v) in enumerate(rows):
 im=Image.open(os.path.join(d,nm+'.jpg')).resize((W,H));x=(k%cols)*W;y=(k//cols)*(H+34);sheet.paste(im,(x,y))
 t=v.get('clock',0);hh=int(t//60);mm=int(t%60);s=int(nm[1:]) if nm[1:].isdigit() else 0
 cap=f"{hh}:{mm:02d} AM   {NAME.get(v.get('leg'),v.get('leg'))}   ({s/1000:.1f} km)"
 ImageDraw.Draw(sheet).text((x+8,y+H+6),cap,fill=(235,225,200),font=F)
sheet.save(out,quality=84);print(out,n)
