# python3 docs/polish/tools/mischief/sheet.py  → docs/polish/shots/mischief/sheet.jpg (a captioned contact sheet of the headless runs)
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont
D = pathlib.Path(__file__).resolve().parents[2] / 'shots' / 'mischief'
PICK = [
    ('fight-hair', 'Fight: T on Fitz first ("the hair"); his line is play-design\'s'),
    ('fight-crowd', 'Fight: F punch, the crowd gathers; composure bars at the top'),
    ('fight-down', 'Fight: the pratfall; E humiliate is offered'),
    ('fight-humiliate', 'Fight over (E: into the hedge); Fitz up again, the crowd goes'),
    ('staff-running', 'Caught: Coach Donnelly runs over ("Laps.", no demerit)'),
    ('prank-got', 'Prank: Theo\'s itching powder from under the porch bench'),
    ('prank-plant', 'Prank: hold E at Fitz\'s blazer while he isn\'t looking'),
    ('prank-scratch', 'Prank: the chain: he puts it on and scratches'),
    ('stink-cloud', 'Prank: G throws the stink bomb at the chapel door'),
    ('stink-benedict', 'Prank: Father Benedict comes out ("Brimstone.")'),
    ('pickpocket-lifting', 'Steal: Cyrus from behind, between glances (hold E)'),
    ('pickpocket-got', 'Steal: his money clip, $60'),
    ('prefect-caught', 'Caught by a prefect (Ashby, moved for the test): a demerit'),
    ('girlshouse-hedge', 'Whitcombe, 2 AM: crouched along the yew hedge'),
    ('girlshouse-rook', 'Miss Rook\'s round with her lantern; the eye HUD'),
    ('girlshouse-door', 'Delivered: the narrated No. 12 beat played; back to North Hall'),
    ('caught-seen', 'Walked into Miss Rook\'s lantern: caught'),
    ('caught-rook', 'Miss Rook: "North Hall is that way."'),
]
# round 2 (python3 docs/polish/tools/mischief/sheet.py r2 → sheet-r2.jpg): every free-time window
R2 = [
    ('friday-kip', 'Friday 3:50: Kip\'s stopwatch, from behind (five minutes)'),
    ('friday-rhys', 'Rhys on the north-west bench: a whoopee cushion, $3'),
    ('friday-rail', 'Carrow\'s door: reach in, itching powder in Fitz\'s blazer'),
    ('inside-took', 'Athletic Building: the Regents Cup out of the case (E spot)'),
    ('inside-shown', 'North Hall\'s common room: the Cup on the mantel'),
    ('girlshouse-hedge', 'Friday 9:35 PM, house time: along the yew hedge'),
    ('girlshouse-rook', 'Miss Rook\'s round, in her own look now'),
    ('rook-look', 'Miss Rook (the cast\'s Celia Thayer model): needs a yes'),
    ('caught-rook', 'Caught by Miss Rook: a demerit, back to North Hall'),
    ('card-planted', 'Saturday dusk: Theo\'s card under the M6\'s wiper'),
    ('card-snapped', 'Photo spot #2: the M6 with the card; Theo texts back'),
    ('detention-start', '3 demerits on Friday: Saturday detention, 20 minutes'),
    ('prank-plant', 'Saturday: Fitz\'s blazer on Carrow\'s rail'),
    ('stink-benedict', 'The chapel door: Father Benedict ("Brimstone.")'),
    ('fight-down', 'Fights as round 1 (Fitz: the pratfall, E humiliate)'),
]
# round 3 (python3 docs/polish/tools/mischief/sheet.py r3 → sheet-r3.jpg): Whitcombe gone into, no cut
R3 = [
    ('girlshouse-foot', 'North gable: the new iron fire escape, from its foot'),
    ('girlshouse-landing', 'The landing at the first floor: E climb in at the window'),
    ('girlshouse-in', 'In over the sill (no cut): Whitcombe\'s first floor'),
    ('girlshouse-no12', 'No. 12 (V. Moretti): E slide the note under'),
    ('girlshouse-window', 'Out of the window the same way'),
    ('girlshouse-landing2', 'Back on the landing, the house behind him'),
    ('whback-open', 'The back door with Ashby\'s keys (Gothic arch)'),
    ('whback-upstairs', 'Up the back stair past Bursar, at a walk'),
    ('whbark-bark', 'Running past Bursar: "Wuff!" (5 s to hide)'),
    ('whbark-foxes', 'In the far window\'s curtain: "It\'s not the Bursar."'),
    ('whrook-seen', 'Miss Rook\'s round up the corridor: caught'),
    ('whrook-caldwell', 'Home: Mrs. Caldwell, because Rook phoned'),
    ('whfront-porch', 'The front porch: the door opens now'),
    ('whfront-sloane', 'In at the front: Sloane at her desk ("Front door. Walk.")'),
    ('whgirls-margot', 'Margot at her ironing (lets him go)'),
    ('whgirls-clem', 'Clem shrieks: Miss Rook in five seconds'),
    ('whgirls-tart', 'The treacle tart: Bursar a friend for the night'),
    ('whback-home', 'Done: back across the lawn, North Hall as it was'),
]
if len(sys.argv) > 1 and sys.argv[1] == 'r2': PICK = R2
if len(sys.argv) > 1 and sys.argv[1] == 'r3': PICK = R3
TW, TH, CAP, COLS = 480, 270, 34, 3
have = [(n, c) for n, c in PICK if (D / (n + '.jpg')).exists()]
if not have: sys.exit('no shots in ' + str(D))
rows = (len(have) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * TW + (COLS + 1) * 8, rows * (TH + CAP) + (rows + 1) * 8 + 40), (14, 16, 24))
d = ImageDraw.Draw(sheet)
try: F = ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia.ttf', 15); FT = ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia.ttf', 20)
except Exception: F = FT = ImageFont.load_default()
d.text((10, 10), ('Mischief, round 3: into Whitcombe, no cut' if PICK is R3 else 'Mischief, round 2: every free-time window' if PICK is R2 else 'Mischief: fights, pranks, stealing, the girls\u2019 house') + ' (headless Chrome, Opening page, 24 Dec)', fill=(201, 162, 74), font=FT)
for i, (n, cap) in enumerate(have):
    x, y = 8 + (i % COLS) * (TW + 8), 48 + (i // COLS) * (TH + CAP + 8)
    im = Image.open(D / (n + '.jpg')).convert('RGB').resize((TW, TH), Image.LANCZOS)
    sheet.paste(im, (x, y)); d.text((x + 4, y + TH + 8), cap, fill=(234, 223, 196), font=F)
out = D / ('sheet-r3.jpg' if PICK is R3 else 'sheet-r2.jpg' if PICK is R2 else 'sheet.jpg'); sheet.save(out, quality=86); print(out, len(have), 'pictures')
