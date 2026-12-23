# python3 sheet.py out.jpg cols w img1 img2 ...   (labels each tile with its file name)
import sys
from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs];h=int(w*ims[0].height/ims[0].width);rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*h),(20,20,20));d=ImageDraw.Draw(S)
for i,(f,im) in enumerate(zip(fs,ims)):
 x,y=(i%cols)*w,(i//cols)*h;S.paste(im.resize((w,h),Image.LANCZOS),(x,y));t=f.split('/')[-1][:-4];d.rectangle([x,y,x+7*len(t)+6,y+14],fill=(0,0,0));d.text((x+3,y+1),t,fill=(255,255,255))
S.save(out,quality=88)
