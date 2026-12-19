"""Packs eight CC0 surfaces (Poly Haven, ambientCG; see ../CREDITS.md) into media/walls.jpg, one 512 px square under another.
python3 src/textures.py <folder holding the downloaded texture sets>"""
import sys
from pathlib import Path
from PIL import Image
base=Path(sys.argv[1]);out=Path(__file__).resolve().parents[1]/'media'/'walls.jpg'
L=['red_brick_03','medieval_red_brick','brick_wall_001','sandstone_blocks_08','white_plaster_02','Marble016','white_sandstone_blocks_02','cobblestone_floor_08']
im=Image.new('RGB',(512,4096))
for i,n in enumerate(L):
    f=[p for p in sorted((base/n).iterdir()) if 'diff' in p.name or 'Color' in p.name][0]
    im.paste(Image.open(f).convert('RGB').resize((512,512),Image.LANCZOS),(0,512*i))
im.save(out,quality=86);print(out.stat().st_size//1024,'kB')
