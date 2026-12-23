# python3 sheet.py out.jpg cols w img1 img2 ...   (a contact sheet)
import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:];h=w*9//16
S=Image.new('RGB',(cols*w,((len(fs)+cols-1)//cols)*h))
for i,f in enumerate(fs):
  try:S.paste(Image.open(f).convert('RGB').resize((w,h)),((i%cols)*w,(i//cols)*h))
  except Exception as e:print('skip',f,e)
S.save(out,quality=88)
