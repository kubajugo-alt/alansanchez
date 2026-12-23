# python3 smooth.py <key> <step> <offset>: the films move on twos (or threes): the doubled frames go, and the ones between are drawn by optical flow
import sys,cv2,numpy as np
k,st,off=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); W=np.load(k+'_w.npy',mmap_mode='r'); K=W[off::st][:,370:].copy(); g=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in K]
g=[cv2.createCLAHE(3,(8,8)).apply(x) for x in g]; D=cv2.DISOpticalFlow_create(1); H,Wd=g[0].shape; X,Y=np.meshgrid(np.arange(Wd,dtype=np.float32),np.arange(H,dtype=np.float32)); o=[]
for i in range(len(K)-1):
    f=np.clip(cv2.GaussianBlur(D.calc(g[i],g[i+1],None),(0,0),3),-14,14); b=np.clip(cv2.GaussianBlur(D.calc(g[i+1],g[i],None),(0,0),3),-14,14); o.append(K[i])
    for j in range(1,st):
        t=j/st; A=cv2.remap(K[i],X-f[...,0]*t,Y-f[...,1]*t,1,borderMode=1).astype(np.float32); B=cv2.remap(K[i+1],X-b[...,0]*(1-t),Y-b[...,1]*(1-t),1,borderMode=1); o.append((A*(1-t)+B*t+.5).astype(np.uint8))
o=np.stack(o); s=o[:,40:,::4].astype(np.float32).mean(3)[:,::3]; d=np.abs(s[1:]-s[:-1]).mean((1,2)); print(k,len(o),'steps',np.round(d[20:32],2).tolist())
n=len(s); best=sorted((np.mean([np.abs(s[a+j]-s[a+L+j]).mean() for j in(0,4,8)]),a,L) for a in range(0,n-70) for L in range(60,n-a-9)); print([tuple(map(float,b)) for b in best[:3]],max([b for b in best if b[0]<best[0][0]*1.15],key=lambda b:b[2]))
F=np.zeros((n,720,1280,3),np.uint8); F[:,370:]=o; np.save(k+'_s.npy',F)
