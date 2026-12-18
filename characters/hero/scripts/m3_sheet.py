import sys;from PIL import Image
D=sys.argv[1];c=Image.new('RGB',(700*5,1400))
for i,n in enumerate(('rest','open','O','EE','blink')):
    for j,vw in enumerate('fq'):c.paste(Image.open('%s/m-%s-%s.png'%(D,n,vw)).convert('RGB'),(700*i,700*j))
c.resize((2500,1000)).save(D+'/mouth-sheet.jpg',quality=90)
