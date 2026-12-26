# contact sheet of images: python3 g.py out.jpg cols cellW file...
import sys; from PIL import Image, ImageDraw
out,c,w,*fs=sys.argv[1:]; c=int(c); w=int(w); ims=[Image.open(f).convert('RGB') for f in fs]
ims=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in ims]; h=max(i.height for i in ims)+16
S=Image.new('RGB',(c*w,-(-len(ims)//c)*h),'#222'); d=ImageDraw.Draw(S)
for n,(i,f) in enumerate(zip(ims,fs)): x,y=n%c*w,n//c*h; S.paste(i,(x,y+16)); d.text((x+4,y+2),f.split('/')[-1],fill='yellow')
S.save(out,quality=88)
