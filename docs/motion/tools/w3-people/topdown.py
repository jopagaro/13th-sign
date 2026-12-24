# w3-people: a top-down film of a sweep's real positions (track.json: everyone's x,y every 1/30 s, and the page's BOXES), 640x360 frames,
# people as 0.25 m discs (red while inside someone or a piece of furniture), furniture as the real boxes (BOXES less Eli's 0.2 m)
#   python3 topdown.py track.json outdir cx cy span t0 t1 ["label"]
import sys,os,json,math
from PIL import Image,ImageDraw,ImageFont
tr,od,cx,cy,span,t0,t1=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:8]);lab=sys.argv[8] if len(sys.argv)>8 else ''
os.makedirs(od,exist_ok=True);J=json.load(open(tr));F=J['f'];B=[[b[0]+.2,b[1]+.2,b[2]-.2,b[3]-.2] for b in J['box']]
W,H=640,360;k=W/span;X=lambda x:W/2+(x-cx)*k;Y=lambda y:H/2-(y-cy)*k
try:fn=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',11);fb=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',16)
except:fn=fb=ImageFont.load_default()
i0,i1=int(t0*30),min(len(F),int(t1*30))
for i in range(i0,i1):
  im=Image.new('RGB',(W,H),(238,236,230));d=ImageDraw.Draw(im)
  for b in B:
    if b[2]<cx-span or b[0]>cx+span or b[3]<cy-span or b[1]>cy+span:continue
    d.rectangle([X(b[0]),Y(b[3]),X(b[2]),Y(b[1])],fill=(150,140,128),outline=(110,100,90))
  P=F[i];R=.25
  for j,(nm,x,y,z,s) in enumerate(P):
    r=.2 if s else R;bad=False
    for q,(n2,x2,y2,z2,s2) in enumerate(P):
      if q!=j and abs(z-z2)<1 and math.hypot(x-x2,y-y2)<(.4 if s and s2 else 2*R)-.01:bad=True
    if not s and z<1:
      for b in B:
        dx=max(b[0]-x,0,x-b[2]);dy=max(b[1]-y,0,y-b[3])
        if math.hypot(dx,dy)<R-.01:bad=True
    col=(205,40,40) if bad else ((70,110,170) if nm!='Eli' else (40,150,80))
    d.ellipse([X(x)-r*k,Y(y)-r*k,X(x)+r*k,Y(y)+r*k],fill=col,outline=(30,30,30))
    if abs(x-cx)<span and abs(y-cy)<span*.6:d.text((X(x)+r*k+1,Y(y)-6),nm,font=fn,fill=(40,40,40))
  d.text((8,8),f'{lab}  t {i/30:5.1f} s',font=fb,fill=(20,20,20))
  im.save(f'{od}/{i-i0:04d}.jpg',quality=88)
print(od,i1-i0)
