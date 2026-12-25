# racing: the captioned contact sheet docs/polish/shots/racing/sheet.jpg from the graphs and frames in that folder
import os
from PIL import Image,ImageDraw,ImageFont
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../shots/racing')
def font(n):
  for f in ['/System/Library/Fonts/Supplemental/Arial.ttf','/System/Library/Fonts/Helvetica.ttc']:
    if os.path.exists(f):return ImageFont.truetype(f,n)
  return ImageFont.load_default()
F,FB=font(22),font(30)
W=1600
rows=[]
def add(files,caption,h=None):
  ims=[Image.open(os.path.join(S,f)).convert('RGB') for f in files if os.path.exists(os.path.join(S,f))]
  if not ims:return
  w=W//len(ims);ims=[im.resize((w,int(im.height*w/im.width))) for im in ims];hh=max(i.height for i in ims)
  row=Image.new('RGB',(W,hh+44),'white');[row.paste(im,(j*w,0)) for j,im in enumerate(ims)]
  ImageDraw.Draw(row).text((12,hh+8),caption,fill='black',font=F);rows.append(row)
add(['graph-pisces.png'],'The Long Way Home (Mon 2 AM). Left, before: Marina hangs round Eli whoever drives (solid good driver, dashed weak); both win. Right, now: the good driver wins by ~1.3 s, the weak one loses.')
add(['graph-leo.png'],'Leo (Sat 11:50 PM). Before: the pack sat round Eli and Leonardo eased off in the last 1300 m. Now: a weak driver is passed and loses; the island and Alexander\'s side street no longer favour anyone.')
add(['graph-rivalry.png'],'The Rivalry (Sun 4:30 PM). Five rivals at their own limits: the good driver works through the pack (5th to 1st by 1720 m) and wins by ~1.7 s; the weak one loses by ~3.6 s.')
add(['graph-keep-up.png','graph-taurus.png'],'Friday stays the easiest (Keep Up, left: even the weak driver can still win). Taurus (Sat 4 PM, right): Grant no longer rubber-bands; a weak drive loses.')
add(['rivalry-d1090.jpg','rivalry-d1290.jpg'],'The Rivalry in the browser, the reference driver at the wheel: 5th in a pack fight at 1090 m; at 1290 m Hollis\'s Countach leans on the door as Eli goes by for 3rd.')
add(['rivalry-d1500.jpg','leo-d0430.jpg'],'Left: Tripp passed for the lead at 1500 m. Right: Leo, 7th of 8 at 430 m, the pack spread across the road ahead of Eli.')
add(['leo-d0640.jpg','leo-d0760.jpg'],'Leo: Coralie and Scarlett passed through the Meridian Street bend (left); 3rd at 760 m, chasing Leo, who is a second up (right).')
add(['contact-same-rules.png'],'Contact: the same numbers whether the player runs into a rival or a rival runs into a rival (racekit touchPlayer vs touchPair, the same rules for traffic).')
H=sum(r.height for r in rows)+70
out=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(out);d.text((12,16),'racing, 24 Dec: rivals at the player\'s own limits, no yielding, the same contact rules',fill='black',font=FB)
y=70
for r in rows:out.paste(r,(0,y));y+=r.height
out.save(os.path.join(S,'sheet.jpg'),quality=82);print(out.size)
