#!/bin/bash
# w3-people: before|after side by side, 640x360 each half, H.264 yuv420p, 30 fps.  sbs.sh beforeDir afterDir "before text" "after text" out.mp4   (dirs of %04d.jpg frames)
S=/private/tmp/claude-501/s/562095880547/scratchpad
python3 - "$3" "$4" <<'PY'
import sys
from PIL import Image,ImageDraw,ImageFont
for t,n in [(sys.argv[1],'lb'),(sys.argv[2],'la')]:
  im=Image.new('RGBA',(640,360),(0,0,0,0));d=ImageDraw.Draw(im);f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',18)
  w=d.textlength(t,font=f);d.rectangle([6,324,16+w,352],fill=(0,0,0,150));d.text((11,328),t,font=f,fill=(255,255,255,255));im.save('/private/tmp/claude-501/s/562095880547/scratchpad/'+n+'.png')
PY
ffmpeg -y -loglevel error -framerate 30 -i "$1/%04d.jpg" -framerate 30 -i "$2/%04d.jpg" -i $S/lb.png -i $S/la.png -filter_complex "[0]scale=640:360[a0];[a0][2]overlay[a];[1]scale=640:360[b0];[b0][3]overlay[b];[a][b]hstack=shortest=1,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -pix_fmt yuv420p -r 30 "$5" && echo "$5"
