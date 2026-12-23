# coverage.py img threshold [chroma]: fraction of texels that pass an alpha test (alpha >= threshold) at each mip level, box-filtered as generateMipmap does
import sys
from PIL import Image
import numpy as np
p,th=sys.argv[1],float(sys.argv[2]);im=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
if len(sys.argv)>3:  # racekit/main.js keys the green-magenta spill of forest.jpg out
  r,g,b=im[...,0],im[...,1],im[...,2];spill=np.minimum(r,b)-g;a=np.where(spill>53,0,255).astype(np.float32)
else:a=im[...,3]
a=a/255;h,w=a.shape;out=[]
lv=0
while min(a.shape)>=4 and lv<9:
  out.append(f'mip{lv} {a.shape[1]}x{a.shape[0]}: {100*(a>=th).mean():.1f}%');h,w=a.shape;a=a[:h//2*2,:w//2*2].reshape(h//2,2,w//2,2).mean(axis=(1,3));lv+=1
print(p,'threshold',th);print('  '+' | '.join(out))
