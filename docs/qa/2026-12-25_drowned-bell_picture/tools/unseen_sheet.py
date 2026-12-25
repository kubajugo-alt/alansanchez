# contact sheets of runs of paintings that no recording showed, standing on their own ground line. usage: python3 unseen_sheet.py seen.json out prefix... 
import json,cv2,numpy as np,re,collections,sys
D=json.load(open('dump.json'));d=D['sprites'];s=json.load(open(sys.argv[1]));C=set(k.rstrip('~') for k in s['cur']);R='/home/user/alansanchez/'
g=collections.OrderedDict()
for k in d:
    if k in C or k.endswith('~'): continue
    b=re.sub(r'(_?[a-z]?\d+)$','',k)
    if any(re.match(p,b) for p in sys.argv[3:]): g.setdefault(b,[]).append(k)
H=150;rows=[]
for b,ks in g.items():
    ks=sorted(ks);row=[]
    if len(ks)>16: ks=ks[::max(1,len(ks)//16)][:16]
    M=max(max(d[k]['h'],d[k]['hh']*d[k]['h']/max(1,d[k]['h'])) for k in ks);W=0
    for k in ks:
        im=cv2.imread(R+D['img']['spr:'+k][2].split('8111/')[1].split('?')[0],-1)
        if im is None: continue
        S=H/M;a=im[...,3:]/255. if im.shape[2]==4 else np.ones(im.shape[:2]+(1,));f=(im[...,:3]*a+100*(1-a)).astype(np.uint8);f=cv2.resize(f,(max(1,int(d[k]['w']*S)),max(1,int(d[k]['hh']*S))),interpolation=cv2.INTER_AREA)[:H]
        c=np.full((H+12,f.shape[1]+4,3),100,np.uint8);c[12+H-f.shape[0]:,2:2+f.shape[1]]=f;row.append(c)
    if not row: continue
    r=np.hstack(row);r=r[:,:2400];r=cv2.copyMakeBorder(r,0,0,0,2400-r.shape[1],cv2.BORDER_CONSTANT,value=(100,100,100));cv2.putText(r,f'{b} {len(g[b])}',(3,10),0,.4,(0,255,255),1);rows.append(r)
n=11
for i in range(0,len(rows),n): cv2.imwrite(f'{sys.argv[2]}{i//n}.jpg',np.vstack(rows[i:i+n]))
print(len(rows),'runs')
