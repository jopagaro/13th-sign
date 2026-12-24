"""sheet.py <out.jpg> <dirA> <dirB> [prefix] [names...]: before | now pairs, one row each, half size, labelled."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
out,A,B=sys.argv[1],Path(sys.argv[2]),Path(sys.argv[3]);pre=sys.argv[4] if len(sys.argv)>4 else ''
names=sys.argv[5:] or sorted(p.stem for p in B.glob(pre+'*.jpg'))
W,H=640,360;S=Image.new('RGB',(2*W+6,len(names)*(H+18)),(18,18,18));d=ImageDraw.Draw(S)
for i,n in enumerate(names):
    for j,D in enumerate((A,B)):
        p=D/(n+'.jpg')
        if p.exists():S.paste(Image.open(p).resize((W,H)),(j*(W+6),i*(H+18)+18))
        d.text((j*(W+6)+4,i*(H+18)+3),('before ' if j==0 else 'now ')+n,fill=(230,220,190))
S.save(out,quality=85);print(out,S.size)
