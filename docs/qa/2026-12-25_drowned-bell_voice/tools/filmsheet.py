# usage: python3 filmsheet.py out.jpg <fps> <cols> <width> <step> <name:from:to> ...   contact sheet of a film's sprites with the time of each frame (run in art/sprites)
import sys
from PIL import Image,ImageDraw
out,fps,C,W,st=sys.argv[1],float(sys.argv[2]),*map(int,sys.argv[3:6])
fs=[]
for a in sys.argv[6:]:
    n,f,t=a.split(':'); fs+=[n%i for i in range(int(f),int(t)+1)]
sel=list(range(0,len(fs),st)); im=[Image.open(fs[j]).convert('RGBA') for j in sel]
hs=[int(W*i.size[1]/i.size[0]) for i in im]; h=max(hs); R=-(-len(sel)//C)
S=Image.new('RGB',(W*C,(h+14)*R),(95,95,100)); d=ImageDraw.Draw(S)
for n,j in enumerate(sel):
    t=im[n].resize((W,hs[n])); x,y=n%C*W,n//C*(h+14); S.paste(t,(x,y+13+h-hs[n]),t); d.text((x+3,y),f"{fs[j].split('_')[-2]}{fs[j].split('_')[-1][:-5]} {j*1000/fps:.0f}ms",fill='white')
S.save(out,quality=80); print(S.size)
