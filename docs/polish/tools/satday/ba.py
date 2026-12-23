# python3 ba.py out.jpg name1 name2 ...  -> rows of [before | after] at 800x450 each. before from shots/saturday (the audit) or shots/satday/before, after from shots/satday/after
import sys,os
from PIL import Image,ImageDraw
H0=os.path.join(os.path.dirname(__file__),'../../shots')
out,*names=sys.argv[1:];W,H=800,450
S=Image.new('RGB',(W*2,H*len(names)),'black');d=ImageDraw.Draw(S)
for i,n in enumerate(names):
  for j,(lab,cands) in enumerate([('BEFORE',[H0+'/satday/before/'+n+'.jpg',H0+'/saturday/'+n+'.jpg']),('AFTER',[H0+'/satday/after/'+n+'.jpg'])]):
    f=next((c for c in cands if os.path.exists(c)),None)
    if f:S.paste(Image.open(f).convert('RGB').resize((W,H)),(j*W,i*H))
    d.rectangle([j*W,i*H,j*W+330,i*H+16],fill='black');d.text((j*W+3,i*H+2),lab+'  '+n,fill='yellow')
S.save(out,quality=85)
