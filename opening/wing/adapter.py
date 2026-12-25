"""Adapts the recovered teaching wing to the opening's shared renderer."""
from adapt import Src, handle
import parts

def wing(read):
    scene = Src('wing', parts.text(read))
    scene.sub("cv.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:testing})", "GL")
    scene.sub("const b64=s=>{","const b64=s=>{if(typeof s!=='string')return s;")
    scene.sub("location.search.includes('test')", "false")
    scene.cut("function draw(){", " const c=camera(),view=look", """function draw(c){
 c=c||camera();
 gl.viewport(0,0,cv.width,cv.height);
 gl.clearColor(.02,.02,.03,1);
 gl.clear(ENV.clear(gl));
 gl.enable(gl.DEPTH_TEST);
""")
    scene.sub("const c=camera(),view=look", "const view=look")
    scene.sub("(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);", "ENV.booting=(async()=>{const im=ENV.heroImage();atlasTex=ENV.heroAtlas(()=>tex(im));")
    # he is drawn by tri() as everybody else is: with the new people that is his own body, posed by motion.js (people.py); the old hero's triangles under his bones were a smear
    scene.sub('if(vis>.97)tri();','if(k===player)ENV.drawHero(gl,0,Math.min(vis,ENV.hero),tri);else if(vis>.97)tri();')
    scene.sub("const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+(keys.KeyE?1:0)-(keys.KeyQ?1:0);","const turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);")
    scene.sub("cv.addEventListener('pointerdown',e=>{","cv.addEventListener('pointerdown',e=>{if(!ENV.on())return;")
    handle(scene, "tick,place,LEAF,LEAFN,LEAFS,DOOR12,Z3,Z0,CY1,TY,floorZ,walkTo:(x,y)=>{sim={to:[x,y]}},stopWalking:()=>{sim=null},LIB,LAMPS,GZ,floors,clear,hit,inA,camTarget,GH,CHAPEL,ATHLETIC,CK,LIGHT,ROOM10")          # CHAPEL: the chapel (chapel.js, fix-school-2)
    return scene
