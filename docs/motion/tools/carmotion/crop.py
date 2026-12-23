# python3 crop.py <dir> <first> <last> <every> x0 y0 x1 y1 [cols]: a contact sheet of one region of the frames, enlarged (crop-<first>-<last>.jpg)
import sys,glob
from PIL import Image,ImageDraw
d,a,b,st=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);box=tuple(int(v) for v in sys.argv[5:9]);cols=int(sys.argv[9]) if len(sys.argv)>9 else 5
fs=sorted(glob.glob(d+'/f*.jpg'))[a:b:st];bw,bh=box[2]-box[0],box[3]-box[1];w=320;h=int(w*bh/bw);rows=(len(fs)+cols-1)//cols
im=Image.new('RGB',(w*cols,h*rows));dr=ImageDraw.Draw(im)
for i,f in enumerate(fs):im.paste(Image.open(f).convert('RGB').crop(box).resize((w,h)),((i%cols)*w,(i//cols)*h));dr.text(((i%cols)*w+3,(i//cols)*h+2),f.split('/')[-1],fill='yellow')
out=f'{d}/crop-{a}-{b}.jpg';im.save(out,quality=85);print(out)
