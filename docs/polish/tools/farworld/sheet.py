# before | after contact sheets: python3 docs/polish/tools/farworld/sheet.py page...
import os,glob,sys
from PIL import Image
R='docs/polish/shots/farworld'
for page in sys.argv[1:]:
    rows=[]
    for f in sorted(glob.glob(f'{R}/after/{page}/*.jpg')):
        b=f.replace('/after/','/before/')
        if not os.path.exists(b):continue
        A=Image.open(b).resize((640,360));B=Image.open(f).resize((640,360));r=Image.new('RGB',(1290,360),'white');r.paste(A,(0,0));r.paste(B,(650,0));rows.append(r)
    if rows:
        S=Image.new('RGB',(1290,370*len(rows)),'white')
        for i,r in enumerate(rows):S.paste(r,(0,370*i))
        S.save(f'{R}/sheet-{page}.jpg',quality=82);print(f'{R}/sheet-{page}.jpg')
