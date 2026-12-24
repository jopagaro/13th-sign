# before | now pairs: python3 pairs.py out.jpg name1 name2 ... (frames from shots/night-streets/before and /after), 2 pairs per row
import sys,os
from PIL import Image,ImageDraw,ImageFont
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../shots/night-streets')
out,names=sys.argv[1],sys.argv[2:];W,H=640,360;cols=2;rows=(len(names)+cols-1)//cols
im=Image.new('RGB',(W*2*cols+12*(cols-1),H*rows),(20,20,20));d=ImageDraw.Draw(im)
try:F=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',20)
except Exception:F=None
for i,n in enumerate(names):
    x0,y=(i%cols)*(2*W+12),(i//cols)*H
    for j,k in enumerate(['before','after']):
        f=os.path.join(D,k,n+'.jpg')
        if not os.path.exists(f):continue
        im.paste(Image.open(f).convert('RGB').resize((W,H)),(x0+j*W,y));t=n+('  before' if j==0 else '  NOW')
        d.rectangle([x0+j*W,y,x0+j*W+10*len(t)+16,y+26],fill=(0,0,0));d.text((x0+j*W+6,y+3),t,fill=(255,230,120) if j else (190,190,190),font=F)
im.save(out,quality=82);print(len(names),'pairs ->',out)
