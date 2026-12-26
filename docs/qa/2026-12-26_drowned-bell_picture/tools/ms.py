# every mouth and lid of one painting laid on it, enlarged, on dark. python3 ms.py out.jpg cell pad key...
import json,sys,subprocess,cv2,numpy as np
R='/home/user/alansanchez/';F=json.loads(subprocess.check_output(['node','-e',"const D=require('./load.cjs');const f={};for(const k of process.argv.slice(1))f[k]=D.FACES[k];console.log(JSON.stringify(f))"]+sys.argv[4:]))
SP=json.load(open('spr.json'));c=int(sys.argv[2]);pad=float(sys.argv[3]);T=[]
for k in sys.argv[4:]:
    im=cv2.imread(R+SP[k.split('__')[0]]['f'],-1).astype(float);x,y,w,h=map(int,F[k]['box'])
    for s in [None]+F[k]['mouths']+['eyes_'+e for e in F[k]['eyes']]:
        t=im.copy()
        if s:
            p=cv2.imread(f'{R}art/faces/{k}_{s}.webp',-1)
            if p.shape[2]<4:p=np.dstack([p,np.full(p.shape[:2],255,np.uint8)])
            if s.startswith('eyes'):
                p=p.astype(float);q=t[y:y+p.shape[0],x:x+p.shape[1]];a=p[...,3:]/255;q[...,:3]=q[...,:3]*(1-a)+p[...,:3]*a
            else: t[y:y+h,x:x+w]=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA).astype(float)
        a=t[...,3:]/255;o=t[...,:3]*a+np.array((90,110,60))*(1-a);m=int(max(w,h)*pad);o=o[max(0,y-m):y+h+m,max(0,x-m):x+w+m]
        o=cv2.resize(o.astype(np.uint8),(c,int(c*o.shape[0]/o.shape[1])),interpolation=cv2.INTER_CUBIC);cv2.putText(o,k[-18:]+' '+(s or 'BASE'),(3,13),0,.42,(0,255,255),1);T.append(o)
n=max(1,1800//c);H=max(t.shape[0] for t in T);O=np.zeros((-(-len(T)//n)*H,n*c,3),np.uint8)
for i,t in enumerate(T): O[i//n*H:i//n*H+t.shape[0],i%n*c:i%n*c+c]=t
cv2.imwrite(sys.argv[1],O,[1,88])
