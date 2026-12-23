# python3 sheet.py out.jpg img1 img2 ... : a 2-column contact sheet at 640x360 with file names
import sys;from PIL import Image,ImageDraw
out,fs=sys.argv[1],sys.argv[2:];W,H=640,360;cols=2;rows=(len(fs)+1)//2
S=Image.new('RGB',(W*cols,H*rows),(0,0,0));d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB').resize((W,H));S.paste(im,((i%cols)*W,(i//cols)*H));d.text(((i%cols)*W+6,(i//cols)*H+4),f.split('/')[-2]+'/'+f.split('/')[-1],fill=(255,255,0))
S.save(out,quality=85)
