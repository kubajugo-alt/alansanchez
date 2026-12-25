# Usage: python3 mouths.py <game root> <out prefix> : for every mouth set, the step along the patch's border against the painting (a seam) -> <prefix>.tsv, worst first; python3 mouths.py <root> <prefix> sheet key key... : enlarged sheet (painting, A, D, E, F, closed eyes)
import sys,json,re,os,subprocess,numpy as np
from PIL import Image,ImageDraw
root,pre=sys.argv[1:3]
F=json.loads(subprocess.run(['node','-e',"global.window={};eval(require('fs').readFileSync('js/faces.js','utf8'));eval(require('fs').readFileSync('js/sprites.js','utf8'));console.log(JSON.stringify([window.FACES,window.SPRITES]))"],cwd=root,capture_output=True,text=True).stdout)
F,S=F
def spr(k):
    s=S.get(k,{});p=s.get('src') or 'art/sprites/'+k+'.webp'
    return Image.open(root+'/'+p).convert('RGBA')
def comp(k,st,im=None):
    im=(im or spr(k)).copy();b=F[k]['box'];f=f'{root}/art/faces/{k}_{st}.webp'
    if not os.path.exists(f):return None
    p=Image.open(f).convert('RGBA');sc=p.width/b[2]
    if abs(sc-1)>.01: im=im.resize((round(im.width*sc),round(im.height*sc)),Image.LANCZOS)
    q=im.copy();x,y=round(b[0]*sc),round(b[1]*sc)
    if st in('closed','half'): q.alpha_composite(p,(x,y))
    else: q.paste(p,(x,y))
    return im,q,(x,y,x+p.width,y+p.height)
if len(sys.argv)>3:
    ks=sys.argv[4:];sts=['', 'A','D','E','F','closed'];W=200;H=230;o=Image.new('RGB',(W*len(sts)*2,H*((len(ks)+1)//2)),(70,70,70));d=ImageDraw.Draw(o)
    for i,k in enumerate(ks):
        for j,st in enumerate(sts):
            try: r=comp(k,st or "A")
            except Exception: r=None
            if not r: continue
            im,q,b=r;q=im if not st else q;m=int((b[2]-b[0])*.25);c=q.crop((b[0]-m,b[1]-m,b[2]+m,b[3]+m));s=min(W/c.width,H/c.height);c=c.resize((int(c.width*s),int(c.height*s)),Image.LANCZOS)
            X=(i%2)*W*len(sts)+j*W;Y=i//2*H;o.paste(c,(X,Y),c);d.text((X+3,Y+3),(k if not j else st),fill='yellow')
    o.save(pre+'.jpg',quality=85);sys.exit()
R=[]
for k,v in F.items():
    try: base=spr(k)
    except Exception as e: R.append((999,k,'no sprite'));continue
    for st in v['mouths']:
        if '_' in st: continue
        r=comp(k,st,base)
        if not r: R.append((998,k,st+' missing'));continue
        im,q,(x0,y0,x1,y1)=r;a=np.asarray(im).astype(float);b=np.asarray(q).astype(float);a=np.concatenate([a[...,:3]*a[...,3:]/255,a[...,3:]],2);b=np.concatenate([b[...,:3]*b[...,3:]/255,b[...,3:]],2)
        x1=min(x1,a.shape[1]);y1=min(y1,a.shape[0]);d=np.abs(a-b).max(2)[max(0,y0):y1,max(0,x0):x1]
        if d.size==0: continue
        e=np.concatenate([d[0],d[-1],d[:,0],d[:,-1]]);R.append((float(np.percentile(e,97)),k,st))
R.sort(reverse=True)
open(pre+'.tsv','w').write('\n'.join(f'{r[0]:.1f}\t{r[1]}\t{r[2]}' for r in R));print(len(R),[r for r in R if r[0]>=998][:20]);print('\n'.join(f'{r[0]:.1f} {r[1]} {r[2]}' for r in R if r[0]<998)[:1400])
