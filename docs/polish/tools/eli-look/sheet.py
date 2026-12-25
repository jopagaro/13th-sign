"""eli-look: docs/polish/shots/eli-look/sheet.jpg, before | after for each picture both folders have.   python3 -B docs/polish/tools/eli-look/sheet.py"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
D=Path(__file__).resolve().parents[2]/'shots/eli-look';B,A=D/'before',D/'after'
try:F=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',18);f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',15)
except Exception:F=f=ImageFont.load_default()
NOTE={'assets':'every Eli as stored (front, left wrist x2, right wrist): the watch was on n, Elysium/observatory e and the road eli, elirider, t_eli, w_elinight',
 'siberia':'Siberia, Friday 1 AM (Eli_Night): watch gone','elysium':'Elysium, Sunday 8 PM: Eli_Night + watch -> Eli_Day, what he wore to Capricorn',
 'observatory':'Observatory, Sunday 11 PM: as Elysium','opening-sun-wake':'Opening, Sunday 9:40 (Room 207): Night look -> Day, as all Sunday on the roads',
 'opening-sat-dusk':'Opening, Saturday 5:20 PM: Night look -> Day (he changed at the Solarium)','opening-sat-morning':'Opening, Saturday 9:30 AM: Night look (slept in), no watch'}
W=760;rows=[]
for b in sorted(B.glob('*.*')):
    a=A/b.name
    if not a.exists():continue
    ib,ia=Image.open(b).convert('RGB'),Image.open(a).convert('RGB');k=W/max(ib.width,ia.width);ib=ib.resize((int(ib.width*k),int(ib.height*k)));ia=ia.resize((int(ia.width*k),int(ia.height*k)))
    if b.stem=='assets':ib=ib.crop((0,0,W,min(ib.height,1400)));ia=ia.crop((0,0,W,min(ia.height,1400)))
    h=max(ib.height,ia.height)+30;r=Image.new('RGB',(2*W+10,h),(250,249,245));d=ImageDraw.Draw(r);key=b.stem.rsplit('-',1)[0] if b.stem.rsplit('-',1)[-1] in('front','wristA','wristB','screen') else b.stem
    d.text((6,6),b.stem+'   '+NOTE.get(key,''),font=f,fill=(30,30,30));r.paste(ib,(0,30));r.paste(ia,(W+10,30));rows.append(r)
H=sum(r.height for r in rows)+40;S=Image.new('RGB',(2*W+10,H),(255,255,255));d=ImageDraw.Draw(S);d.text((6,10),'Eli\'s look   BEFORE (left) | AFTER (right)',font=F,fill=(0,0,0));y=40
for r in rows:S.paste(r,(0,y));y+=r.height
S.save(D/'sheet.jpg',quality=86);print(D/'sheet.jpg',S.size,len(rows),'pairs')
