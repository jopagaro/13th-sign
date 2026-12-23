# python3 sheet.py <shots dir> <first> <last> <every> [cols]: a contact sheet of the frames (sheet-<first>-<last>.jpg in that folder)
import sys,glob
from PIL import Image,ImageDraw
d,a,b,st=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);cols=int(sys.argv[5]) if len(sys.argv)>5 else 5
fs=sorted(glob.glob(d+'/f*.jpg'))[a:b:st];w,h=320,180;rows=(len(fs)+cols-1)//cols
im=Image.new('RGB',(w*cols,h*rows));dr=ImageDraw.Draw(im)
for i,f in enumerate(fs):im.paste(Image.open(f).convert('RGB').resize((w,h)),((i%cols)*w,(i//cols)*h));dr.text(((i%cols)*w+3,(i//cols)*h+2),f.split('/')[-1],fill='yellow')
out=f'{d}/sheet-{a}-{b}.jpg';im.save(out,quality=80);print(out)
