"""Monday morning on the school page (../monday.js): what it changes in two scenes. opening/build.py calls yard(scene) and classroom(scene) after
opening/adapt*.py and the other folders' patches. Every other day both are drawn as they were: the changes hang on ENV.monday, which main.js sets
on the steps gates, late-for-class and class before the scenes are built.

The quad (writing/sunday-CLARITY.md, "Gates"): Pembroke shut the Lodge Gate at ten last night and sat at it all night, so on Monday morning its two
leaves are shut across the gateway. Eli comes in by the service gate instead, where Mr. Briggs is waiting: the scene models the quad and the car park
and no more, so the service gate is put in the car park's west wall at y -42.5, where the hedge was already broken for a path. The wall is parted
there between two of its piers, the hedge stands back a little either side ("Mind the hedge"), and ./gateprops.py hangs two iron leaves in it.

The classroom: its painted texture (ENV.decorTex) and its light (ENV.cLIGHT) are handed out, so that the board can be written on and wiped and the
sun can move along the wall during the lesson."""

def yard(s):
    # the Lodge Gate: M() takes a point of the shut pair to its open leaf; a quarter turn the other way leaves it where it is
    s.sub("const gx=2.9,gy=GY-.2,top=x=>2.55+.75*cos(x/gx*PI/2),SW=.17,", "const gx=2.9,gy=GY-.2,top=x=>2.55+.75*cos(x/gx*PI/2),SW=ENV.monday?-PI/2:.17,")
    # the service gate: the west wall in two runs with the opening between their end piers, and the hedge stood back from it
    s.sub("wall('x',-CX,1,GY,SB,2.5);wall('x',CX,-1,GY,SB,2.5);", "if(ENV.monday){wall('x',-CX,1,GY,-44.0,2.5);wall('x',-CX,1,-41.0,SB,2.5)}else wall('x',-CX,1,GY,SB,2.5);wall('x',CX,-1,GY,SB,2.5);")
    s.sub("if(s<0)hedge(s*(CX-.16),-31.2,s*(CX-.85),-41,1.15);", "if(s<0)hedge(s*(CX-.16),-31.2,s*(CX-.85),ENV.monday?-40.6:-41,1.15);")
    s.sub("hedge(s*(CX-.16),-43.2,s*(CX-.85),s<0?-55.6:-49.6,1.15)", "hedge(s*(CX-.16),s<0&&ENV.monday?-44.4:-43.2,s*(CX-.85),s<0?-55.6:-49.6,1.15)")
    return s

def classroom(s):
    s.sub("decorTex=tex(art(im));", "decorTex=tex(art(im));ENV.decorTex=()=>decorTex;")
    # and its light, so that the sun can move along the wall while the time goes by (the shaders read it every frame)
    s.sub("const LIGHT={sunD:SUN,", "const LIGHT=ENV.cLIGHT={sunD:SUN,")
    return s
