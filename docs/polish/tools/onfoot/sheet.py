import sys,glob,os
from PIL import Image,ImageDraw
out=sys.argv[1];files=sys.argv[2:];W=640;H=360;cols=2
rows=(len(files)+cols-1)//cols;im=Image.new('RGB',(W*cols,H*rows),'black');d=ImageDraw.Draw(im)
for i,f in enumerate(files):
  t=Image.open(f).convert('RGB').resize((W,H));im.paste(t,((i%cols)*W,(i//cols)*H));d.rectangle([(i%cols)*W,(i//cols)*H,(i%cols)*W+330,(i//cols)*H+16],fill='black');d.text(((i%cols)*W+3,(i//cols)*H+2),os.path.basename(f),fill='yellow')
im.save(out,quality=85)
