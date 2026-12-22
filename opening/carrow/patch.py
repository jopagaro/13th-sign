"""Carrow House's front door, in the quad's south range east of the gatehouse: what it changes in the quad. opening/build.py calls yard(scene) after
opening/adapt*.py and ../backstair/patch.py have made the scene. Carrow House has no rooms of its own: on the school page its door opens on North Hall's
lobby, stairs and corridor, with other people in them (../blacktie.js). The door is in the second bay from the gatehouse (x 11), where a ground-floor window was."""
DOOR=11; W=1.9; ZS=2.05
def yard(s):
    # an arched opening with a stone reveal, as North Hall's porch has at its back, and the plinth broken for it
    s.sub("range('y',-QY,1,a0,a1,7.9,{strings:[3.9],bays,","range('y',-QY,1,a0,a1,7.9,{...(k?{door:{c:%g,W:%g,zs:%g,th:.35},gaps:[[%g,%g]]}:{}),strings:[3.9],bays,"%(DOOR,W,ZS,DOOR-W/2-.1,DOOR+W/2+.1))
    s.sub("{if(ax==='x'&&pos===-QX&&c===-17.6&&j===0)return;","{if(ax==='x'&&pos===-QX&&c===-17.6&&j===0)return;if(ax==='y'&&pos===-QY&&dir>0&&abs(c-%g)<.01&&j===0)return;"%DOOR)
    # two oak leaves in it that swing in (swing.carrow), and a step
    s.sub("ivy('y',-QY,1,17.9,21.6,.1,6.4);","ivy('y',-QY,1,17.9,21.6,.1,6.4);doorLeaves('carrow','y',-QY,1,%g,%g,0,%g,%g+rise(%g),-.14);box(%g,-QY,-.02,%g,-QY+.32,.012,32);"%(DOOR,W,ZS,ZS,W,DOOR-W/2-.15,DOOR+W/2+.15))
    s.sub("const swing={tower:0,porch:0,back:0}","const swing={tower:0,porch:0,back:0,carrow:0}")
    return s

# Inside, the painted words that name the house: the plaque at the head of the stairs, the house meeting notice, the numbers on the doors. ENV.house('Carrow House')
# paints them again for Carrow (its rooms are 1 to 10; Fitz's, at the far end of the corridor on the left, is 4) and ENV.house('North Hall') puts them back
CARROW_NO={201:1,202:2,203:3,204:8,205:5,206:6,207:7,208:4,209:9,210:10}
def hall(s):
    s.sub("function art(heroImg){","let HOUSE='North Hall';const CARROW_NO=%s;\nfunction art(heroImg){"%str(CARROW_NO).replace(' ',''))
    s.sub("x.fillText('NORTH HALL',512,210)","x.fillText(HOUSE.toUpperCase(),512,210)")
    s.sub("x.fillText('NORTH HALL',w/2,112)","x.fillText(HOUSE.toUpperCase(),w/2,112)")
    s.sub("x.fillText('Rooms 201 – 210',512,470)","x.fillText(HOUSE==='North Hall'?'Rooms 201 – 210':'Rooms 1 – 10',512,470)")
    s.sub("x.fillText(d.n,64,34)","x.fillText(HOUSE==='North Hall'?d.n:CARROW_NO[d.n]||d.n,64,34)")
    s.sub("decorTex=tex(art(im));","decorTex=tex(art(im));ENV.house=n=>{if(HOUSE===n)return;HOUSE=n;gl.deleteTexture(decorTex);decorTex=tex(art(im))};")
    return s
