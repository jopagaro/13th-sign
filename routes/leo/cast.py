"""The people of Leo, Saturday 11:45 PM (routes/leo): the plaza in front of City Hall at midnight, eight of them with their cars and motorcycles, then everybody outside Altair.
All of them have come from the black-tie dinner, so each wears their Night model (Gemma her Signature, she has no Night).
   python3 -B routes/leo/cast.py <folder with the cast's .glb models> [l_eli] [ld_grant] ...      without a name: everybody here
Made with castkit/race.py (imported, not changed): walker() for the people on foot (stand, talk, walk, run, sit), driver() for the people at the wheel.
Writes racekit/media/cast/<name>.json, .bin, .webp. Afterwards build the roads again."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'castkit'));sys.dont_write_bytecode=True
import race as R
np=R.np;walker,driver=R.walker,R.driver
PEOPLE={}
def leo(f):PEOPLE[f.__name__]=f;return R.person(f)
# what shows of the skin under each kind of clothes (the rest of it lies under the clothes and is left out, so that nothing comes through):
SUIT=('Neck',)                                        # jacket and trousers: hands, face and throat (as x_eli)
DRESS=('Forearm','Thigh','Shin','Foot','Toe')         # a dress to above the knee: arms, shoulders, legs (as the aria driver); with Forearm, wear() adds upper arms, collarbones, chest and neck
HALTER=('Forearm','UpperArm','Clavicle','Chest','Neck','Spine')   # Gemma's halter over trousers: arms, shoulders and back (as her racer), not the shins inside the trousers
def untie(s):
    """the bow tie taken off, the collar open: the three small black pieces of Gloss at the throat (exactly as elibt() in race.py)"""
    k=s.g.over[0,0];h=s.p[s.i['Head']]
    for q in s.pieces:
        if q['name']!='Gloss':continue
        c=R.parts(q);tie=np.zeros(len(c),bool)
        for u in np.unique(c):
            m=c==u;lo,hi=q['P'][m].min(0),q['P'][m].max(0)
            if lo[2]>h[2]-.2*k and hi[2]<h[2]-.08*k and lo[1]>.07*k and max(-lo[0],hi[0])<.08*k:tie|=m
        u=np.zeros(len(c),bool);u[np.unique(q['T'][~tie[q['T']].any(1)])]=1;q.update(R.keep(q,u))
    return s
def unpaint(s):
    """the jacket's picture has the bow tie painted on the shirt front too, and it shows at the open collar once the real one is off:
    its dark pixels (in the box round it, below the neck hole) become the pleated shirt from further down the same columns"""
    q=next(q for q in s.pieces if q['name'].startswith('Midnight'));im=q['im'].copy();H,W=im.shape[:2];x0,x1,y0,y1,dy,g=(round(v*W/1024) for v in(186,330,8,70,66,2))
    box=im[y0:y1,x0:x1];dark=box.mean(2)<.62;d=dark.copy()
    for a in range(-g,g+1):                           # and the soft edge round it
        for b in range(-g,g+1):d|=np.roll(np.roll(dark,a,0),b,1)
    y,x=np.mgrid[y0:y1,x0:x1]*1024/W;d&=(x>190+8*y/66)&(x<325-9*y/66)    # only between the lapels, whose edges close in a little going down
    box[d]=im[y0+dy:y1+dy,x0:x1][d];q['im']=im
    return s
# ---------- on foot ----------
@leo
def l_eli():
    """Eli in his tuxedo, the bow tie off (the real one and the painted one) and the collar open, in black leather gloves (wear(gloves=True), as Scarlett's on her bike):
    the gloves reach from the fingers to the shirt cuff, the skin of the forearm stays inside the sleeve"""
    b0,w0=R.body,R.wear
    R.body=lambda n:unpaint(untie(b0(n))) if n=='Eli_BlackTie' else b0(n)
    R.wear=lambda s,**o:w0(s,**{**o,'gloves':True})
    try:walker('l_eli','Eli_BlackTie',bare=SUIT)
    finally:R.body,R.wear=b0,w0
@leo
def l_aria():walker('l_aria','12_AriaBellini_Night',bare=DRESS,extra=('hood',),hood=ARIADOOR)   # motion-hood: perched on her berlinetta's door
# motion-hood: Aria sitting on the top of her open berlinetta's driver's door (cars/media/aria: its top 0.83 m up), her back to the cabin: the hips on
# the door's top, her hands flat on it beside them, the thighs sloping down over its outside, the left knee crossed over the right (castkit/perch.py)
ARIADOOR={'seat':.85,'top':.84,'hip':.03,'lean':10.,'slope':0.,'legs':'knee','ankle':(.30,-.66),'hands':((-.30,-.07),(.30,-.07)),'stand':.32,'edge':(.07,-.03)}
@leo
def l_leonardo():walker('l_leonardo','16_LeonardoDeLuca_Night',bare=SUIT)
@leo
def l_bianca():walker('l_bianca','17_BiancaBeaumont_Night',bare=DRESS)
@leo
def l_gemma():walker('l_gemma','14_GemmaLaurent_Signature',bare=HALTER)
@leo
def l_coralie():walker('l_coralie','15_CoralieHayes_Night',bare=DRESS)
@leo
def l_grant():walker('l_grant','13_GrantSterling_Night',bare=SUIT)
@leo
def l_alexander():walker('l_alexander','19_AlexanderHaddad_Night',bare=SUIT)
@leo
def l_scarlett():walker('l_scarlett','18_ScarlettVoss_Night',bare=SUIT)
# ---------- at the wheel (as grant(), alexander(), coralie() and aria() in race.py; aria and elitux are made there) ----------
def at_wheel(name,f,bare=('Forearm',),r=.024,**w):
    s=R.body(f);s.curl(r,(0,.55,0));driver(name,s,R.wear(s,bare=bare),**w)
@leo
def ld_leonardo():at_wheel('ld_leonardo','16_LeonardoDeLuca_Night')
@leo
def ld_grant():at_wheel('ld_grant','13_GrantSterling_Night')
@leo
def ld_alexander():at_wheel('ld_alexander','19_AlexanderHaddad_Night')
@leo
def ld_coralie():at_wheel('ld_coralie','15_CoralieHayes_Night',bare=DRESS,r=.023,hip=(-.337,-.105,.425),lean=12)
if __name__=='__main__':
    a=sys.argv[1:]
    if not a:raise SystemExit(__doc__)
    R.MODELS=Path(a[0])
    for n in(a[1:] or PEOPLE):
        if n not in PEOPLE:raise SystemExit('not one of Leo\'s people: '+n)
        print(n);PEOPLE[n]()
