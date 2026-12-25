# Usage: python3 pre.py <vfilm dir> <out.jpg> <x,y,w,h> <cols> frame frame ... : cropped contact sheet, numbered
import sys
from PIL import Image,ImageDraw
d,o,c,cols=sys.argv[1:5];x,y,w,h=map(int,c.split(','));cols=int(cols);fr=[int(v) for v in sys.argv[5:]]
W=1890//cols;H=int(W*h/w);im=Image.new('RGB',(W*cols,H*((len(fr)+cols-1)//cols)))
dr=ImageDraw.Draw(im)
for i,n in enumerate(fr):
    a=Image.open('%s/f_%05d.jpg'%(d,n)).crop((x,y,x+w,y+h)).resize((W,H));p=(i%cols*W,i//cols*H);im.paste(a,p);dr.text((p[0]+4,p[1]+4),str(n),fill='yellow')
im.save(o,quality=82)
