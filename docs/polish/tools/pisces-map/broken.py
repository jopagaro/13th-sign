from PIL import Image,ImageDraw,ImageFont
import textwrap
OUT='/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/shots/pisces-map/broken.jpg'
F=[('f3/w-10780_B.jpg','1. 2:00, the summit (looking back): the mountain top stands alone in a sea of fog; the observatory is a plain grey ball. On the map the dome is on Blackwell\u2019s Mountain, with the city across the strait.'),
 ('f2/j-06880.jpg','2. 2:21, the fog bank: Conrad\u2019s road (north side, going west) runs into the fog and comes out on Kessler Street, 6 km away across the strait. No bridge: a cut.'),
 ('f2/j-06660.jpg','3. 2:25, \u201cthe docks\u201d: this page\u2019s own copy of Kessler Street, laid out in the Pacific on the map. Not the Siberia or docks that Scorpio and Gemini build.'),
 ('f2/j-04810.jpg','4. 2:37, PIER 9: the second cut. Twelve minutes pass inside a shed; the waterfront comes out the other end.'),
 ('f2/j-04530.jpg','5. 2:51, \u201cAltair\u201d: a black box on a promenade. The real Altair is on Marlowe Street downtown, next to Siberia (Keep Up, Aries).'),
 ('f3/w-04000_L.jpg','6. 2:55, looking left off the waterfront: a lit city across the water. On the map, across the strait from the city\u2019s waterfront is the dark redwood mountain.'),
 ('f2/j-02620.jpg','7. Headland tunnel: the clock jumps from 3:05 to 4:40 inside 300 m.'),
 ('f1/d-00590.jpg','8. 4:49, \u201cOcean Beach\u201d: it runs along the strait, with Ascension Bridge across the water the whole way. The inland side is bare gold hills where the map has the Presidio woods and the city.'),
 ('f1/d+02010.jpg','9. 6:35, the north end: a flat black slab of land on the left, and pale cliff walls with straight edges round Ascension Head.'),
 ('f3/w+01600_R.jpg','10. Looking right from the deck: Ascension Head\u2019s land as a pale vertical wall with trees along its top.'),
 ('f1/d+04010.jpg','11. 7:11 on Blackwood Pass: Going Home\u2019s old pass line keeps the bridge and the head close below; pale slabs on the hill. Keep Up\u2019s pass never sees this.'),
 ('f1/d+04810.jpg','12. 7:17: the sunrise is a white glare over flat black silhouettes. (The end at the Lodge Gate turnout is fine.)')]
w,h=640,360; cols=3; cap=64; rows=(len(F)+cols-1)//cols
S=Image.new('RGB',(cols*w+(cols+1)*8, 70+rows*(h+cap+8)),'#f4efe4'); D=ImageDraw.Draw(S)
T=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',30); f=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',15)
D.text((10,18),'The Long Way Home (Pisces): what is broken, in race order. Headless Chrome, play hash, 24 Dec.',fill='#2a2418',font=T)
for i,(p,c) in enumerate(F):
    x=8+(i%cols)*(w+8); y=70+(i//cols)*(h+cap+8)
    S.paste(Image.open(p).resize((w,h)),(x,y))
    for j,l in enumerate(textwrap.wrap(c,82)[:3]): D.text((x+2,y+h+4+j*19),l,fill='#2a2418',font=f)
S.save(OUT,quality=86); print(S.size)
