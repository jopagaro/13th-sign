# continuity-joins: one sheet per day, a row per hand-off: end of A | B's first live frame | B a moment later.
# python3 sheet.py <rawdir> <day-prefix f|s|u> <out.jpg> [title]
import sys,os,glob
from PIL import Image,ImageDraw,ImageFont
raw,day,out=sys.argv[1:4];title=sys.argv[4] if len(sys.argv)>4 else ''
W,H=560,315
try:F=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',17);FB=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',22)
except Exception:F=FB=ImageFont.load_default()
names=sorted({os.path.basename(p).rsplit('-Afull.jpg',1)[0] for p in glob.glob(os.path.join(raw,day+'*-Afull.jpg'))},key=lambda n:int(n.split('-')[0][1:]))
rows=[]
for n in names:
    forced=os.path.exists(os.path.join(raw,n+'-FORCED.txt'))
    bs=sorted([p for p in glob.glob(os.path.join(raw,n+'-B*.jpg'))],key=lambda p:int(p.rsplit('-B',1)[1][:-4] or 0))
    a=os.path.join(raw,n+'-A.jpg');a=a if os.path.exists(a) else os.path.join(raw,n+'-Afull.jpg')
    cells=[(a,'end of A'+(' (forced: not the real end)' if forced else ''))]
    if bs:cells.append((bs[0],'start of B (first live frame)'))
    if len(bs)>1:cells.append((bs[-1],'B +%.1f s'%(int(bs[-1].rsplit('-B',1)[1][:-4])/1000)))
    rows.append((n,cells))
top=40 if title else 0
S=Image.new('RGB',(W*3,top+len(rows)*(H+26)),(16,16,20));d=ImageDraw.Draw(S)
if title:d.text((10,8),title,fill=(255,230,170),font=FB)
for i,(n,cells) in enumerate(rows):
    y=top+i*(H+26);d.text((8,y+4),n,fill=(255,210,120),font=F)
    for j,(p,lab) in enumerate(cells):
        try:im=Image.open(p).convert('RGB').resize((W,H))
        except Exception:continue
        S.paste(im,(j*W,y+26));d.rectangle([j*W,y+26,j*W+len(lab)*9+12,y+48],fill=(0,0,0));d.text((j*W+6,y+28),lab,fill=(240,240,240),font=F)
S.save(out,quality=82);print(out,len(rows),'rows')
