# Blender 3.6 --background --factory-startup --disable-autoexec --python build.py -- aria [outfolder]
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));os.chdir(HERE)
_a=sys.argv[sys.argv.index('--')+1:]
for _s in ['core','kit',_a[0]]:exec(compile(open(os.path.join(HERE,_s+'.py')).read(),_s+'.py','exec'))
export_car(NAME,META,Path(_a[1]) if len(_a)>1 else None)
