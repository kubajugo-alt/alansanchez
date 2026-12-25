import cv2,numpy as np
R0='/home/user/alansanchez/'; base=cv2.imread(R0+'art/bg2x/antiques.jpg').astype(np.float32); out=base.copy()
def gr(i):
    g=cv2.cvtColor(i.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32); g=cv2.GaussianBlur(g,(0,0),1.2); return np.log1p(cv2.magnitude(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1)))
def job(f,x0,y0,w,h,patches,pre=None,tint=None):
    global out
    b=base[y0:y0+h,x0:x0+w]; s=cv2.imread(f)
    if pre: s=pre(s)
    s=cv2.resize(s,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)
    ign=np.full((h,w),255,np.uint8)
    for (a,c,d,e) in patches: ign[int(c):int(e),int(a):int(d)]=0
    M=np.eye(2,3,dtype=np.float32); cc,M=cv2.findTransformECC(gr(b),gr(s),M,cv2.MOTION_AFFINE,(3,300,1e-7),ign,5); print(f,'ecc',round(cc,3),M.round(4).tolist())
    s=cv2.warpAffine(s,M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    k=(cv2.erode(ign,np.ones((9,9)))>0)&(np.abs(cv2.GaussianBlur(gr(b)-gr(s),(0,0),3))<.35); bl=lambda i:cv2.GaussianBlur(i,(0,0),2)
    F=lambda i:np.concatenate([i/255,(i/255)**2,np.ones(i.shape[:2]+(1,))],2)
    C=np.linalg.lstsq(F(bl(s))[k],bl(b)[k],rcond=None)[0]; p=(F(s)@C).astype(np.float32); print('  colour err',np.abs(p[k]-b[k]).mean().round(2))
    if tint: 
        for (a,c,d,e),g in tint.items(): p[c:e,a:d]*=np.array(g,np.float32)
    for (a,c,d,e) in patches:
        a,c,d,e=[int(round(v)) for v in (a,c,d,e)]; q=np.pad(np.zeros((h,w),np.float32),20,mode='edge'); 
        q[c+20 if c>0 else 0:e+20,a+20 if a>0 else 0:d+20]=1; m=cv2.GaussianBlur(q,(0,0),1.6)[20:-20,20:-20][...,None]
        # what is round the edge decides the level there
        reg=out[y0:y0+h,x0:x0+w]; reg[:]=reg*(1-m)+p*m
def flip(s): # the arms on the jug upside down: a half turn inside a soft oval
    k=s.shape[1]/1000; cx,cy=130.5*k,775*k; rx,ry=22*k,37*k; r=int(48*k); X,Y=int(cx),int(cy); c=s[Y-r:Y+r,X-r:X+r].astype(np.float32); t=c[::-1,::-1]
    yy,xx=np.mgrid[-r:r,-r:r]; d=np.sqrt((xx/rx)**2+(yy/ry)**2); m=np.clip((1.08-d)/.12,0,1)[...,None]
    lo=lambda i:cv2.GaussianBlur(i,(0,0),26*k); t=t+(lo(c)-lo(t))
    s=s.copy(); s[Y-r:Y+r,X-r:X+r]=(c*(1-m)+t*m).clip(0,255).astype(np.uint8); return s
c=.44; job('cab.jpg',1775,50,440,660,[(28,268,84,376),(332,254,411,376),(28,396,159,497),(163,508,257,642)],flip,{(332,302,411,365):(.72,.9,1.02)})
l=.6125; job('left.jpg',0,0,980,735,[(0,0,417*l,1000*l),(649*l,63*l,979*l,321*l),(650*l,418*l,893*l,592*l),(1104*l,102*l,1404*l,384*l)])
cv2.imwrite('new2x.png',out.clip(0,255).astype(np.uint8))
lift=lambda i:(255*(i.clip(0,255)/255)**.6).astype(np.uint8)
cv2.imwrite('v_cab.jpg',cv2.resize(np.hstack([lift(base[50:710,1775:2215]),lift(out[50:710,1775:2215])]),None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC))
cv2.imwrite('v_left.jpg',cv2.resize(lift(out[0:735,0:980]),None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC))
