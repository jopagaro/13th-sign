from PIL import Image,ImageDraw,ImageFont
import textwrap
D='/private/tmp/claude-501/s/722965113166/scratchpad/lm/drive/';A='/private/tmp/claude-501/s/722965113166/scratchpad/lm/aerial/'
OUT='/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/shots/libra-map/drive-sheet.jpg'
F=[('d00000','30 m · 7:25 PM, the Lodge Gate. Objective: "Dinner at the Beaumonts\' · 13 Beaumont Street, Harbour Heights".',0),
('d00350','350 m · Redwood Academy\'s gate piers. Fine.',0),('d00700','700 m · Blackwood Pass, redwoods. Fine.',0),('d01050','1050 m · Oncoming traffic on the pass. Fine.',0),
('d01400','1400 m · Raven Cut. Fine.',0),('d01750','1750 m · Widow Creek. Fine.',0),('d02100','2100 m · The city\'s lights below. Fine.',0),('d02450','2450 m · Lantern Point. Fine.',0),
('d02800','2800 m · The Giants. Fine.',0),('d03150','3150 m · The Giants. Fine.',0),('d03500','3500 m · Tunnel No. 1 ahead. Fine.',0),('d03850','3850 m · Mountain Tunnel No. 1. Fine.',0),
('d04200','4200 m · Widow Gorge. Fine.',0),('d04550','4550 m · Tunnel No. 2. Fine.',0),('d04720-head','4720 m · Ascension Head, the city across the water. Fine.',0),('d04880-bridge-start','4880 m · Onto Ascension Bridge. Fine.',0),
('d05250','5250 m · On the bridge.',0),('d05500-bridge-mid','5500 m · Lane gantry mid-span.',0),('d05950','5950 m · 1.0 km to go; traffic still with you on the bridge.',0),('d06150-bridge-end','6150 m · The bridge\'s end. Traffic ahead is deleted from 6185 m (it vanishes).',1),
('d06190-ramp','6190 m · The 10 PM race\'s gantry, THE HILL / HARBOR, hangs over a 7:25 dinner drive.',1),('d06215-plaza-turn','6215 m · THE UNMARKED LEFT TURN. Chevrons, the PORT AURELIA arch and the lit road all say straight on; the route is the dark gap on the left.',1),
('d06235-turning','6235 m · 90° in 40 m: the car cuts across the plaza\'s paving. No sign, no markings, no junction.',1),('d06260-cliff-ave','6260 m · Cliff Avenue: the ferry hall\'s clock tower at road level, a blank grey block on the right.',1),
('d06320','6320 m · Cliff Avenue heads east, away from the city, almost flat.',1),('d06400','6400 m · Cliff Avenue: parked cars on the right sit half in the lane.',1),('d06480','6480 m · Still Cliff Avenue (390 m of it); a car standing in the lane.',1),('d06560','6560 m · Cliff Avenue\'s end.',0),
('d06640-sweep-in','6640 m · A street lamp on a plinth in the middle of the lane.',1),('d06700-sweep-1','6700 m · The sweep: a 180° hairpin turning you back toward the bridge.',1),('d06745-sweep-mid','6745 m · Blank dark boxes and grey walls above the sweep.',1),('d06800-sweep-3','6800 m · Gate pier; a plain grey box building on the right.',1),
('d06845-beaumont-st','6845 m · Into Beaumont Street: the camera passes through a gate pier.',1),('d06890','6890 m · The game takes the wheel (87 m before the house) and parks the car.',1),('d06930','6930 m · Camera swings round; a parked SUV fills the frame.',1),('out','6974 m · "LIBRA 7:58 PM" card over a parked car\'s roof: 33 minutes jump.',1),
('z-after-3','The kerb: the valet ("Leave it right there, sir."). The house front itself is good.',0)]
X=[(A+'bay.png','Aerial from the bay: the Heights read as one row of houses on a low wall, the towers right behind.',1),(A+'zigzag.png','Aerial over the plaza: the route is a flat loop on a plateau beside the bridge\'s end.',1),(A+'lantern.png','From the city: the Heights are a low dark mound (the AURELIA TIMES sign reads backwards from here).',0)]
items=[(D+f+'.png',c,b) for f,c,b in F]+X
w,h=480,270;cols=4;cap=58;rows=(len(items)+cols-1)//cols
S=Image.new('RGB',(cols*w+(cols+1)*8,80+rows*(h+cap+8)),'#f4efe4');Dr=ImageDraw.Draw(S)
T=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',30);f=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',14);fb=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',14,index=1)
Dr.text((10,14),'Libra, the drive to dinner: the page\'s own pilot in story mode (#alone&m=saturday&s=libra-road), headless Chrome, 24 Dec',fill='#2a2418',font=T)
Dr.text((10,52),'Metres along the drive. Red border = something wrong. Fine all the way to the bridge; the trouble is the last 800 m.',fill='#6b2d0e',font=f)
for i,(p,c,bad) in enumerate(items):
    x=8+(i%cols)*(w+8);y=80+(i//cols)*(h+cap+8)
    S.paste(Image.open(p).convert('RGB').resize((w,h)),(x,y))
    if bad: Dr.rectangle([x-3,y-3,x+w+2,y+h+2],outline='#d62828',width=4)
    for j,l in enumerate(textwrap.wrap(c,62)[:3]): Dr.text((x+2,y+h+4+j*17),l,fill='#2a2418',font=fb if bad and j==0 else f)
S.save(OUT,quality=84);print(S.size)
