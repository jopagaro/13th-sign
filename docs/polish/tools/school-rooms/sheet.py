# sheet.py out.jpg cols w img1 img2 ... : a labelled contact sheet
import sys
from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
h=int(w*720/1280);rows=(len(fs)+cols-1)//cols;S=Image.new('RGB',(cols*w,rows*(h+18)),(18,18,18));d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    try:im=Image.open(f).convert('RGB').resize((w,h))
    except Exception:continue
    x,y=(i%cols)*w,(i//cols)*(h+18);S.paste(im,(x,y+18));d.text((x+4,y+3),f.split('/')[-1].rsplit('.',1)[0],fill=(230,230,230))
S.save(out,quality=82)
