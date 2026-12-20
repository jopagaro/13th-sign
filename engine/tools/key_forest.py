"""The forest picture has a magenta background; the web game keys it out on load (racekit/main.js setup). Same rule, done once: forest.png with alpha."""
import sys
import numpy as np
from PIL import Image
d=sys.argv[1]
b=np.asarray(Image.open(d+'/forest.jpg').convert('RGBA')).astype(np.int16).copy()
spill=np.minimum(b[...,0],b[...,2])-b[...,1]
cut=spill>53;soft=(spill>13)&~cut
b[cut]=[18,28,22,0]
b[...,0]=np.where(soft,b[...,0]-spill,b[...,0]);b[...,2]=np.where(soft,b[...,2]-spill,b[...,2])
Image.fromarray(b.clip(0,255).astype(np.uint8)).save(d+'/forest.png')
print('keyed',cut.mean().round(3))
