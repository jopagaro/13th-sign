"""sheet.py [after-dir] [out.jpg]: docs/polish/shots/campus-look/sheet.jpg (after = round 2, the final) or sheet-round1.jpg (after-round1). One row an area, one column a time; in each cell the before above the after, same camera."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
D=Path(__file__).resolve().parents[2]/'shots'/'campus-look'
AREAS=['forecourt','east-front','avenue','avenue-back','kitchen-court','service-lane','service-yard','west-walk','west-lawn','whitcombe','quad']
TIMES=[('fri-1600','Fri 4:00 PM'),('fri-1840','Fri 6:40 PM dusk'),('fri-2130','Fri 9:30 PM night'),('sat','Sat 9:50 AM')]
AFT=sys.argv[1] if len(sys.argv)>1 else 'after';OUT=sys.argv[2] if len(sys.argv)>2 else 'sheet.jpg'
W,H,L,T=400,225,16,22
try:F=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',13);FB=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',15)
except Exception:F=FB=ImageFont.load_default()
S=Image.new('RGB',(len(TIMES)*(W+6),T+len(AREAS)*(2*H+L*2+10)),(16,16,16));d=ImageDraw.Draw(S)
for j,(t,lab) in enumerate(TIMES):d.text((j*(W+6)+6,3),lab,fill=(240,220,160),font=FB)
for i,a in enumerate(AREAS):
    y0=T+i*(2*H+L*2+10)
    for j,(t,lab) in enumerate(TIMES):
        x=j*(W+6)
        for k,side in enumerate(('before','after')):
            p=D/(side if side=='before' else AFT)/f'{t}-{a}.jpg';yy=y0+k*(H+L)
            d.text((x+4,yy+1),f'{side.upper()} · {a}{" (the bar)" if a=="quad" else ""} · {lab}',fill=(230,230,230) if side=='after' else (190,170,150),font=F)
            if p.exists():S.paste(Image.open(p).resize((W,H)),(x,yy+L))
S.save(D/OUT,quality=82);print(D/OUT,S.size)
