# a face with one mouth patch the way the game draws it (box cleared, patch drawn) on a bright and a dark ground, enlarged. usage: python3 facecomp.py out.jpg key:shape ...
import json,sys,subprocess,cv2,numpy as np
R='/home/user/alansanchez/';F=json.loads(subprocess.check_output(['node','-e',"const D=require('./load.cjs');console.log(JSON.stringify(D.FACES))"]));S=json.load(open('spr.json'))
T=[]
for a in sys.argv[2:]:
    k,s=a.split(':');sp=k.split('__')[0];im=cv2.imread(R+S[sp]['f'],-1).astype(float);x,y,w,h=map(int,F[k]['box'])
    p=cv2.imread(f'{R}art/faces/{k}_{s}.webp',-1)
    if p.shape[2]<4:p=np.dstack([p,np.full(p.shape[:2],255,np.uint8)])
    p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA).astype(float)
    c=im.copy();c[y:y+h,x:x+w]=p
    for bg in ((40,220,120),(20,20,20)):
      for q in (im,c):
        al=q[...,3:]/255;o=q[...,:3]*al+np.array(bg)*(1-al)
        m=int(max(w,h)*.5);x0,y0=max(0,x-m),max(0,y-m);o=o[y0:y+h+m,x0:x+w+m]
        T.append((a,cv2.resize(o.astype(np.uint8),(int(300*o.shape[1]/o.shape[0]),300),interpolation=cv2.INTER_CUBIC)))
W=max(t[1].shape[1] for t in T);cols=4*max(1,1800//(4*W));rows=-(-len(T)//cols);O=np.zeros((rows*318,cols*W,3),np.uint8)
for i,(a,t) in enumerate(T):
    r,c=divmod(i,cols);O[r*318+18:r*318+318,c*W:c*W+t.shape[1]]=t
    if i%4==0:cv2.putText(O,a,(c*W+2,r*318+13),0,.42,(0,255,255),1)
cv2.imwrite(sys.argv[1],O,[1,85])
