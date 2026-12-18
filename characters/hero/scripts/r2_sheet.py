import sys;from PIL import Image
D=sys.argv[1];c=Image.new('RGB',(2800,1000))
for i,n in enumerate(('sf','sq','ss','sb')):c.paste(Image.open('%s/p-%s.png'%(D,n)).convert('RGB'),(700*i,0))
c.resize((1960,700)).save(D+'/pose-stand.jpg',quality=90)
c=Image.new('RGB',(2400,1000))
for i,n in enumerate(('df','dq','ds')):c.paste(Image.open('%s/p-%s.png'%(D,n)).convert('RGB'),(800*i,0))
c.resize((1680,700)).save(D+'/pose-drive.jpg',quality=90)
