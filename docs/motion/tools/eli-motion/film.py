# motion-eli: two frame folders side by side as one film: 30 fps, H.264 yuv420p, 640x360 each half, each half labelled.
#   python3 -B film.py LEFTDIR RIGHTDIR OUT.mp4 "left label" "right label"
import sys,subprocess,tempfile,os
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
L,R,O=Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3];la,ra=(sys.argv[4:6]+['before','after'])[:2] if len(sys.argv)>4 else ('before','after')
fl=sorted(L.glob('*.jpg'));fr=sorted(R.glob('*.jpg'));n=min(len(fl),len(fr))
try:font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',20)
except Exception:font=ImageFont.load_default()
with tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR')) as d:
    for i in range(n):
        im=Image.new('RGB',(1280,360))
        for k,(f,lab) in enumerate(((fl[i],la),(fr[i],ra))):
            a=Image.open(f).convert('RGB').resize((640,360),Image.LANCZOS);g=ImageDraw.Draw(a);w=g.textlength(lab,font=font);g.rectangle([8,8,20+w,36],fill=(0,0,0));g.text((14,11),lab,fill=(255,255,255),font=font);im.paste(a,(640*k,0))
        im.save(f'{d}/{i:04d}.jpg',quality=92)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{d}/%04d.jpg','-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-pix_fmt','yuv420p','-color_range','tv','-crf','22','-preset','medium','-movflags','+faststart',O],check=True)
print(O,n,'frames',n/30,'s')
