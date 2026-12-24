"""motion-hood: run castkit/race.py's people into another folder:  python3 -B castrun.py <models> <out> name..."""
import sys;from pathlib import Path
R=Path(__file__).resolve().parents[4];sys.path.insert(0,str(R/'castkit'))
import race
race.MODELS=Path(sys.argv[1]);race.OUT=Path(sys.argv[2]);race.OUT.mkdir(parents=True,exist_ok=True)
for n in sys.argv[3:]:race.PEOPLE[n]()
