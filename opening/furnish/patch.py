"""school-rooms (polish round, 23 Dec 2026): what is inside the school's rooms. opening/build.py calls each function here after the other patches (it is
last in PATCHES), on the scene of the same name, so the anchors below are the text those patches have already made. Every change is an exact piece of text
(adapt.Src.sub): if an anchor has moved the build stops and names it.

office(s)  Pembroke's office (../sunday/office.js): more museum pictures in deep frames under picture lights, with plates; the museum carpets in place of the
           painted ones; house photographs; cups, a clock and deed boxes on the bookcase; more on the desk; a wastepaper basket. Files: office.js, officeart.js.
"""
from pathlib import Path
import json, io, base64
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent

# ---------- the museum strip for the office: [key, width, height] in the order furnOfficeArt reads it; ids from ../../art/art.json (or a texture file) ----------
FURN_OFFICE = [('A-07', 160, 202), ('C-02', 256, 169), ('E-05', 200, 130), ('D-19', 200, 141),
               ('H-03', 330, 470, 'textures/carpet_kashan_H-03.jpg', None),
               ('H-01', 280, 398, 'textures/carpet_runner_H-01.jpg', (0, 633, 512, 728))]
# where they go in the office's 2048 sheet: rectangles Room 207 and ../sunday/patch.py leave free (checked against both RECT lists)
OFFICE_RECT = {'f_port': [384, 1280, 128, 160], 'f_bigl': [1408, 1156, 192, 127], 'f_skull': [1892, 1300, 156, 101], 'f_hawk': [1892, 1406, 156, 110],
               'f_team1': [1626, 1894, 206, 88], 'f_team2': [512, 1476, 128, 96],
               'f_plq1': [1362, 1902, 128, 38], 'f_plq2': [1494, 1902, 128, 38], 'f_plq3': [1362, 1942, 128, 38]}

def _strip(items):
    from PIL import Image
    P = {p['id']: p for p in json.loads((ROOT / 'art/art.json').read_text())['pictures']}
    W = sum(it[1] for it in items); H = max(it[2] for it in items); o = Image.new('RGB', (W, H)); x = 0
    for it in items:
        k, w, h = it[:3]
        if len(it) > 3:
            im = Image.open(ROOT / 'art' / it[3]).convert('RGB')
            if it[4]: a, b, cw, ch = it[4]; im = im.crop((a, b, a + cw, b + ch))
        else:
            p = P[k]; X, Y, w0, h0 = p['rect']; im = Image.open(ROOT / 'art' / p['sheet']).convert('RGB').crop((X, Y, X + w0, Y + h0))
        o.paste(im.resize((w, h), Image.LANCZOS), (x, 0)); x += w
    b = io.BytesIO(); o.save(b, 'WEBP', quality=86); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def office(s):
    # the new rectangles, after the office's own (../sunday/patch.py)
    s.sub("o_kashan:[1152,1668,206,293]};", "o_kashan:[1152,1668,206,293]," + ",".join('%s:%s' % (k, json.dumps(v).replace(' ', '')) for k, v in OFFICE_RECT.items()) + "};")
    # the strip is decoded with the office's (window.FURN_OIM), and painted after officeArt
    s.sub("await p.decode();window.OPICS_IM=p}", "await p.decode();window.OPICS_IM=p;const q=new Image;q.src='" + _strip(FURN_OFFICE) + "';await q.decode();window.FURN_OIM=q}")
    s.sub("\n if(OFFICE)officeArt(x,on,fill);", "\n if(OFFICE)officeArt(x,on,fill);\n if(OFFICE)furnOfficeArt(x,on,fill);")
    s.sub("function art(heroImg){", "const FURN_OFFICE_STRIP=" + json.dumps([list(it[:3]) for it in FURN_OFFICE]).replace(' ', '') + ";\n" + (HERE / 'officeart.js').read_text() + "\nfunction art(heroImg){")
    # the things, at the end of the office's furniture
    a = "at([1.98,2.38,z+.002],.3,()=>box(-.11,-.008,0,.11,.008,.004,5))}"
    s.sub(a, a + "\n" + (HERE / 'office.js').read_text())
    return s

# ---------- the wing (Main, the chapel, the Long Room, the clock room, the Athletic Building) ----------
import re, sys
def _soft(s, old, new, what):
    """a change to text another agent is still working on: made if the anchor is there once, otherwise left out with a warning (the build goes on)"""
    c = s.t.count(old)
    if c != 1:
        print('furnish: skipped (%s): anchor found %d times' % (what, c), file=sys.stderr); return False
    s.t = s.t.replace(old, new); return True

ATH_HANG = {
 # Athletic Building, changing room (../wing/athletic.js): kit on the pegs, on the island's hook rail, towels over the shower wall, shirts on the locker doors
 "const hang=(P,t,w,h,ci,m=34)=>quad(P(t-w/2,.05,1.7-h),P(t+w/2,.05,1.7-h),P(t+w/2,.08,1.7),P(t-w/2,.08,1.7),m,C(ci));":
 "const hang=(P,t,w,h,ci,m=34)=>furnCloth(P(t-w/2,.07,1.7),P(t+w/2,.07,1.7),h,furnNorm(P(t,.2,1),P(t,0,1)),m,C(ci),{seed:t});",
 "const hg=(u,s,w,h,c,m=34)=>panel('y',y,s,.12,u-w/2,u+w/2,1.8-h,1.8,m,C(c));":
 "const hg=(u,s,w,h,c,m=34)=>furnCloth([u-w/2,y+s*.12,1.8],[u+w/2,y+s*.12,1.8],h,[0,s,0],m,C(c),{seed:u*3+s});",
 "quad([-54.42,y-.25,2.03],[-54.42,y+.25,2.03],[-54.42,y+.25,1.5],[-54.42,y-.25,1.5],34,C(c));":
 "furnCloth([-54.42,y-.25,2.03],[-54.42,y+.25,2.03],.53,[1,0,0],34,C(c),{gather:.95,folds:1.5,amp:.012,seed:y});",
 "quad([x-.17,y,1.05],[x+.17,y,1.05],[x+.17,y,1.62],[x-.17,y,1.62],34,C(c));":
 "furnCloth([x-.17,y-.01,1.62],[x+.17,y-.01,1.62],.57,[0,-1,0],34,C(c),{gather:.7,seed:x});",
}
BOX34 = re.compile(r"box\(([^()]*?),34,C\((\d+)\)\)")

def _bag(m):
    """a kit bag: a box of kit colour at least 20 cm tall (the thinner ones are towels and shirts folded on things, and stay boxes)"""
    a = m.group(1).split(',')
    if len(a) != 6: return m.group(0)
    try: h = abs(eval(a[5].replace('y', '0').replace('x', '0').replace('Z3', '0')) - eval(a[2].replace('y', '0').replace('x', '0').replace('Z3', '0')))
    except Exception: return m.group(0)
    return 'furnBag(%s,C(%s))' % (m.group(1), m.group(2)) if h >= .2 else m.group(0)

def wing(s):
    if not _soft(s, "const PICS=[['sculls'", (HERE / 'wing.js').read_text() + "\nconst PICS=[['sculls'", 'wing.js'): return s
    # the Athletic Building's soft things (its helper's file, so each change is skipped, not fatal, if the text has moved)
    a = s.t.find('// ---------- the Athletic Building (fix-school-2) ----------'); b = s.t.find('const PICS=[[', a)
    if a < 0 or b < 0:
        print('furnish: skipped the Athletic Building (not found)', file=sys.stderr); return s
    _soft(s, "chProps(props);", "chProps(props);furnWingProps(props);", 'stair pictures')
    for old, new in ATH_HANG.items(): _soft(s, old, new, 'athletic kit')
    a = s.t.find('// ---------- the Athletic Building (fix-school-2) ----------'); b = s.t.find('function furnNorm', a)
    seg = s.t[a:b]; seg, n = BOX34.subn(_bag, seg)
    s.t = s.t[:a] + seg + s.t[b:]
    print('furnish: athletic bags', n, file=sys.stderr)
    return s
