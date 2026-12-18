from PIL import Image
D='out';P=Image.open('../pipeline/in/portrait-sheet.png').convert('RGB').crop((215,10,685,637)).resize((600,800),Image.LANCZOS)
c=Image.new('RGB',(600+800*3,800),(60,60,64));c.paste(P,(0,0))
for i,n in enumerate(('fc','qc','s')):c.paste(Image.open('%s/h-%s.png'%(D,n)).convert('RGB').resize((800,800)),(600+800*i,0))
c.save(D+'/hero-sheet.jpg',quality=92)
c=Image.new('RGB',(800*4,800));[c.paste(Image.open('%s/h-%s.png'%(D,n)).convert('RGB'),(800*i,0)) for i,n in enumerate('fqsb')];c.resize((2400,600)).save(D+'/hero-turn.jpg',quality=90)
