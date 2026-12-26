# mouth patches that would leave a see-through line or hole in the face (the game clears the box, then draws the patch).
# usage: python3 holes.py spr.json
import json,sys,subprocess,cv2,numpy as np
R='/home/user/alansanchez/';F=json.loads(subprocess.check_output(['node','-e',"const D=require('./load.cjs');console.log(JSON.stringify(D.FACES))"]));S=json.load(open(sys.argv[1]));o=[]
for k,D in F.items():
    sp=k.split('__')[0];im=cv2.imread(R+S[sp]['f'],-1);x,y,w,h=map(int,D['box'])
    for s in D['mouths']:
        p=cv2.imread(f'{R}art/faces/{k}_{s}.webp',-1)
        if p is None or p.shape[2]<4: continue
        if abs(p.shape[1]-w)>1.01:p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA)
        b=im[y:y+p.shape[0],x:x+p.shape[1]];p=p[:b.shape[0],:b.shape[1]]
        m=(cv2.erode((b[...,3]>245).astype(np.uint8),np.ones((5,5)))>0)&(p[...,3]<180)
        if m.sum()>25:o.append((int(m.sum()),k,s));
g={}
for n,k,s in o:g.setdefault(k,[]).append((s,n))
for k,v in sorted(g.items(),key=lambda t:-max(n for _,n in t[1])):print(k,D and F[k]['box'],v[:8])
