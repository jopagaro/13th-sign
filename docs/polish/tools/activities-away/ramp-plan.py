# plan view of Marlowe Street, the bank block and the cross street, from altair-street/street.js metres: the valets' ramp ON vs OFF
import sys
from PIL import Image,ImageDraw,ImageFont
OUT=sys.argv[1]
S=9;X0,X1,Y0,Y1=-32,44,8,80
W,H=int((X1-X0)*S),int((Y1-Y0)*S)
def P(x,y):return ((x-X0)*S,(Y1-y)*S)
def R(d,x0,y0,x1,y1,**k):a=P(x0,y1);b=P(x1,y0);d.rectangle([a,b],**k)
try:F=ImageFont.truetype("/System/Library/Fonts/Supplemental/Georgia.ttf",15);FB_=ImageFont.truetype("/System/Library/Fonts/Supplemental/Georgia Bold.ttf",19)
except Exception:F=FB_=ImageFont.load_default()
cars=[('911',4.52,21.5,4.35,1.7,(200,40,30)),('duc',4.72,17.05,1.6,1.0,(220,220,220)),('sedan',4.52,11.3,4.9,1.9,(90,95,105)),('towncar',4.52,31.6,5.55,1.95,(10,10,14)),('suv',4.52,38.9,4.85,1.95,(60,62,66)),('sedan',4.49,45.4,4.9,1.9,(20,30,70)),('911',4.52,55.6,4.35,1.7,(70,72,80)),
 ('sedan',-4.52,8.4,4.9,1.9,(20,20,24)),('suv',-4.52,15.0,4.85,1.95,(80,80,84)),('towncar',-4.49,33.6,5.55,1.95,(60,55,45)),('sedan',-4.52,40.6,4.9,1.9,(60,10,14)),('suv',-4.52,47.2,4.85,1.95,(15,16,20)),('911',-4.52,56.2,4.35,1.7,(20,20,26))]
def base(title,sub):
  im=Image.new('RGB',(W,H+70),(14,16,22));d=ImageDraw.Draw(im)
  R(d,X0,Y0,X1,Y1,fill=(36,36,38))                          # blocks
  R(d,-9.5,Y0,10.5,64,fill=(70,70,74));R(d,-5.5,Y0,5.5,64,fill=(28,29,33))   # Marlowe: pavements, road
  R(d,X0,61,X1,79,fill=(70,70,74));R(d,X0,64,X1,76,fill=(28,29,33))          # cross street
  R(d,-5.5,64,5.5,76,fill=(28,29,33))
  R(d,10.5,50,40.5,64,fill=(92,80,64),outline=(140,120,90))  # the bank
  d.text(P(34.5,57),"THE BANK",fill=(220,205,170),font=F,anchor='mm')
  R(d,10.5,22,13,29,fill=(30,50,110));d.text(P(15.5,25.5),"ALTAIR",fill=(150,180,255),font=F,anchor='lm')
  for y in range(int(Y0)+1,64,4):d.line([P(0,y),P(0,y+2)],fill=(200,170,60),width=2)
  for _,x,y,L,Wd,c in cars:R(d,x-Wd/2,y-L/2,x+Wd/2,y+L/2,fill=c,outline=(150,150,150))
  d.text(P(0,77.6),"cross street",fill=(170,170,170),font=F,anchor='mm');d.text(P(-1.5,12),"MARLOWE ST",fill=(170,170,170),font=F,anchor='mm')
  d.text((10,H+8),title,fill=(235,210,150),font=FB_);d.text((10,H+38),sub,fill=(190,190,190),font=F)
  return im,d
def arrow(d,pts,c):
  d.line([P(*p) for p in pts],fill=c,width=4)
  (x0,y0),(x1,y1)=P(*pts[-2]),P(*pts[-1]);import math;a=math.atan2(y1-y0,x1-x0)
  d.polygon([(x1,y1),(x1-14*math.cos(a-.45),y1-14*math.sin(a-.45)),(x1-14*math.cos(a+.45),y1-14*math.sin(a+.45))],fill=c)
# ON
im,d=base("Valets' ramp ON  (playFlags.valetRamp = true)","New: an opening in the bank's side wall and a ramp down under the block.")
R(d,22.9,50.4,27.7,64,fill=(110,100,80),outline=(255,190,80),width=3);R(d,22.9,57,27.7,64,fill=(130,120,95))
d.text(P(25.3,53.5),"ramp",fill=(255,220,150),font=F,anchor='mm')
arrow(d,[(4.52,31.6),(2,45),(2.2,60),(5,69.5),(20,70),(25.3,66),(25.3,60)],(90,200,255))
im.save(OUT+'/ramp-plan-on.jpg',quality=88)
# OFF
im2,d=base("Valets' ramp OFF  (default, until the user's yes)","Nothing new built. Her car goes round and into the empty kerb space across from Altair's door.")
R(d,-5.75,17.9,-2.9,30.5,outline=(255,190,80),width=3);d.text(P(-8.5,24),"space",fill=(255,220,150),font=F,anchor='mm')
arrow(d,[(4.52,31.6),(2,45),(2.4,60),(5.5,71.5),(-3.5,73.6),(-5,69),(-2,64),(-1.8,40),(-3.4,27.5),(-4.4,23.6)],(90,200,255))
im2.save(OUT+'/ramp-plan-off.jpg',quality=88)
c=Image.new('RGB',(im.width*2+20,im.height),(14,16,22));c.paste(im,(0,0));c.paste(im2,(im.width+20,0));c.save(OUT+'/ramp-plan-compare.jpg',quality=88);print(c.size)
