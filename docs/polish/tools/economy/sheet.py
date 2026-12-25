# economy, 24 Dec: the captioned picture sheet. python3 sheet.py <shots dir> <out dir>
import sys, os
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
cells = [
 ('shop-car', "Naomi's bench: tyres, brakes, gearing, suspension change the 911's handling; bars show before and after"),
 ('ph-menu', 'The phone menu: Wallet, Races, Camera, Map, Stats (scrolls past seven rows)'),
 ('ph-p13wallet', 'Wallet: one balance for bets, purses, errands, the barman\'s water'),
 ('ph-p13book', 'The Book: every rival raced, with the purse a rematch pays'),
 ('ph-p13race', 'A race: best, rematch wins, gold/silver/bronze; Rematch or Time trial'),
 ('ph-p13stats', 'Stats: races won, medals, money, marks, photo spots, reputation'),
 ('ph-p13gallery', 'Camera: a photo of the moment, kept in the gallery'),
 ('map-open', 'The paper map, from the approved world map: roads raced, Naomi\'s, you are here'),
 ('a2-rematch-slip', 'A rematch won: the purse goes to the wallet; Enter again, Esc back'),
 ('t2-trial-slip', 'A time trial: the medal is judged at the line'),
 ('a3-play-races', 'PLAY.html: Races, for the unlocked races only (rematch, time trial)'),
 ('g0-garage', 'Every race page reads the tuning from the save (RACE_TUNE, the 911 only)'),
]
cells = [c for c in cells if os.path.exists(os.path.join(src, c[0] + '.jpg'))]
W, H, CAP = 640, 360, 44
cols = 3; rows = (len(cells) + cols - 1) // cols
sheet = Image.new('RGB', (cols * W, rows * (H + CAP)), (14, 16, 22))
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 15)
except Exception: font = ImageFont.load_default()
for i, (name, cap) in enumerate(cells):
  im = Image.open(os.path.join(src, name + '.jpg')).convert('RGB').resize((W, H))
  x, y = (i % cols) * W, (i // cols) * (H + CAP)
  sheet.paste(im, (x, y))
  words, line, lines = cap.split(), '', []
  for w in words:
    t = (line + ' ' + w).strip()
    if d.textlength(t, font=font) > W - 20: lines.append(line); line = w
    else: line = t
  lines.append(line)
  for j, l in enumerate(lines[:2]): d.text((x + 10, y + H + 5 + j * 18), l, fill=(232, 226, 210), font=font)
  im.save(os.path.join(out, name + '.jpg'), quality=84)
sheet.save(os.path.join(out, 'sheet.jpg'), quality=84)
print('sheet', len(cells))
