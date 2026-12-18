from PIL import Image
c=Image.new('RGB',(2800,1000),(200,202,208))
for i,n in enumerate('fqsb'):c.paste(Image.open('out/o-%s.png'%n).convert('RGB'),(700*i,0))
c.resize((1960,700)).save('out/outfit-full.jpg',quality=90)
r=Image.open('out/ref-collar.jpg').resize((1326,900));c=Image.new('RGB',(1326+2700,900))
c.paste(r,(0,0))
for i,n in enumerate(('cf','uf','uq')):c.paste(Image.open('out/o-%s.png'%n).convert('RGB'),(1326+900*i,0))
c.resize((2684,600)).save('out/outfit-close.jpg',quality=90)
