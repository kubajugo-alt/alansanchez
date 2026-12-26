import cv2,numpy as np
R='/home/user/alansanchez/'; l=cv2.imread(R+'art/layers/out_barometer.webp',-1).astype(np.float32)
N=96; S=8; c=48.
def m(f):
    g=np.zeros((N*S,N*S),np.uint8); f(g); return cv2.resize(g,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255
P=lambda x,y:(int(x*S),int(y*S))
body=m(lambda g:(cv2.circle(g,P(c,c),int(27*S),255,-1,16),cv2.fillPoly(g,[np.int32([P(c-6,c-24),P(c+6,c-24),P(c+3,c-34),P(c-3,c-34)])],255)))
cord=m(lambda g:cv2.line(g,P(c,c-33),P(c,2),255,int(1.3*S)))
yy,xx=np.mgrid[0:N,0:N]; r=np.hypot(xx-c,yy-c)
lit=np.clip(.75-.022*((xx-c)+(yy-c))/1.4,.35,1.25)[...,None]
wood=np.array([22,36,62.])*lit+np.random.default_rng(2).normal(0,3,(N,N,1)); bev=np.exp(-((r-23.5)/1.1)**2)[...,None]; wood=wood*(1-.6*bev)
sh=cv2.GaussianBlur(np.roll(body,(5,4),(0,1)),(0,0),3.5)*.6
col=np.zeros((N,N,3)); a=sh.copy()
def over(cc,al):
    global col,a
    al=al[...,None]; A=a[...,None]; o=al+A*(1-al); col=np.where(o>0,(cc*al+col*A*(1-al))/np.maximum(o,1e-4),0); a=o[...,0]
over(np.array([14,20,30.]),cord*.8); over(wood,body)
f=np.zeros((N,N,4),np.float32); f[22:74,22:74]=l; over(f[...,:3]*np.array([.52,.60,.66]),f[...,3]/255)
cv2.imwrite('out/art/layers/out_barometer.webp',np.dstack([col.clip(0,255),a*255]).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,95])
