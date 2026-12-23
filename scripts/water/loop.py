# python3 loop.py <frames dir> <painting 1280x720> <box x y w h> <key>   : registers, grades, finds the loop, writes key.npy preview
import sys,cv2,numpy as np,glob
d,paint,key=sys.argv[1:4]; F=[cv2.imread(p) for p in sorted(glob.glob(d+'/*.png'))]; P=cv2.imread(paint); P=cv2.resize(P,(1280,720),interpolation=cv2.INTER_AREA)
still=np.full((720,1280),255,np.uint8); still[(375 if key=='cistern' else 370):]=0
def H(f):
    s=cv2.SIFT_create(4000); c=cv2.createCLAHE(4,(8,8)); g=lambda x:c.apply(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY))
    k1,d1=s.detectAndCompute(g(f),None); k2,d2=s.detectAndCompute(g(P),None)
    M=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.75*b.distance and np.hypot(*np.subtract(k1[a.queryIdx].pt,k2[a.trainIdx].pt))<40]
    A=np.float32([k1[a.queryIdx].pt for a in M]);B=np.float32([k2[a.trainIdx].pt for a in M]); h,i=cv2.findHomography(A,B,cv2.USAC_MAGSAC,2); i=i.ravel()>0
    return h,A[i],B[i]
c=np.float32([[[0,0],[1280,0],[1280,720],[0,720],[640,400]]])
Hs=[H(F[i]) for i in(4,len(F)//2,len(F)-5)]
for h,A,B in Hs: print(len(A),np.round(cv2.perspectiveTransform(c,h)[0]-c[0],1).tolist())
A=np.vstack([x[1] for x in Hs]);B=np.vstack([x[2] for x in Hs]); h,_=cv2.findHomography(A,B,cv2.USAC_MAGSAC,2); print('all',np.round(cv2.perspectiveTransform(c,h)[0]-c[0],1).tolist())
W=np.stack([cv2.warpPerspective(f,h,(1280,720),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE) for f in F])
S=W[:,::4,::4].astype(np.float32).mean(3)[:,92:]
step=np.abs(S[1:]-S[:-1]).mean(); best=[]
n=len(S)
for a in range(4,n-60):
    for L in range(60,n-a-10): best.append((np.mean([np.abs(S[a+j]-S[a+L+j]).mean() for j in(0,3,6,9) if a+L+j<n]),a,L))
best.sort(); print('step',step,[tuple(np.round(b,2)) for b in best[:4]],'longest good',max([b for b in best if b[0]<best[0][0]*1.25],key=lambda b:b[2]))
np.save(key+'_w.npy',W); mo=np.abs(W[::6].astype(np.float32)-W.mean(0)).max(3).mean(0); cv2.imwrite(key+'_mo.png',np.clip(mo*20,0,255))
g=W.mean(0); cv2.imwrite('t.png',np.vstack([np.hstack([P,g]),np.hstack([np.clip(np.abs(g-P)*4,0,255),cv2.cvtColor(np.clip(mo*20,0,255).astype(np.float32),cv2.COLOR_GRAY2BGR)])]))
