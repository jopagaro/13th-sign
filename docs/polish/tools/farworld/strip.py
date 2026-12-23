# stack the jpgs of a folder (in the order given) into one column: python3 strip.py dir a b c
import sys
from PIL import Image
d=sys.argv[1];fs=sys.argv[2:]
ims=[Image.open(f'{d}/{f}.jpg').resize((640,360)) for f in fs]
S=Image.new('RGB',(640,365*len(ims)),'white')
for i,im in enumerate(ims):S.paste(im,(0,365*i))
S.save(f'{d}/sheet.jpg');print(f'{d}/sheet.jpg')
