# hitch agent: how far two pictures differ. python3 -I diff.py a.png b.png
import sys
from PIL import Image, ImageChops
a=Image.open(sys.argv[1]).convert('RGB');b=Image.open(sys.argv[2]).convert('RGB')
d=ImageChops.difference(a,b).convert('L');h=d.histogram();n=sum(h)
print(sys.argv[1].split('/')[-1],'vs',sys.argv[2].split('/')[-1],'mean %.3f'%(sum(i*c for i,c in enumerate(h))/n),'pixels >8: %.3f%%'%(100*sum(h[9:])/n),'max',max(i for i,c in enumerate(h) if c))
