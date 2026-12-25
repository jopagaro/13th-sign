# python3 sheet.py out.jpg : before | now rows with captions (pairs/)
import sys
from PIL import Image, ImageDraw, ImageFont
rows=[('crabsat','b','The Crab Pot, Saturday lunch: shell terrace (the lawn came up through the deck), heaters, barrels of mums, villagers at cafe tables'),
 ('crabsun','a','Sunday terms at the Crab Pot: the same terrace, the walker stands on the shell'),
 ('sol','a','The Solarium car park: bays the whole length, wheel stops, box hedge, olives, lamp posts, a planted island'),
 ('sol','b','The Solarium car park toward the club: valet podium, raised bed, bays both sides'),
 ('vin','a','Sterling Vineyard, the yard mouth: the farm stand, straw bales and pumpkins, estate barrels'),
 ('cap','a',"Conrad's lodge: lit sash, stone surround, window box, call post at the barrier"),
 ('cap','b',"Conrad's lodge door: clipped bays in lead planters, bench, lavender"),
 ('libra','a','Lantern Foot on the drive to dinner: the bare tan wall is now a crescent of houses with a wine shop'),
 ('libra','b','Lantern Foot, east corner: the row runs on round the bend (was dark ground)'),
 ('libra','c','Lantern Foot, west corner: the row runs on, florist under the bay, windows in the end wall'),
 ('beau','a',"Beaumont Street: No. 13's blank east end gets windows and quoins, the gap a garden wall and gate with lantern piers")]
W,H,CAP=640,360,30
S=Image.new('RGB',(W*2,(H+CAP)*len(rows)+40),(12,12,14));d=ImageDraw.Draw(S)
try:F=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',18);FB=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',22)
except Exception:F=FB=ImageFont.load_default()
d.text((10,8),'visual-sat-sun, 24 Dec: Saturday and Sunday places. Left: before (same build, #novss). Right: now.',fill=(240,220,160),font=FB)
for i,(p,v,c) in enumerate(rows):
  y=40+i*(H+CAP)
  for j,t in enumerate(['before','now']):
    im=Image.open(f'pairs/{p}-{t}-{v}.jpg').convert('RGB').resize((W,H));S.paste(im,(j*W,y+CAP))
    d.rectangle([j*W,y+CAP,j*W+70,y+CAP+20],fill=(0,0,0));d.text((j*W+6,y+CAP+1),t.upper(),fill=(255,230,120),font=F)
  d.text((8,y+5),c,fill=(235,235,235),font=F)
S.save(sys.argv[1],quality=84)
