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
# characters (24 Dec): the moves of systems/moves13.js for the people of the school. The models' own fight clips (and sitting down, standing up, a look at the watch),
# then what they have nothing for, from castkit/ual.py (old/ual.*: a fall and getting up, a hit in the face or the gut, a shove, picking up, a reach, kneeling)
UAL=[(K/'old/ual.json',K/'old/ual.anim')]
FIGHT={'guard':'Guard','jab':'Jab','cross':'Cross','hook':'Hook','kick':'Kick','block':'Block','hit':'Hit','jump':'Jump','sitdown':'SitDown','standup':'StandUp','checktime':'CheckTime'}
TUMBLE=['fall','getup','hithead','hitgut','shove','pickup','reach','kneel','kneelup','torch']
# the clubs' people get the moves too (systems/moves13.js: fights, a shove into a hedge, a pickpocket's reach): the men the fight clips, the women the gestures and the tumble
CLUBM=FIGHT;CLUBTM=['fall','getup','hithead','hitgut','shove','pickup','reach','kneel','kneelup']
CLUBW={'checktime':'CheckTime','sitdown':'SitDown','standup':'StandUp','hit':'Hit','block':'Block'};CLUBTW=['fall','getup','hithead','hitgut','pickup','reach']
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
    forge(M,out/'cast/s',{k:n[v] for k,v in STUDENTS.items()},OLDM+UAL,{**NATIVE,**FIGHT},['sitx','sittalk','lean']+TUMBLE,spare=lent(n,TUX='Eli_BlackTie:body'),
          mixed={'fitz_tux':mix('TUX','s06'),'brooks_tux':mix('TUX','s14'),'tripp_shirt':mix('henry','s08',trousers=[.027,.037,.073],shoe=[.15,.35,.6]),'fitz_shirt':mix('henry','s06',trousers=[1.16,1.69,3.28])})
@place
def school(M,n,out=R/'opening/people'):
    forge(M,out/'vera/f',{'vera_uniform':n['VeraMoretti_Day']},native={**only('idle','stand','talk','walk','run','sit'),'desk':'Idle'})   # sit: at her desk on Monday (opening/monday.js)
    students(M,n,out)
    forge(M,out/'cast/t',{'sinclair':n['VivienneSinclair_Signature'],'caldwell':n['MrsCaldwell_Signature'],'finch':n['MrsFinch_Signature']},OLDW+UAL,{**NATIVE,'checktime':'CheckTime','sitdown':'SitDown','standup':'StandUp'},['sitx','sittalk','torch','reach','pickup'],
          # Whitcombe's girls (mischief, whitcombe/join.js) are nobody from the story: the clothes of the unused Day models (never seen in the game), the face of the girl on the walkway
          # (the one unnamed young face in the cast, the clubs' crowd face), other hair and colours each
          spare=lent(n,bB='BiancaBeaumont_Day:body',bC='CoralieHayes_Day:body',bN='NaomiAkiyama_Day:body',bA='AriaBellini_Day:body',W='GirlontheWalkway_Signature:head hair',
                     tess='TessMarlowe_Signature:hair',nell='NellWhitaker_Signature:hair',imo='Imogen_Signature:hair',pru='PrudenceWhitlock_Signature:hair',
                     ald='MrsAldrich_Signature:head',hel='HeleneBeaumont_Signature:hair'),
          mixed={'sloane':mix('bB','W','nell',hair=[.32,.26,.22],sweater=[.55,.6,.85]),'paige':mix('bC','W','tess',hair=[1.15,1.05,.9],skin=[.92,.86,.82]),
           'clem':mix('bN','W','pru',hair=[.7,.32,.2],sweater=[.85,.5,.55]),'margot':mix('bA','W','imo',hair=[.22,.18,.16],skin=[.5,.42,.37],sweater=[.4,.55,.45]),
           # decisions (25 Dec): Miss Rook is nobody from the story either (she wore Celia Thayer's face, who is Mrs. Thayer at the Beaumont dinner). Every older woman in
           # the cast is somebody named, so she is a crowd mix as the girls are: the clubs' grown-up crowd face (Mrs. Aldrich's, the clubs' crowd wear it), a dark bun
           # going grey (Hélène's hairdo, recoloured) and Mrs. Finch's long skirt and cardigan in charcoal (Finch keeps her green)
           'rook':mix('finch','ald','hel',hair=[3.4,3.4,3.6],skin=[.95,.92,.9],sweater=[.45,.43,.5],trousers=[.5,.5,.55])})     # torch: Mrs. Caldwell's and Mr. Briggs's flashlight held out
# ---- the clubs. Named people as themselves, once in a place; everybody else is put together from one person's body, another's head and a third one's hair, in colours of their own
GLASS={k:K/('old/%s.glass'%k) for k in ('men','women')}
D=.16;BLK=[D,D,D*1.05]                        # what makes a pale cloth black
def lent(n,**k):return {i:(n[v.split(':')[0]],v.split(':')[1]) for i,v in k.items()}
def mix(body,head,hairdo=None,**k):return {'body':body,'head':head,**({'hairdo':hairdo} if hairdo else {}),**k}
@place
def altair(M,n,out=R/'altair-one/cast'):
    """Altair, inside and out: ../altair-one, and the two pages by themselves (../altair, ../altair-street) take the same files"""
    forge(M,out/'f',{'aria':n['AriaBellini_Night'],'vera':n['VeraMoretti_Night'],'bianca':n['BiancaBeaumont_Night'],'coralie':n['CoralieHayes_Night'],'marina':n['MarinaDelphine_Night']},
          OLDW+UAL,{**only('idle','stand','talk','walk','run'),**CLUBW},CLUBTW+['glass','sway','dance','sitx','sittalk','sitglass','stool'],glass=GLASS['women'],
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
          OLDM+UAL,{**only('idle','stand','talk','walk','run','sit'),**CLUBM},CLUBTM+['glass','sittalk','sitglass','stool','dj'],glass=GLASS['men'],
          spare=lent(n,A='AlexanderHaddad_Day:body',B='TheBarman_Signature:body',L='Lyle_Signature:body',C='CyrusFarahani_Signature:body head hair',T='LowellKingsleyJr_Signature:body',D='DariusBennett_Night:body',
                     max='MaxBrandt_Signature:head hair',louis='LouisCastellane_Signature:head hair',park='ParkerYates_Signature:head hair',nico='NicoAlbrecht_Signature:head hair',dash='DashOkafor_Signature:head hair'),
          mixed={'doorman':mix('L','nico','louis',tall=1.05),'barman':mix('C','max','park',hair=[.6,.6,.6]),'valet':mix('B','louis','C',sweater=[.5,.05,.07]),'dj':mix('D','dash','C'),
           'charcoal_blazer':mix('T','park',trousers=[.12,.12,.14]),'navy_blazer':mix('T','louis','park',sweater=[.7,.85,1.7],trousers=[.12,.13,.18]),'brown_blazer':mix('T','nico',hair=[.6,.5,.4],sweater=[2,1.3,.8],trousers=[.3,.26,.22]),
           'wine_shirt':mix('A','max','louis',sweater=[.4,.03,.06],trousers=BLK),'white_shirt':mix('A','C','park',hair=[.45,.4,.4],trousers=BLK),'slate_knit':mix('C','max','C',sweater=[3,3.4,4.2])})
@place
def siberia(M,n,out=R/'siberia/cast'):
    forge(M,out/'f',{'gemma':n['GemmaLaurent_Signature'],'aria':n['AriaBellini_Night'],'girl':n['GirlontheWalkway_Signature'],'prudence':n['PrudenceWhitlock_Signature'],'scarlett':n['ScarlettVoss_Night'],'naomi':n['NaomiAkiyama_Night']},
          OLDW+UAL,{**only('idle','stand','talk','walk','run'),**CLUBW},CLUBTW+['glass','sway','dance','sitx','sitglass','stool'],glass=GLASS['women'],
          spare=lent(n,nell='NellWhitaker_Signature:body head hair',M='MarinaDelphine_Night:body',ald='MrsAldrich_Signature:head hair',hel='HeleneBeaumont_Signature:head hair',imo='Imogen_Signature:head hair',tess='TessMarlowe_Signature:hair'),
          mixed={'club_jeans':mix('nell','imo','tess'),'club_cobalt':mix('girl','ald','hel',sweater=[.10,.18,.85]),'club_violet':mix('girl','hel','ald',hair=[.5,.2,.9],sweater=[.45,.2,.8]),
           'club_red':mix('girl','nell','tess',sweater=[.8,.05,.05]),'slip_black':mix('girl','ald','scarlett',hair=[.3,.4,.4],sweater=BLK),'emerald':mix('M','hel','nell',hair=[.5,.45,.45],sweater=[.05,.42,.25],trousers=[.03,.05,.05]),
           'halter_charcoal':mix('girl','imo',hair=[1,1.05,1.2],sweater=[.3,.31,.36]),'club_umber':mix('girl','nell','tess',skin=[.36,.3,.27],sweater=[1.2,.8,.3])})
    forge(M,out/'m',{'marcus':n['Marcus_Signature'],'doorman':n['SiberiaDoorman_Signature'],'barman2':n['TheBarman_Signature'],'odell':n['OdellCrane_Signature'],'alexander':n['AlexanderHaddad_Night'],'theo':n['TheoPark_Night']},
          OLDM+UAL,{**only('idle','stand','talk','walk','run','sit'),**CLUBM},CLUBTM+['glass','sway','dance','dj'],glass=GLASS['men'],
          spare=lent(n,A='AlexanderHaddad_Day:body',dash='DashOkafor_Signature:body head hair',C='CyrusFarahani_Signature:body head hair',max='MaxBrandt_Signature:body head hair',T='LowellKingsleyJr_Signature:body',louis='LouisCastellane_Signature:head hair',park='ParkerYates_Signature:head hair',nico='NicoAlbrecht_Signature:head hair'),
          mixed={'dj':mix('dash','dash','C',sweater=[1.6,1.6,1.8]),'white_shirt':mix('A','max','louis'),'black_shirt':mix('A','C','louis',sweater=[.05,.05,.06],trousers=BLK),'plum_shirt':mix('barman2','park','nico',hair=[1.6,1.6,1.7],sweater=[.7,.16,.5]),
           'charcoal_blazer':mix('T','louis','nico',hair=[.5,.45,.4],trousers=[.12,.12,.14]),'slate_knit':mix('dash','max','park'),'ink_shirt':mix('max','nico','C'),'olive_shirt':mix('C','park','max',sweater=[2,2.6,1.6],trousers=[.8,.7,.55])})
# ---- the Beaumont evening (Saturday 8 PM, black tie). Things in hands are forge extras: turned glass and china made here in metres, the tray, violin and cello of the old Beaumont page
# (beaumont/media, on the old skeleton's hands, chest and hips) carried onto the new bones, Vera's own helmet out of her Helmet model. A wave is made from Idle by turning the arms
BM=R/'beaumont/media';OLD32=np.dtype([('p','<f4',3),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4),('m','u1',4)])
def unit(v):v=np.asarray(v,float);return v/np.linalg.norm(v)
def about(a,t):
    x,y,z=unit(a);c,s=np.cos(t),np.sin(t);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+s*K+(1-c)*K@K
def lathe(pr,n=18):
    """a turned thing: profile [(radius, height)] in metres, about z"""
    ph=np.linspace(0,2*np.pi,n,endpoint=False);P=np.concatenate([np.c_[r*np.cos(ph),r*np.sin(ph),np.full(n,z)] for r,z in pr]);T=[]
    for i in range(len(pr)-1):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;T+=[[a,b,a+n],[b,b+n,a+n]]
    return P,np.array(T)
def cube(lo,hi):
    P=np.array([[x,y,z] for x in (lo[0],hi[0]) for y in (lo[1],hi[1]) for z in (lo[2],hi[2])],float)
    return P,np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[1,5,7],[1,7,3],[0,2,6],[0,6,4]])
def wedge(r,ang,z0,z1,n=7):
    """a slice of a round cake: apex at the origin, pointing along -x"""
    a=np.linspace(-ang/2,ang/2,n);ring=np.r_[[[0,0]],np.c_[-r*np.cos(a),r*np.sin(a)]];m=len(ring);P=np.r_[np.c_[ring,np.full(m,z0)],np.c_[ring,np.full(m,z1)]];T=[]
    for i in range(m):j=(i+1)%m;T+=[[i,j,m+j],[i,m+j,m+i]]
    for i in range(1,m-1):T+=[[0,i+1,i],[m,m+i,m+i+1]]
    return P,np.array(T)
def pc(PT,C,gloss=.3,part=0):return dict(P=PT[0],T=PT[1],C=C,gloss=gloss,part=part)
CRYSTAL,FIZZ,ALE,ICE,SILVER=(.56,.60,.64),(.80,.60,.20),(.62,.34,.07),(.80,.86,.90),(.66,.66,.68)
def flute():
    """a champagne flute, 21 cm: foot and stem at the origin's height, the bowl pale gold to the line, clear above"""
    return [pc(lathe([(0,0),(.032,0),(.031,.003),(.008,.006),(.0034,.012),(.0032,.072),(.006,.081),(.0001,.081)]),CRYSTAL,.9,2),
            pc(lathe([(.006,.081),(.014,.092),(.0195,.115),(.0215,.15),(.0218,.172)]),FIZZ,.6),pc(lathe([(0,.172),(.0218,.172)]),FIZZ,.6),
            pc(lathe([(.0218,.172),(.0222,.19),(.0218,.208),(.0205,.208),(.0206,.172)]),CRYSTAL,.9,2)]
def tumbler():
    """a highball of ginger ale with ice, 13.5 cm: straight, wide, no stem, amber to the line, three cubes in it"""
    o=[pc(lathe([(0,0),(.031,0),(.032,.004),(.0325,.105)]),ALE,.6),pc(lathe([(0,.105),(.0325,.105)]),ALE,.5),pc(lathe([(.0325,.105),(.0335,.135),(.0312,.135),(.0305,.105)]),CRYSTAL,.9,2)]
    for x,y,z,s in ((-.012,.008,.112,.019),(.011,.006,.108,.018),(.0,-.013,.11,.017)):o.append(pc(cube((x-s/2,y-s/2,z-s/2),(x+s/2,y+s/2,z+s/2)),ICE,.9,2))
    return o
def plate():
    """a small plate (19 cm), a slice of cake and a fork, the plate's foot at the origin"""
    o=[pc(lathe([(0,.002),(.05,.002),(.075,.008),(.093,.015),(.095,.017),(.0905,.0172),(.07,.011),(.05,.0055),(0,.0055)],24),(.86,.86,.83),.5),pc(lathe([(.0885,.0168),(.0935,.0175)],24),(.70,.48,.13),.8,2)]
    for z0,z1,c in ((.0055,.024,(.86,.66,.36)),(.024,.029,(.62,.08,.10)),(.029,.046,(.86,.66,.36)),(.046,.054,(.92,.90,.85))):P,T=wedge(.075,.75,z0,z1);o.append(pc((P+[.035,-.01,0],T),c,.25))
    o.append(pc(cube((-.06,.035,.0056),(.06,.046,.0085)),SILVER,.9,2))
    for k in range(4):o.append(pc(cube((.06,.0355+k*.003,.0056),(.085,.0375+k*.003,.008)),SILVER,.9,2))
    return o
def hand_at(rig,M,d='R'):
    """where a hand is in one frame: wrist, fingers (F), towards the thumb (A), out of the palm (palm)"""
    p=rig.p;h=rig.i['Hand.'+d];G=M[h,:,:3];w=G@p[h]+M[h,:,3];F=unit(np.mean([p[rig.i[q+'.'+d]] for q in ('Index','Middle','Ring','Little')],0)-p[h]);A=unit(p[rig.i['Index.'+d]]-p[rig.i['Little.'+d]]);A=unit(A-F*(A@F))
    B=np.cross(F,A)*(-1 if d=='R' else 1);return dict(w=w,F=G@F,A=G@A,palm=G@B,len=np.linalg.norm(p[rig.i['Middle.'+d]]-p[h]))
def hold(rig,M,bone,pieces,R,O,k=None):
    """pieces made in metres put into the world of one frame (M: its matrices), turned by R and moved to O, and taken back to the bone at rest"""
    j=rig.i[bone];G=M[j,:,:3];t=M[j,:,3];return [dict(d,P=((d['P']*(k or rig.k))@R.T+O-t)@G,bone=bone) for d in pieces]
def upright(rig,posed,clip,frame):
    """a held thing stands up in the world in that frame of the clip"""
    M=posed(clip)[frame];h=hand_at(rig,M);z=np.array([0,0,1.]);x=unit(h['palm']-z*(h['palm']@z));return M,h,np.stack([x,np.cross(z,x),z],1)
def glassy(make,r,grip,clip='glass',frame=12):
    """a glass in the right hand: its own height `grip` (m) in the middle of the hand, its side against the palm (a hand that hangs by the leg: held in the fingers, a little forward)"""
    def f(rig,posed):
        M,h,R=upright(rig,posed,clip,frame);s=h['palm'] if clip!='idle' else unit(h['palm']*.45+h['A']);O=h['w']+h['F']*h['len']*.55+s*(r+.012)*rig.k-R[:,2]*grip*rig.k;return hold(rig,M,'Hand.R',make(),R,O)
    return f
def plated(clip='glass',frame=12):
    """the plate in the right hand, held at its rim between thumb and fingers"""
    def f(rig,posed):
        M,h,R=upright(rig,posed,clip,frame);c=unit(h['palm']-R[:,2]*(h['palm']@R[:,2]))
        if clip=='idle':c=unit(h['A']-R[:,2]*(h['A']@R[:,2]))       # a hand that hangs: the plate goes out in front
        O=h['w']+h['F']*h['len']*.55+c*.08*rig.k-R[:,2]*.012*rig.k;R=np.stack([c,np.cross(R[:,2],c),R[:,2]],1);return hold(rig,M,'Hand.R',plate(),R,O)
    return f
HELD_C={14:((.25,.08,.024),.5,0),15:((.014,.013,.013),.3,0),16:((.42,.27,.13),.3,0),17:((.55,.52,.46),.2,0),18:(SILVER,.8,2),19:(CRYSTAL,.9,2),20:(FIZZ,.5,0)}   # the old page's materials: varnish, ebony, maple, strings, silver, crystal, champagne
OLDTO={'hand_r':'Hand.R','spine_03':'Chest','pelvis':'Hips'}
def old_held(js,what,bone=None,flutes=None,fit=None):
    """a thing the old Beaumont people held, on the old skeleton's bone, taken onto the new one where that bone's joint is; flutes: which three of the tray's seven to keep; fit: see below"""
    def f(rig,posed):
        I=json.loads(Path(js).read_text());b=Path(str(js)[:-5]+'.bin').read_bytes();V=np.frombuffer(b,OLD32,I['verts']);ix=np.frombuffer(b,'<u4',I['totalIndices'],I['verts']*32)
        a,c=I['held'][what];t=ix[a:a+c].reshape(-1,3);W=np.fromfile(str(js)[:-5]+'.anim','<f4').reshape(-1,I['bones'],3,4)[:,:42].astype(float);pv=pivots(W);bj=V['j'][t[:,0],0];mt=V['m'][t[:,0],0]
        if flutes:
            P=V['p'].astype(float);s=P[np.unique(t[mt==18])];o=s.mean(0);e=np.linalg.svd(s-o)[2];q=(P[t].mean(1)-o)@e[:2].T;r=np.hypot(*q.T);an=np.arctan2(q[:,1],q[:,0]);out=(mt>18)&(r>.5*r[mt>18].max())
            sec=np.round((an-an[out][0])/(np.pi/3)).astype(int)%6;t=t[(mt==18)|(out&np.isin(sec,flutes))];bj=V['j'][t[:,0],0];mt=V['m'][t[:,0],0]
        o=[]
        for j,m in sorted(set(zip(bj.tolist(),mt.tolist()))):
            nb=OLDTO[OB[j]]
            if bone and nb!=bone:continue
            tt=t[(bj==j)&(mt==m)];u,inv=np.unique(tt,return_inverse=True);C,g,pt=HELD_C[m];P=V['p'][u].astype(float)
            if fit:              # under the chin and in the left hand: placed in the first frame of the clip so that it lies from the head towards the left hand as it did on the old body
                a0=I['clips'][fit][0];Wo=W[a0];X=P@Wo[j,:,:3].T+Wo[j,:,3];at=lambda M_,q,b:M_[b,:,:3]@q+M_[b,:,3];oh,ol=at(Wo,pv[OI['Head']],OI['Head']),at(Wo,pv[OI['hand_l']],OI['hand_l'])
                Mn=posed(fit)[0];nh,nl=at(Mn,rig.p[rig.i['Head']],rig.i['Head']),at(Mn,rig.p[rig.i['Hand.L']],rig.i['Hand.L']);X=(X-oh)@swing(ol-oh,nl-nh).T+nh;o.append(dict(P=(X-Mn[rig.i[nb],:,3])@Mn[rig.i[nb],:,:3],T=inv.reshape(-1,3),C=C,gloss=g,part=pt,bone=nb));continue
            o.append(dict(P=(P-pv[j])@rig.A[rig.i[nb]]+rig.p[rig.i[nb]],T=inv.reshape(-1,3),C=C,gloss=g,part=pt,bone=nb))
        return o
    return f
def vera_helmet(M):
    """Vera's helmet, out of her Helmet model: shell, stripes, visor and hardware (what hangs on the head and nothing of her), lightened a little; metres, the model's own axes"""
    g=Glb(Path(M)/(models(M)['VeraMoretti_Helmet']+'.glb'));hd=[g.jn.index(x) for x in g.jn if re.match('Head|Visor|Jaw',x)];P0=[];T0=[];C0=[];off=0
    for p in g.g['meshes'][0]['primitives']:
        a=p['attributes'];m=g.g['materials'][p['material']]
        if m['name'] in ('Portrait','Trouser ink','Cloth rider'):continue
        W=g.acc(a['WEIGHTS_0']);J=g.acc(a['JOINTS_0']).astype(int);on=np.where(np.isin(J,hd),W,0).sum(1)/W.sum(1)>.99;t=g.acc(p['indices'])[:,0].astype(int).reshape(-1,3);t=t[on[t].all(1)]
        if not len(t):continue
        u,inv=np.unique(t,return_inverse=True);f=np.array(m['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1,1])[:3]);col=g.acc(a['COLOR_0'])[:,:3].astype(float)*f if 'COLOR_0' in a else np.tile(f,(len(W),1))
        P0.append(g.acc(a['POSITION'])[u].astype(float));C0.append(col[u]);T0.append(inv.reshape(-1,3)+off);off+=len(u)
    P=np.concatenate(P0)@AX.T;C=np.concatenate(C0);T=np.concatenate(T0)
    # lighter (about 3300 triangles): vertices within a centimetre of one colour become one, whichever way they face
    q=np.round(srgb(np.clip(C,0,1))*31).astype(int);g_=q[:,0]*1024+q[:,1]*32+q[:,2]
    T=lighter(P,np.zeros_like(P),np.zeros((len(P),2)),g_,T,np.full(len(P),.01),1.);u,inv=np.unique(T,return_inverse=True)
    tall=float(g.rest[g.jn.index('Head')][1]/HEAD_AT);return P[u],inv.reshape(-1,3),C[u],1/(SC*tall)
def helmets(M):
    P,T,C,k=vera_helmet(M);lo,hi=P.min(0),P.max(0)
    def rest(rig,posed):                  # standing on its rim at the model's origin, on the floor; drawn with any pose's Root, or none
        return [dict(P=(P-[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]])*k+[CX,0,FLOOR],T=T,C=C,gloss=.7,part=2,bone='Root')]
    def carried(rig,posed):               # by the chin bar in the right hand, hanging below it, the face opening to the leg
        Mx=posed('idle')[0];h=hand_at(rig,Mx);chin=P[(P[:,1]<lo[1]+.035)&(P[:,2]<lo[2]+.06)].mean(0);c=(lo+hi)/2;d=unit(c-chin);fw=unit([0,-1.,0]-d*(d@[0,-1.,0]))
        E=np.stack([d,fw,np.cross(d,fw)],1);w1=np.array([0,0,-1.]);w2=unit(h['palm']-w1*(h['palm']@w1));Wb=np.stack([w1,w2,np.cross(w1,w2)],1);R=Wb@E.T
        O=h['w']+h['F']*h['len']*.6+h['palm']*.012*rig.k-R@chin*k;return hold(rig,Mx,'Hand.R',[dict(P=P/rig.k*k,T=T,C=C,gloss=.7,part=2)],R,O)
    return rest,carried
def waving(both=False,T=1.2,fps=30):
    """a wave made from the first frame of Idle: the right arm (both: both arms, high) raised, the forearm swinging twice a loop, the palm to the front"""
    def f(rig,posed):
        M0=posed('idle')[0];p=rig.p;I=rig.i;n=int(round(T*fps));kids={}
        for j in range(len(p)):
            q=j
            while q>=0:kids.setdefault(q,[]).append(j);q=rig.par[q]
        out=[]
        for fr in range(n):
            s=np.sin(2*np.pi*2*fr/n);G=M0[:,:,:3].copy();X=np.einsum('jab,jb->ja',G,p)+M0[:,:,3]
            def turn(j,Rm,at=None):
                o=X[j] if at is None else at
                for q in kids[j]:G[q]=Rm@G[q];X[q]=o+Rm@(X[q]-o)
            for d,sg in ((('R',-1),('L',1)) if both else (('R',-1),)):
                up=unit([sg*.45,-.18,.88]) if both else unit([sg*.8,-.3,.5]);fo=unit([sg*.12+.42*s,-.12,1]) if both else unit([sg*.05+.42*s,-.2,1])
                u,fa,h=I['UpperArm.'+d],I['Forearm.'+d],I['Hand.'+d];turn(u,swing(X[fa]-X[u],up));turn(fa,swing(X[h]-X[fa],fo))
                kn=np.mean([X[I[q+'.'+d]] for q in ('Index','Middle','Ring','Little')],0);turn(h,swing(kn-X[h],unit(fo+[.12*s,0,0])))
                hd=hand_at(rig,np.concatenate([G,(X-np.einsum('jab,jb->ja',G,p))[...,None]],-1),d);ax=unit(X[h]-X[fa]);pl=hd['palm']-ax*(hd['palm']@ax);want=np.array([0,-1.,0])-ax*(-ax[1])
                ang=np.arctan2(np.cross(pl,want)@ax,pl@want);turn(fa,about(ax,ang))
            out.append(np.concatenate([G,(X-np.einsum('jab,jb->ja',G,p))[...,None]],-1))
        return np.array(out),T
    return f
def onto_seat(model,clip,seat=(.172,.322),fps=30):
    """SitDown or StandUp of the model's own, brought onto the game's chairs as forge does with Seated (whose hips it ends or starts in): the lower the hips go, the more they move to the seat; the shoes stay"""
    def f(rig,posed):
        g=Glb(model);T=max(g.acc(q['input']).max() for q in g.ani[clip]['samplers']);k=max(8,int(round(T*fps)));A=rig.native(g.skin(clip,k)[0]);G=A[...,:3].copy();X=np.einsum('fjab,jb->fja',G,rig.p)+A[...,3];I=rig.i
        hip=(X[:,I['Thigh.L']]+X[:,I['Thigh.R']])/2;lo=int(hip[:,2].argmin());top=hip[:,2].max();d=np.array([0,seat[0]-hip[lo,1],seat[1]-hip[lo,2]])
        for fr in range(k):
            w=np.clip((top-hip[fr,2])/(top-hip[lo,2]),0,1);w=w*w*(3-2*w);to={q:X[fr,I['Foot.'+q]]+[0,d[1]*w,0] for q in 'LR'};X[fr]+=d*w
            for q in 'LR':rig.reach(G[fr],X[fr],'Thigh.'+q,'Shin.'+q,'Foot.'+q,to[q])
        X[:,I['Root']]=rig.p[I['Root']];return np.concatenate([G,(X-np.einsum('fjab,jb->fja',G,rig.p))[...,None]],-1),T
    return f
BEAU_W={'idle':'Idle','stand':'Idle','talk':'Speak','walk':'Walk','run':'Jog','sit':'Seated','check':'CheckTime'}
def beau_made(M,n,first):
    g=Path(M)/(n[first]+'.glb');return {'sitdown':onto_seat(g,'SitDown'),'standup':onto_seat(g,'StandUp'),'wave':waving(),'wave2':waving(True)}
@place
def beaumont(M,n,out=R/'beaumont/cast'):
    """the Beaumonts' black-tie dinner: f the women, m the men, e Eli in his black tie (as opening/people/eli/x, with a tumbler and a plate, the slow dance and sittalk).
    Things in hands (look.extras): flute, tumbler, plate (right hand), tray (waiters, with the tray clips), violin + vbow, cello + cbow (the quartet's clips), helmet (Vera's, by the chin bar), helmet_rest (on its rim, at the origin)"""
    hr,hc=helmets(M);INK=[.045,.045,.05]
    forge(M,out/'f',{k:n[v] for k,v in {'bianca':'BiancaBeaumont_Night','vera':'VeraMoretti_Night','aria':'AriaBellini_Night','gemma':'GemmaLaurent_Signature','coralie':'CoralieHayes_Night','marina':'MarinaDelphine_Night',
              'helene':'HeleneBeaumont_Signature','odette':'GreatauntOdette_Signature','aldrich':'MrsAldrich_Signature','thayer':'CeliaThayer_Signature'}.items()},
          OLDW+[(BM/'f.json',BM/'f.anim')]+UAL,{**BEAU_W,**CLUBW},CLUBTW+['glass','sitx','sittalk','sitglass','slow','violin'],key='f',made=beau_made(M,n,'BiancaBeaumont_Night'),
          extras={'flute':glassy(flute,.022,.05),'tumbler':glassy(tumbler,.033,.06),'plate':plated(),'violin':old_held(BM/'f.json','violin','Chest',fit='violin'),'vbow':old_held(BM/'f.json','violin','Hand.R'),'helmet':hc,'helmet_rest':hr},
          spare=lent(n,_W='GirlontheWalkway_Signature:head hair',_imo='Imogen_Signature:head hair',_nell='NellWhitaker_Signature:head hair',_prud='PrudenceWhitlock_Signature:head hair',_nao='NaomiAkiyama_Night:hair'),
          mixed={'vera_dress':mix('helene','vera',trousers=[.5,.5,.45]),     # Vera in a black dress (Mrs Beaumont's lace and long skirt, the skirt made black): her own head, ponytail and height
           
           # the other guests: long gowns of three bodies in colours of their own, four faces that are nobody in the story, with the hair of another; the quartet's two women in black, top and trousers
           'gown_wine':mix('marina','_W','_nao',hair=[.8,.45,.35],sweater=[1.1,.07,.15],trousers=[1.1,.07,.15]),'gown_black':mix('bianca','_imo','_nell',hair=[.45,.38,.35],sweater=INK,trousers=INK),
           'gown_emerald':mix('marina','_nell','_W',sweater=[.1,.8,.45],trousers=[.1,.8,.45]),'gown_navy':mix('odette','_prud','aldrich',hair=[.5,.42,.35],sweater=[.12,.2,.75],trousers=[.12,.2,.75]),
           'gown_rose':mix('bianca','_W','_nao',sweater=[1.05,.62,.66],trousers=[1.05,.62,.66]),'gown_silver':mix('marina','_imo','_prud',hair=[.9,.9,1.1]),
           'gown_gold':mix('bianca','_nell','_imo',hair=[.35,.3,.28],sweater=[1.05,.78,.4],trousers=[1.05,.78,.4]),'gown_lace':mix('helene','_prud','coralie',hair=[.6,.4,.3]),
           'gown_plum':mix('odette','_W','_nell',skin=[.45,.38,.34],sweater=[.55,.2,.6],trousers=[.55,.2,.6]),'gown_ivory':mix('marina','_imo','marina',skin=[.36,.3,.27],sweater=[1.35,1.25,1.05],trousers=[1.35,1.25,1.05]),
           'quartet_f1':mix('gemma','_nell','_nao',sweater=INK),'quartet_f2':mix('gemma','_prud','_imo',hair=[.4,.33,.3],sweater=INK)})
    TUX=lambda head,hairdo=None,**k:mix('_tux',head,hairdo,**k);WHITE=[1.25,1.25,1.4]
    forge(M,out/'m',{'grant':n['GrantSterling_Night'],'lyle':n['Lyle_Signature']},
          OLDM+[(BM/'m.json',BM/'m.anim')]+UAL,{**BEAU_W,**CLUBM},CLUBTM+['glass','sitx','sittalk','sitglass','slow','tray','traywalk','violin','cello'],key='m',made=beau_made(M,n,'GrantSterling_Night'),
          extras={'flute':glassy(flute,.022,.05),'tumbler':glassy(tumbler,.033,.06),'tray':old_held(BM/'m.json','tray',flutes=(0,2,4)),'violin':old_held(BM/'m.json','violin','Chest',fit='violin'),'vbow':old_held(BM/'m.json','violin','Hand.R'),
                  'cello':old_held(BM/'m.json','cello','Hips'),'cbow':old_held(BM/'m.json','cello','Hand.R')},
          spare=lent(n,_tux='Eli_BlackTie:body',_leo='LeonardoDeLuca_Night:body',_kj='LowellKingsleyJr_Signature:body head hair',_tripp='LowellThatcherKingsleyIII_Night:head hair',_brooks='BrooksAldrich_Night:head hair',
                     _alex='AlexanderHaddad_Night:head hair',_phil='PhilippeBeaumont_Signature:head hair',_walsh='MrWalsh_Signature:head hair',_mor='MrMoretti_Signature:head hair',_pem='ArchibaldPembroke_Signature:head hair',
                     _fitz='FitzgeraldCarrington_Signature:head hair',_barman='TheBarman_Signature:head hair',_odell='OdellCrane_Signature:head hair',_callum='CallumDrake_Signature:head hair',_adrian='AdrianLeung_Signature:head hair',
                     _louis='LouisCastellane_Signature:head hair',_hugo='HugoLindqvist_Signature:head hair'),
          # everybody in Eli's dinner jacket with his own head, hair and height; Grant in his own (it is one), Lyle in his tails, Fitz in grey (Eli has his tux), the waiters in white mess jackets
          mixed={'tripp':TUX('_tripp'),'brooks':TUX('_brooks'),'alexander':TUX('_alex'),'philippe':TUX('_phil'),'kingsley':TUX('_kj'),'walsh':TUX('_walsh'),'moretti':TUX('_mor'),'pembroke':TUX('_pem'),
           'fitz':mix('_kj','_fitz',sweater=[3.2,3.0,2.6],trousers=[.26,.34,.55]),
           'waiter1':mix('_leo','_barman',sweater=WHITE),'waiter2':mix('_leo','_odell',sweater=WHITE),'waiter3':mix('_leo','_adrian','_callum',hair=[.4,.35,.33],sweater=WHITE),
           # the other men: six faces that are nobody in the story, each with his own hair and with another's
           'dj_1':TUX('_louis'),'dj_2':TUX('_callum'),'dj_3':TUX('_hugo'),'dj_4':TUX('_adrian'),'dj_5':TUX('_louis','_hugo',hair=[.45,.38,.33]),'dj_6':TUX('_callum','_louis',hair=[1.6,1.4,1.2]),
           'dj_7':TUX('_odell','_adrian',hair=[.8,.8,.85]),'dj_8':TUX('_barman','_louis',hair=[.5,.45,.45]),'quartet_m1':TUX('_hugo','_callum',hair=[.55,.5,.5]),'quartet_m2':TUX('_adrian','_louis',hair=[1.3,1.1,.9])})
    forge(M,out/'e',{'eli':n['Eli_BlackTie']},OLDM+[(BM/'m.json',BM/'m.anim')],only('idle','walk'),['slow','sittalk'],key='e',
          extras={'tumbler':glassy(tumbler,.033,.06,'idle',0),'plate':plated('idle',0)})
    for s in 'fm':                          # how far one cycle of the waiters' walk with the tray carries, as for walk and run
        I=json.loads((out/(s+'.json')).read_text())
        if 'traywalk' in I['clips']:
            g=Glb(Path(M)/(n['GrantSterling_Night']+'.glb'));rig=Rig(g,float(g.rest[g.jn.index('Head')][1]/HEAD_AT));I['dist']['traywalk']=round(stride(rig,[np.fromfile(out/(s+'.anim'),'<f4').reshape(-1,I['bones'],3,4)],I['clips'],'traywalk'),3);(out/(s+'.json')).write_text(json.dumps(I,separators=(',',':')))
# ---- Elysium (Sunday 8 PM, Bianca's birthday): everybody in their own evening clothes, the Night looks; f the women, m the men, e Eli in his own: what he put on for Conrad (eli-look: Eli_Day, as all Sunday on the roads; writing/sunday/README.md)
@place
def elysium(M,n,out=R/'elysium/cast'):
    """../elysium: the friends, the twelve, the Regents, Imogen at the curtain, Nell, the valet and the staff. Extras: tumbler, flute, plate (standing), knee (a plate held on the knee, seated)"""
    W_=dict(old=OLDW+[(BM/'f.json',BM/'f.anim')]);M_=dict(old=OLDM+[(BM/'m.json',BM/'m.anim')])
    def water():                     # Vera's glass: she rides at seven. The tumbler with water in it, clear, and the ice
        return [dict(d,C=(.70,.80,.84) if d['C']==ALE else d['C']) for d in tumbler()]
    forge(M,out/'f',{k:n[v] for k,v in {'vera':'VeraMoretti_Night','bianca':'BiancaBeaumont_Night','aria':'AriaBellini_Night','scarlett':'ScarlettVoss_Night','coralie':'CoralieHayes_Night','gemma':'GemmaLaurent_Signature',
              'naomi':'NaomiAkiyama_Night','marina':'MarinaDelphine_Night','nell':'NellWhitaker_Signature','imogen':'Imogen_Signature'}.items()},
          W_['old']+UAL,{**BEAU_W,**CLUBW},CLUBTW+['glass','sitx','sittalk','sitglass','sway'],key='f',made=beau_made(M,n,'BiancaBeaumont_Night'),
          extras={'flute':glassy(flute,.022,.05),'tumbler':glassy(tumbler,.033,.06),'water':glassy(water,.033,.06),'plate':plated(),'knee':plated('sit',0)},
          spare=lent(n,W='GirlontheWalkway_Signature:body head hair',ald='MrsAldrich_Signature:head hair',hel='HeleneBeaumont_Signature:head hair',tess='TessMarlowe_Signature:hair',prud='PrudenceWhitlock_Signature:head hair'),
          mixed={'g_ivory':mix('W','hel','tess',sweater=[1.25,1.15,1]),'g_slate':mix('W','ald',hair=[.35,.28,.25],sweater=[.34,.38,.5]),'g_black':mix('W','prud','tess',sweater=BLK),
                 'g_teal':mix('marina','hel','W',hair=[.45,.4,.4],sweater=[.06,.42,.45],trousers=[.04,.26,.28]),'g_rose':mix('marina','prud','ald',hair=[.35,.4,.4],sweater=[.8,.42,.5],trousers=[.62,.26,.30])})
    WHITE=[1.25,1.25,1.4]
    forge(M,out/'m',{k:n[v] for k,v in {'charlie':'CharlieWhitmore_Night','julian':'JulianReyes_Night','sebastian':'SebastianWalsh_Night','darius':'DariusBennett_Night','theo':'TheoPark_Night',
              'grant':'GrantSterling_Night','leonardo':'LeonardoDeLuca_Night','alexander':'AlexanderHaddad_Night','conrad':'ConradBlackwell_Signature','tripp':'LowellThatcherKingsleyIII_Night',
              'brooks':'BrooksAldrich_Night','hollis':'HollisVanDorn_Signature','fitz':'FitzgeraldCarrington_Signature','elliot':'ElliotMarsh_Signature'}.items()},
          M_['old']+UAL,{**BEAU_W,**CLUBM},CLUBTM+['glass','sitx','sittalk','sitglass','sway','tray','traywalk'],key='m',made=beau_made(M,n,'GrantSterling_Night'),
          extras={'flute':glassy(flute,.022,.05),'tumbler':glassy(tumbler,.033,.06),'plate':plated(),'knee':plated('sit',0),'tray':old_held(BM/'m.json','tray',flutes=(0,2,4))},
          spare=lent(n,_leo='LeonardoDeLuca_Day:body',B='TheBarman_Signature:body head hair',L='Lyle_Signature:body',T='LowellKingsleyJr_Signature:body',A='AlexanderHaddad_Day:body',
                     _odell='OdellCrane_Signature:head hair',_louis='LouisCastellane_Signature:head hair',_nico='NicoAlbrecht_Signature:head hair',_park='ParkerYates_Signature:head hair',_max='MaxBrandt_Signature:head hair',_adrian='AdrianLeung_Signature:head hair'),
          mixed={'valet':mix('B','_louis','_nico',sweater=[.5,.05,.07]),'waiter1':mix('_leo','B',sweater=WHITE),'waiter2':mix('_leo','_odell',sweater=WHITE),
                 'm_navy':mix('T','_louis','_park',sweater=[.7,.85,1.7],trousers=[.12,.13,.18]),'m_white':mix('A','_adrian','_park',hair=[.45,.4,.4],trousers=BLK),'m_charcoal':mix('T','_max',trousers=[.12,.12,.14])})
    forge(M,out/'e',{'eli':n['Eli_Day']},OLDM+[(BM/'m.json',BM/'m.anim')],only('idle','walk'),['sittalk'],key='e',
          extras={'tumbler':glassy(tumbler,.033,.06,'idle',0),'plate':plated('idle',0)})
    I=json.loads((out/'m.json').read_text())          # how far one cycle of the waiters' walk with the tray carries
    if 'traywalk' in I['clips']:
        g=Glb(Path(M)/(n['GrantSterling_Night']+'.glb'));rig=Rig(g,float(g.rest[g.jn.index('Head')][1]/HEAD_AT));I['dist']['traywalk']=round(stride(rig,[np.fromfile(out/'m.anim','<f4').reshape(-1,I['bones'],3,4)],I['clips'],'traywalk'),3);(out/'m.json').write_text(json.dumps(I,separators=(',',':')))
# ---- the observatory (Sunday 11 PM to 2 AM, Pisces): Marina in her own evening clothes (as at Elysium), and Eli in his own (Eli_Day, as at Elysium); nobody else is there
@place
def observatory(M,n,out=R/'observatory/cast'):
    """../observatory: f Marina alone, e Eli. Things in hands are made on the page (the sandwich, the chart)"""
    forge(M,out/'f',{'marina':n['MarinaDelphine_Night']},OLDW+[(BM/'f.json',BM/'f.anim')],BEAU_W,['sitx','sittalk'],key='f',made=beau_made(M,n,'MarinaDelphine_Night'))
    forge(M,out/'e',{'eli':n['Eli_Day']},OLDM+[(BM/'m.json',BM/'m.anim')],only('idle','walk'),['sittalk'],key='e')
if __name__=='__main__':
    M=sys.argv[1];n=models(M)
    for p in sys.argv[2:] or PLACES:print(p);PLACES[p](M,n)
