import sys,glob,os
from PIL import Image,ImageDraw,ImageFont
d,out=sys.argv[1],sys.argv[2]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 6; w=int(sys.argv[4]) if len(sys.argv)>4 else 400
fs=sorted(glob.glob(d+'/*.jpg'),key=lambda f:float(os.path.basename(f)[1:-4].split('_')[0]) if os.path.basename(f)[1:-4].split('_')[0].lstrip('+-').isdigit() else 0)
h=w*9//16; rows=(len(fs)+cols-1)//cols; S=Image.new('RGB',(cols*w,rows*(h+18)),'white'); D=ImageDraw.Draw(S)
try: F=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',14)
except: F=None
for i,f in enumerate(fs):
    im=Image.open(f).resize((w,h)); x,y=(i%cols)*w,(i//cols)*(h+18); S.paste(im,(x,y+18)); D.text((x+4,y+1),os.path.basename(f)[:-4],fill='black',font=F)
S.save(out,quality=85); print(out,len(fs))
