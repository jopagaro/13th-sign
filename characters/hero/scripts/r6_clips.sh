#!/bin/sh
# usage: r6_clips.sh <out dir>
cd "$1" || exit 1
for t in walk run; do ffmpeg -y -loglevel error -framerate 30 -stream_loop 3 -i $t/s%02d.png -framerate 30 -stream_loop 3 -i $t/q%02d.png -framerate 30 -stream_loop 3 -i $t/f%02d.png -filter_complex hstack=inputs=3 -pix_fmt yuv420p $t.mp4; done
python3 - <<'P'
from PIL import Image
for t,n,st in (('walk',32,4),('run',22,3)):
    c=Image.new('RGB',(440*8,640))
    for j in range(8):c.paste(Image.open('%s/s%02d.png'%(t,min(j*st,n-1))).convert('RGB'),(440*j,0))
    c.resize((2240,407)).save('%s-sheet.jpg'%t,quality=90)
c=Image.new('RGB',(440*4,640))
for j,(t,k) in enumerate((('idle','f00'),('walk','f04'),('walk','f12'),('run','f05'))):c.paste(Image.open('%s/%s.png'%(t,k)).convert('RGB'),(440*j,0))
c.save('moves-front.jpg',quality=90)
P
