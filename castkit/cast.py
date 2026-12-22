"""Who is where: makes the people of every place out of the cast's models.
   python3 -B castkit/cast.py <folder with the cast's .glb models> [school] [altair] [siberia] ...      without a place: all of them
   the young men alone, or one of Eli's suits alone without his moves, in castkit: python3 -B -c "import cast;M='<folder>';n=cast.models(M);cast.students(M,n);cast.suit(M,n,'x','Eli_BlackTie')"
Afterwards build the pages again (opening/build.py ...). forge.py makes a set, moves.py the clips motion.js plays. old/: the clips of the game's first skeleton, for what the models have no clip for."""
import sys,warnings
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent));sys.dont_write_bytecode=True;warnings.filterwarnings('ignore')
from forge import *
from moves import moves
K=Path(__file__).parent;R=K.parent
OLDM=[(K/'old/men.json',K/'old/men.anim')];OLDW=[(K/'old/women.json',K/'old/women.anim')]
NATIVE={'idle':'Idle','stand':'Idle','talk':'Speak','walk':'Walk','walkf':'Walk','run':'Jog','sprint':'Jog','sit':'Seated'}
def only(*n):return {k:NATIVE[k] for k in n}
def models(d):return {re.sub(r'^\d+_','',p.stem):p.stem for p in Path(d).glob('*.glb')}
PLACES={}
def place(f):PLACES[f.__name__]=f;return f
STUDENTS={'charlie':'CharlieWhitmore_Day','charlie_night':'CharlieWhitmore_Night','julian_night':'JulianReyes_Night','sebastian_night':'SebastianWalsh_Night','theo_night':'TheoPark_Night','tripp_night':'LowellThatcherKingsleyIII_Night','brooks_night':'BrooksAldrich_Night','julian':'JulianReyes_Day','sebastian':'SebastianWalsh_Day','darius':'DariusBennett_Day','theo':'TheoPark_Day','ashby':'PrestonAshby_Signature','toby':'TobyVance_Signature','roommate':'JasperThorne_Signature',
 's04':'NicoAlbrecht_Signature','s05':'GusHolloway_Signature','s06':'FitzgeraldCarrington_Signature','s07':'WesCalloway_Signature','s08':'LowellThatcherKingsleyIII_Day','s09':'MaxBrandt_Signature','s10':'MilesFairbanks_Signature','s11':'OwenPrewitt_Signature','s12':'RhysHadley_Signature','s13':'LouisCastellane_Signature','s14':'BrooksAldrich_Day','tucker':'TuckerPruitt_Signature','elliot':'ElliotMarsh_Signature',
 # the rest of the school, and the staff
 'hollis':'HollisVanDorn_Signature','teddy':'TeddyLathrop_Signature','hugo':'HugoLindqvist_Signature','ansel':'AnselRoth_Signature','raj':'RajMalhotra_Signature','ford':'FordEllery_Signature','kip':'KipHathaway_Signature','sam':'SamDelacroix_Signature','adrian':'AdrianLeung_Signature','emmett':'EmmettRourke_Signature','pierce':'PierceLangdon_Signature','callum':'CallumDrake_Signature','felix':'FelixAmory_Signature','dash':'DashOkafor_Signature',
 'cyrus':'CyrusFarahani_Signature','henry':'HenryAbbottReese_Signature','bram':'BramKeller_Signature','parker':'ParkerYates_Signature','nate':'NateOakes_Signature','pembroke':'ArchibaldPembroke_Signature','hargreaves':'MrHargreaves_Signature','donnelly':'CoachDonnelly_Signature','benedict':'FatherBenedict_Signature','briggs':'MrBriggs_Signature'}
SUITS=(('e','Eli_Day'),('n','Eli_Night'),('x','Eli_BlackTie'))       # his clothes: by day, from the evening on, black tie (Saturday night). One skeleton: people.js only changes what is drawn
def suit(M,n,f,l,out=R/'opening/people'):forge(M,out/'eli'/f,{'eli':n[l]},native=only('idle','walk'),key='e')
@place
def eli(M,n,out=R/'opening/people'):
    """the player, by day, by night and in black tie, and the moves of motion.js on his skeleton: the school and every night page take these"""
    for f,l in SUITS:suit(M,n,f,l,out)
    moves(Path(M)/(n['Eli_Day']+'.glb'),json.loads((out/'eli/e.json').read_text())['looks']['eli']['tall'],out/'motion')
# Saturday night, black tie: Fitz in the tuxedo he has borrowed from Eli (Eli's own), Brooks in the same; Tripp half dressed, and Fitz once the tux is off,
# in Henry's white shirt: black trousers, and pale legs (shorts and long socks). Khaki is not pale cloth, so these tints are its own
def students(M,n,out=R/'opening/people'):
    forge(M,out/'cast/s',{k:n[v] for k,v in STUDENTS.items()},OLDM,NATIVE,['sitx','sittalk','lean'],spare=lent(n,TUX='Eli_BlackTie:body'),
          mixed={'fitz_tux':mix('TUX','s06'),'brooks_tux':mix('TUX','s14'),'tripp_shirt':mix('henry','s08',trousers=[.027,.037,.073],shoe=[.15,.35,.6]),'fitz_shirt':mix('henry','s06',trousers=[1.16,1.69,3.28])})
@place
def school(M,n,out=R/'opening/people'):
    forge(M,out/'vera/f',{'vera_uniform':n['VeraMoretti_Day']},native={**only('idle','stand','talk','walk','run'),'desk':'Idle'})
    students(M,n,out)
    forge(M,out/'cast/t',{'sinclair':n['VivienneSinclair_Signature'],'caldwell':n['MrsCaldwell_Signature'],'finch':n['MrsFinch_Signature']},OLDW,NATIVE,['sitx','sittalk'])
# ---- the clubs. Named people as themselves, once in a place; everybody else is put together from one person's body, another's head and a third one's hair, in colours of their own
GLASS={k:K/('old/%s.glass'%k) for k in ('men','women')}
D=.16;BLK=[D,D,D*1.05]                        # what makes a pale cloth black
def lent(n,**k):return {i:(n[v.split(':')[0]],v.split(':')[1]) for i,v in k.items()}
def mix(body,head,hairdo=None,**k):return {'body':body,'head':head,**({'hairdo':hairdo} if hairdo else {}),**k}
@place
def altair(M,n,out=R/'altair-one/cast'):
    """Altair, inside and out: ../altair-one, and the two pages by themselves (../altair, ../altair-street) take the same files"""
    forge(M,out/'f',{'aria':n['AriaBellini_Night'],'vera':n['VeraMoretti_Night'],'bianca':n['BiancaBeaumont_Night'],'coralie':n['CoralieHayes_Night'],'marina':n['MarinaDelphine_Night']},
          OLDW,only('idle','stand','talk','walk','run'),['glass','sway','dance','sitx','sittalk','sitglass','stool'],glass=GLASS['women'],
          spare=lent(n,W='GirlontheWalkway_Signature:body head hair',N='NaomiAkiyama_Night:body',nell='NellWhitaker_Signature:head hair',ald='MrsAldrich_Signature:head hair',hel='HeleneBeaumont_Signature:head hair',imo='Imogen_Signature:head hair',scar='ScarlettVoss_Night:hair',tess='TessMarlowe_Signature:hair'),
          mixed={'bartender':mix('W','nell','tess',sweater=BLK),
           # Vera's two friends at the bar
           'friend':mix('N','ald','W'),'friend2':mix('marina','W','scar',hair=[.55,.6,.6],sweater=[.10,.14,.42],trousers=[.06,.09,.26]),
           'ivory':mix('W','hel',sweater=[1.25,1.15,1]),'wine':mix('W','imo','nell',hair=[.4,.35,.35],sweater=[.55,.05,.12]),'slate':mix('W','ald',hair=[.35,.28,.25],sweater=[.34,.38,.5]),
           'red':mix('N','hel','tess',trousers=[5,.3,.4]),'noir':mix('N','nell','imo'),'rose':mix('marina','imo','scar',hair=[.35,.4,.4],sweater=[.8,.42,.5],trousers=[.62,.26,.30]),
           'silver':mix('W','nell','ald',hair=[.6,.4,.3]),'emerald':mix('marina','hel','scar',hair=[.3,.4,.45],sweater=[.05,.42,.25],trousers=[.04,.26,.13]),'cobalt':mix('W','imo','W',sweater=[.12,.2,.85]),
           'plum':mix('W','ald','hel',sweater=[.4,.14,.42]),'copper':mix('marina','ald','nell',sweater=[.8,.4,.2],trousers=[.12,.10,.11]),'black':mix('W','imo','tess',sweater=BLK),'gold':mix('W','nell','ald',hair=[.2,.17,.17],sweater=[1.1,.8,.4]),
           'scarlet':mix('marina','W','hel',sweater=[.75,.06,.05],trousers=[.62,.035,.03]),'dove':mix('N','imo','ald',hair=[.9,.9,1.1],trousers=[4,4,4.4]),'teal':mix('W','hel','imo',hair=[.45,.4,.4],sweater=[.06,.42,.45]),
           'midnight':mix('W','imo','hel',sweater=[.05,.08,.24]),'halter_charcoal':mix('W','ald','imo',hair=[1,1.05,1.2],sweater=[.3,.31,.36]),
           'umber':mix('W','nell','W',skin=[.42,.36,.32],sweater=[1,.95,.85]),'ink':mix('W','hel','nell',hair=[.35,.3,.3],skin=[.3,.26,.24],sweater=[.16,.17,.3])})
    forge(M,out/'m',{'grant':n['GrantSterling_Night'],'leonardo':n['LeonardoDeLuca_Night'],'conrad':n['ConradBlackwell_Signature']},
          OLDM,only('idle','stand','talk','walk','run','sit'),['glass','sittalk','sitglass','stool','dj'],glass=GLASS['men'],
          spare=lent(n,A='AlexanderHaddad_Day:body',B='TheBarman_Signature:body',L='Lyle_Signature:body',C='CyrusFarahani_Signature:body head hair',T='LowellKingsleyJr_Signature:body',D='DariusBennett_Night:body',
                     max='MaxBrandt_Signature:head hair',louis='LouisCastellane_Signature:head hair',park='ParkerYates_Signature:head hair',nico='NicoAlbrecht_Signature:head hair',dash='DashOkafor_Signature:head hair'),
          mixed={'doorman':mix('L','nico','louis',tall=1.05),'barman':mix('C','max','park',hair=[.6,.6,.6]),'valet':mix('B','louis','C',sweater=[.5,.05,.07]),'dj':mix('D','dash','C'),
           'charcoal_blazer':mix('T','park',trousers=[.12,.12,.14]),'navy_blazer':mix('T','louis','park',sweater=[.7,.85,1.7],trousers=[.12,.13,.18]),'brown_blazer':mix('T','nico',hair=[.6,.5,.4],sweater=[2,1.3,.8],trousers=[.3,.26,.22]),
           'wine_shirt':mix('A','max','louis',sweater=[.4,.03,.06],trousers=BLK),'white_shirt':mix('A','C','park',hair=[.45,.4,.4],trousers=BLK),'slate_knit':mix('C','max','C',sweater=[3,3.4,4.2])})
@place
def siberia(M,n,out=R/'siberia/cast'):
    forge(M,out/'f',{'gemma':n['GemmaLaurent_Signature'],'aria':n['AriaBellini_Night'],'girl':n['GirlontheWalkway_Signature'],'prudence':n['PrudenceWhitlock_Signature'],'scarlett':n['ScarlettVoss_Night'],'naomi':n['NaomiAkiyama_Night']},
          OLDW,only('idle','stand','talk','walk','run'),['glass','sway','dance','sitx','sitglass','stool'],glass=GLASS['women'],
          spare=lent(n,nell='NellWhitaker_Signature:body head hair',M='MarinaDelphine_Night:body',ald='MrsAldrich_Signature:head hair',hel='HeleneBeaumont_Signature:head hair',imo='Imogen_Signature:head hair',tess='TessMarlowe_Signature:hair'),
          mixed={'club_jeans':mix('nell','imo','tess'),'club_cobalt':mix('girl','ald','hel',sweater=[.10,.18,.85]),'club_violet':mix('girl','hel','ald',hair=[.5,.2,.9],sweater=[.45,.2,.8]),
           'club_red':mix('girl','nell','tess',sweater=[.8,.05,.05]),'slip_black':mix('girl','ald','scarlett',hair=[.3,.4,.4],sweater=BLK),'emerald':mix('M','hel','nell',hair=[.5,.45,.45],sweater=[.05,.42,.25],trousers=[.03,.05,.05]),
           'halter_charcoal':mix('girl','imo',hair=[1,1.05,1.2],sweater=[.3,.31,.36]),'club_umber':mix('girl','nell','tess',skin=[.36,.3,.27],sweater=[1.2,.8,.3])})
    forge(M,out/'m',{'marcus':n['Marcus_Signature'],'doorman':n['SiberiaDoorman_Signature'],'barman2':n['TheBarman_Signature'],'odell':n['OdellCrane_Signature'],'alexander':n['AlexanderHaddad_Night'],'theo':n['TheoPark_Night']},
          OLDM,only('idle','stand','talk','walk','run','sit'),['glass','sway','dance','dj'],glass=GLASS['men'],
          spare=lent(n,A='AlexanderHaddad_Day:body',dash='DashOkafor_Signature:body head hair',C='CyrusFarahani_Signature:body head hair',max='MaxBrandt_Signature:body head hair',T='LowellKingsleyJr_Signature:body',louis='LouisCastellane_Signature:head hair',park='ParkerYates_Signature:head hair',nico='NicoAlbrecht_Signature:head hair'),
          mixed={'dj':mix('dash','dash','C',sweater=[1.6,1.6,1.8]),'white_shirt':mix('A','max','louis'),'black_shirt':mix('A','C','louis',sweater=[.05,.05,.06],trousers=BLK),'plum_shirt':mix('barman2','park','nico',hair=[1.6,1.6,1.7],sweater=[.7,.16,.5]),
           'charcoal_blazer':mix('T','louis','nico',hair=[.5,.45,.4],trousers=[.12,.12,.14]),'slate_knit':mix('dash','max','park'),'ink_shirt':mix('max','nico','C'),'olive_shirt':mix('C','park','max',sweater=[2,2.6,1.6],trousers=[.8,.7,.55])})
if __name__=='__main__':
    M=sys.argv[1];n=models(M)
    for p in sys.argv[2:] or PLACES:print(p);PLACES[p](M,n)
