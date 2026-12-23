import sys,glob,os
from PIL import Image,ImageDraw
out=sys.argv[1];files=sys.argv[2:]
W,H=640,360;cols=3 if len(files)>4 else 2;rows=(len(files)+cols-1)//cols
S=Image.new('RGB',(cols*W,rows*(H+22)),(20,20,20));d=ImageDraw.Draw(S)
for i,f in enumerate(files):
    im=Image.open(f).convert('RGB').resize((W,H));x=(i%cols)*W;y=(i//cols)*(H+22);S.paste(im,(x,y+22));d.text((x+6,y+5),os.path.basename(f)[:-4],fill=(240,220,160))
S.save(out,quality=85);print(out,S.size)
