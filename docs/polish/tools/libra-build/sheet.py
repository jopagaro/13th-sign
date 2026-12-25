# libra-build: picture sheets. python3 sheet.py <out.jpg> <cols> <title> <img:caption> ...
import sys
from PIL import Image,ImageDraw,ImageFont
out,cols,title,*items=sys.argv[1:];cols=int(cols);w,h=800,450
F=lambda n:ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',n)
rows=(len(items)+cols-1)//cols;S=Image.new('RGB',(cols*w+(cols+1)*12,rows*(h+44)+12+60),(20,22,26));d=ImageDraw.Draw(S);d.text((14,14),title,font=F(30),fill=(240,232,210))
for i,it in enumerate(items):
    p,cap=it.split(':',1);im=Image.open(p).convert('RGB').resize((w,h));x=12+(i%cols)*(w+12);y=60+(i//cols)*(h+44);S.paste(im,(x,y));d.text((x+4,y+h+8),cap,font=F(22),fill=(255,214,120))
S.save(out,quality=88);print('wrote',out,S.size)
