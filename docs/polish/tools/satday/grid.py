# grid.py out.jpg img1 img2 ... : a 2-column contact sheet of after shots with labels
import sys
from PIL import Image,ImageDraw
out,fs=sys.argv[1],sys.argv[2:];W=800;ims=[Image.open(f).convert('RGB').resize((W,450)) for f in fs]
rows=(len(ims)+1)//2;S=Image.new('RGB',(W*2,rows*470),(10,10,14));d=ImageDraw.Draw(S)
for i,(im,f) in enumerate(zip(ims,fs)):x,y=(i%2)*W,(i//2)*470;S.paste(im,(x,y+20));d.text((x+4,y+4),f.split('/')[-1],fill=(255,230,120))
S.save(out,quality=85)
