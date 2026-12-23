# python3 sheet.py out.jpg a.jpg b.jpg c.jpg d.jpg  -> 2x2 sheet at 1600x900 (each 800x450) with captions
import sys
from PIL import Image,ImageDraw
out,*ins=sys.argv[1:];cols=2;rows=(len(ins)+1)//2;W,H=800,450
S=Image.new('RGB',(W*cols,H*rows),'black');d=ImageDraw.Draw(S)
for i,f in enumerate(ins):
  im=Image.open(f).convert('RGB').resize((W,H));S.paste(im,((i%cols)*W,(i//cols)*H));d.rectangle([(i%cols)*W,(i//cols)*H,(i%cols)*W+300,(i//cols)*H+16],fill='black');d.text(((i%cols)*W+3,(i//cols)*H+2),f.split('/')[-1],fill='yellow')
S.save(out,quality=85)
