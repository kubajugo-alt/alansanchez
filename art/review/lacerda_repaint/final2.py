import cv2,numpy as np,comp,math
import build_fns as B
lay,R,u8=B.lay,B.R,B.u8
out=cv2.imread('v1_antiques.png').astype(np.float32); O='out/art/'
def fit(n,box,base):
    comp.base=u8(base); w,v=comp.fit(n,box); return w.astype(np.float32)
G=cv2.imread('/dev/shm/lac/guide.png').astype(np.float32)
w=fit('clock',(850,40,1550,1090),G)
m=[[(979,20),(1330,20),(1330,560),(1312,590),(1308,1054),(979,1054)]]
vr=np.repeat((np.clip((np.arange(1440)-48)/90,0,1)*255).astype(np.uint8)[:,None],2560,1); out=lay(out,w,m,5,True,vr)
w=fit('box',(1700,500,2320,965),out)
out=lay(out,w,[R(1797,520,2181,884)],2,True)
# the music box a shade quieter
q=np.zeros((1440,2560),np.float32); cv2.ellipse(q,(1993,825),(58,62),0,0,360,1,-1); q=cv2.GaussianBlur(q,(0,0),9)[...,None]; hi=(out.mean(2,keepdims=True)/255).clip(0,1); out*=1-.32*q*hi
# ---- the clock's dial: hands at 16:40
cx,cy=1143.8,466.
yy,xx=np.mgrid[0:1440,0:2560]; rad=np.hypot(xx-cx,yy-cy); L=out.mean(2); ring=(rad<33)&(L>np.percentile(L[rad<33],55)); med=np.median(out[ring],0)
A=np.stack([xx[ring]-cx,yy[ring]-cy,np.ones(ring.sum())],1); pl=np.linalg.lstsq(A,out[ring],rcond=None)[0]; fill=np.stack([(pl[0,c]*(xx-cx)+pl[1,c]*(yy-cy)+pl[2,c]) for c in range(3)],2)
n=cv2.GaussianBlur(np.random.default_rng(1).normal(0,5,rad.shape),(0,0),1.2)[...,None]*1.6
k=np.clip((33.5-rad)/1.5,0,1)[...,None]; out=out*(1-k)+(fill+n)*k
q=8; x0,y0=1084,406; g=np.zeros((120*q,120*q),np.uint8); P=lambda x,y:(int((x-x0+.5)*q),int((y-y0+.5)*q))
for a,l,ww,t in ((140,24,4.6,6),(240,39,3.2,8)):
    a=math.radians(a); dx,dy=math.sin(a),-math.cos(a); pt=lambda d,s:P(cx+dx*d+dy*s,cy+dy*d-dx*s)
    cv2.fillPoly(g,[np.int32([pt(-t,ww*.35),pt(l*.6,ww*.3),pt(l*.74,ww*.62),pt(l,0),pt(l*.74,-ww*.62),pt(l*.6,-ww*.3),pt(-t,-ww*.35)])],255,16)
cv2.circle(g,P(cx,cy),int(3.4*q),255,-1,16)
g=cv2.resize(g,(120,120),interpolation=cv2.INTER_AREA).astype(np.float32)/255; GG=np.zeros(rad.shape,np.float32); GG[y0:y0+120,x0:x0+120]=g; sh=cv2.GaussianBlur(np.roll(GG,(3,2),(0,1)),(0,0),1.6)[...,None]
out*=1-.35*sh; out=out*(1-.93*GG[...,None])+np.array([12,17,23])*.93*GG[...,None]
# ---- the pendulum: rod and bob cut out, the case behind them painted in
rx=1143.3; bx,by,br=1143.2,811.,34.5; top=584
S=8; X0,Y0,X1,Y1=1090,570,1200,870; pm=np.zeros(((Y1-Y0)*S,(X1-X0)*S),np.uint8); z=S/6
Zp=lambda *p: np.int32([(x*z,y*z) for x,y in p])
for p in (Zp((288,112),(344,112),(346,470),(349,1175),(284,1175),(286,470)),Zp((270,470),(379,470),(377,502),(272,502)),Zp((266,1166),(369,1166),(367,1200),(357,1202),(357,1262),(275,1262),(275,1202),(266,1200)),Zp((305,1640),(326,1640),(319,1698),(311,1698))): cv2.fillPoly(pm,[p],255)
cv2.circle(pm,(int(315*z),int(1450*z)),int(201*z),255,-1)
pm=cv2.resize(pm,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA); full=np.zeros((1440,2560),np.uint8); full[Y0:Y1,X0:X1]=pm
hole=cv2.dilate((full>4).astype(np.uint8),np.ones((5,5)))*255; hole[:591]=0
rest=u8(out); under=cv2.inpaint(rest,hole,5,cv2.INPAINT_TELEA)
# the case's dark back, evenly, with its own grain
soft=cv2.GaussianBlur(under,(0,0),5).astype(np.float32); h=cv2.GaussianBlur(hole.astype(np.float32)/255,(0,0),1)[...,None]; n=cv2.GaussianBlur(np.random.default_rng(4).normal(0,4,full.shape),(0,0),1.3)[...,None]
base=u8(rest*(1-h)+(soft+n)*h); base[:591]=rest[:591]
al=full.copy(); al[:590]=0
cv2.imwrite(O+'layers/antiques_pendulum.webp',np.dstack([rest,al])[Y0:Y1,X0:X1],[cv2.IMWRITE_WEBP_LOSSLESS,1] if 0 else [cv2.IMWRITE_WEBP_QUALITY,95]); print('pendulum layer',X0/2,Y0/2,'pivot',(X0+315/6)/2,294)
half=lambda a: cv2.resize(a,(1280,720),interpolation=cv2.INTER_AREA)
cv2.imwrite(O+'bg2x/antiques.jpg',base,[1,92]); cv2.imwrite(O+'bg/antiques.jpg',half(base),[1,92]); cv2.imwrite('new_rest.png',rest)
cv2.imwrite('/dev/shm/lac/pz.png',np.hstack([cv2.resize(i[Y0:Y1,X0:X1],None,fx=4,fy=4,interpolation=2) for i in (rest,base)]))
