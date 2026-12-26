# Closed holes that a mouth patch opens in a body: pixels solid in the painting, clear with the patch, and shut in by the body all round.
# usage: python3 facehole.py [key...]  (all sets by default)
import json,sys,subprocess,cv2,numpy as np
R='/home/user/alansanchez/';F=json.loads(subprocess.check_output(['node','-e',"const D=require('./load.cjs');console.log(JSON.stringify(D.FACES))"]))
keys=sys.argv[1:] or list(F);S={k[4:]:{'f':v[2].split('8110/')[1].split('?')[0]} for k,v in json.load(open('dump.json'))['img'].items() if k.startswith('spr:')};out=[]
for k in keys:
    sp=k.split('__')[0];im=cv2.imread(R+S.get(sp,{'f':'x'})['f'],-1)
    if im is None: continue
    x,y,w,h=map(int,F[k]['box']);al=im[...,3];deep=cv2.erode((al>200).astype(np.uint8),np.ones((3,3),np.uint8),iterations=3)[y:y+h,x:x+w]>0;r={}
    for s in F[k]['mouths']:
        p=cv2.imread(f'{R}art/faces/{k}_{s}.webp',-1)
        if p is None or p.shape[2]<4: continue
        a=cv2.resize(p[...,3],(w,h),interpolation=cv2.INTER_AREA);c=al.copy();c[y:y+h,x:x+w]=a[:min(h,al.shape[0]-y),:min(w,al.shape[1]-x)];q=(c<150).astype(np.uint8);nl,lb,st,_=cv2.connectedComponentsWithStats(np.pad(q,1,constant_values=1),connectivity=4);z=(lb!=lb[0,0])&(lb>0);z=z[1:-1,1:-1];n=int((z&(al>200)).sum())
        if n: r[s]=n
    if r and max(r.values())>=4: out.append((max(r.values()),k,r))
for o in sorted(out,reverse=True): print(*o)
