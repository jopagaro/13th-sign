"""Room 207 on the school page, lived in a little more (fix-school-2, North Hall's second pass). opening/build.py calls room(scene) after opening/adapt*.py
have made the scene from ../../room/dorm.js; the standalone room page is not changed. Eli's desk: tonight's homework fanned out under the anglepoise, which is on
and pools its light on the papers, a fountain pen and a bottle of ink, a mug of tea gone cold, a ball of paper that missed the bin."""

DESK = "\n // anglepoise\n cyl(.1,1.22,.77,.79,.07,.065,29,null,10);"


def room(s):
    s.sub(DESK, """
 // tonight's homework (opening/room207/patch.py): two sheets fanned out, a fountain pen on them, the ink, a mug, a ball of paper
 at([.43,1.12,.7718],.42,()=>pz(0,-.105,-.148,.105,.148,8,ART.papers));at([.47,1.0,.7732],-.18,()=>pz(0,-.105,-.148,.105,.148,8,ART.papers));
 at([.46,1.06,.7745],1.05,()=>{cbox(-.0055,-.075,0,.0055,.045,.011,'black');cbox(-.006,.045,0,.006,.08,.012,'gold');cbox(-.0015,.0,.012,.0015,.06,.0135,'gold')});
 cyl(.27,1.27,.77,.83,.032,.03,8,C('navy'),10);cyl(.27,1.27,.83,.836,.017,.017,8,C('navy'),8);cyl(.27,1.27,.836,.862,.019,.019,8,C('black'),10);
 cyl(.56,.16,.77,.865,.038,.04,8,C('white'),12);cyl(.56,.16,.85,.852,.034,.034,8,C('tan'),12);at([.56,.16,.77],.9,()=>{box(.038,-.006,.025,.062,.006,.035,8,C('white'));box(.052,-.006,.025,.062,.006,.08,8,C('white'));box(.038,-.006,.07,.062,.006,.08,8,C('white'))});
 blob([.6,1.27,.8],[.03,.028,.026],8,C('paper'),.9,.3,-9,8,6);
 // the anglepoise is on: a pool of warm light on the papers
 lamp([.4,1.18,1.06],1.15,WARM,{p:[.37,1.45,1.12],r:.28},0,1);""" + DESK)
    return s
