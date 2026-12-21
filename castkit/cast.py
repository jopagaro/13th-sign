"""Who is where: makes the people of every place out of the cast's models.
   python3 -B castkit/cast.py <folder with the cast's .glb models> [school] [altair] ...      without a place: all of them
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
STUDENTS={'charlie':'CharlieWhitmore_Day','charlie_night':'CharlieWhitmore_Night','julian':'JulianReyes_Day','sebastian':'SebastianWalsh_Day','darius':'DariusBennett_Day','theo':'TheoPark_Day','ashby':'PrestonAshby_Signature','toby':'TobyVance_Signature','roommate':'JasperThorne_Signature',
 's04':'NicoAlbrecht_Signature','s05':'GusHolloway_Signature','s06':'FitzgeraldCarrington_Signature','s07':'WesCalloway_Signature','s08':'LowellThatcherKingsleyIII_Day','s09':'MaxBrandt_Signature','s10':'MilesFairbanks_Signature','s11':'OwenPrewitt_Signature','s12':'RhysHadley_Signature','s13':'LouisCastellane_Signature','s14':'BrooksAldrich_Day','tucker':'TuckerPruitt_Signature','elliot':'ElliotMarsh_Signature',
 # the rest of the school, and the staff
 'hollis':'HollisVanDorn_Signature','teddy':'TeddyLathrop_Signature','hugo':'HugoLindqvist_Signature','ansel':'AnselRoth_Signature','raj':'RajMalhotra_Signature','ford':'FordEllery_Signature','kip':'KipHathaway_Signature','sam':'SamDelacroix_Signature','adrian':'AdrianLeung_Signature','emmett':'EmmettRourke_Signature','pierce':'PierceLangdon_Signature','callum':'CallumDrake_Signature','felix':'FelixAmory_Signature','dash':'DashOkafor_Signature',
 'cyrus':'CyrusFarahani_Signature','henry':'HenryAbbottReese_Signature','bram':'BramKeller_Signature','parker':'ParkerYates_Signature','nate':'NateOakes_Signature','pembroke':'ArchibaldPembroke_Signature','hargreaves':'MrHargreaves_Signature','donnelly':'CoachDonnelly_Signature','benedict':'FatherBenedict_Signature','briggs':'MrBriggs_Signature'}
@place
def eli(M,n,out=R/'opening/people'):
    """the player, by day and by night, and the moves of motion.js on his skeleton: the school and every night page take these"""
    for f,l in (('e','Eli_Day'),('n','Eli_Night')):forge(M,out/'eli'/f,{'eli':n[l]},native=only('idle','walk'),key='e')
    moves(Path(M)/(n['Eli_Day']+'.glb'),json.loads((out/'eli/e.json').read_text())['looks']['eli']['tall'],out/'motion')
@place
def school(M,n,out=R/'opening/people'):
    forge(M,out/'vera/f',{'vera_uniform':n['VeraMoretti_Day']},native={**only('idle','stand','talk','walk','run'),'desk':'Idle'})
    forge(M,out/'cast/s',{k:n[v] for k,v in STUDENTS.items()},OLDM,NATIVE,['sitx','sittalk','lean'])
    forge(M,out/'cast/t',{'sinclair':n['VivienneSinclair_Signature'],'caldwell':n['MrsCaldwell_Signature'],'finch':n['MrsFinch_Signature']},OLDW,NATIVE,['sitx','sittalk'])
if __name__=='__main__':
    M=sys.argv[1];n=models(M)
    for p in sys.argv[2:] or PLACES:print(p);PLACES[p](M,n)
