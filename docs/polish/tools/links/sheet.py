# contact sheet: python3 sheet.py out.jpg cols pattern... (from shots/links), each tile labelled
import sys,glob,os
from PIL import Image,ImageDraw,ImageFont
out,cols=sys.argv[1],int(sys.argv[2]);fs=[]
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../shots/links')
for p in sys.argv[3:]:
    fs+=sorted(glob.glob(os.path.join(D,p))) if not os.path.isabs(p) else sorted(glob.glob(p))
W,H=640,360;rows=(len(fs)+cols-1)//cols
im=Image.new('RGB',(W*cols,H*rows),(20,20,20));d=ImageDraw.Draw(im)
try:F=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',20)
except Exception:F=None
for i,f in enumerate(fs):
    a=Image.open(f).convert('RGB').resize((W,H));x,y=(i%cols)*W,(i//cols)*H;im.paste(a,(x,y))
    n=os.path.basename(f)[:-4];d.rectangle([x,y,x+9*len(n)+16,y+26],fill=(0,0,0));d.text((x+6,y+3),n,fill=(255,230,120),font=F)
im.save(out,quality=82);print(len(fs),'tiles ->',out)
