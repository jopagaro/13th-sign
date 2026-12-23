# diff.py a.jpg b.jpg out.jpg : what b has that a does not, side by side: a | b | |b-a| boosted
import sys
from PIL import Image, ImageChops
a=Image.open(sys.argv[1]).convert('RGB');b=Image.open(sys.argv[2]).convert('RGB')
d=ImageChops.difference(a,b).convert('L').point(lambda v:0 if v<10 else min(255,v*4))
pct=sum(1 for v in d.getdata() if v>0)/d.size[0]/d.size[1]*100
w,h=a.size;o=Image.new('RGB',(w,h*2));o.paste(a,(0,0));
red=Image.new('RGB',(w,h),(255,40,40));o.paste(Image.composite(red,b,d),(0,h))
o=o.resize((w//2,h));o.save(sys.argv[3],quality=85);print(f'{sys.argv[3]}: {pct:.1f}% of pixels differ')
