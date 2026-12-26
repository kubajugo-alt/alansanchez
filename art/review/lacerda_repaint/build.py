import cv2,numpy as np
old=cv2.imread('/home/user/alansanchez/art/bg2x/antiques.jpg').astype(np.float32); out=cv2.imread('g1a.png').astype(np.float32)
def lay(out,src,polys,fe,tone=True,valid=None):
    m=np.zeros((1440,2560),np.uint8); [cv2.fillPoly(m,[np.int32(p)],255) for p in polys]; m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),fe)
    if valid is not None: m*=cv2.erode(valid,np.ones((5,5)),borderValue=0)/255.
    if tone:
        rim=((m>.05)&(m<.95)).astype(np.float32)[...,None]; w=cv2.GaussianBlur(rim,(0,0),40)[...,None]+1e-3
        src=src+cv2.GaussianBlur((out-src).clip(-14,14)*rim,(0,0),40)/w*.8
    return out*(1-m[...,None])+src*m[...,None]
R=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
W={n:cv2.imread(f'w_{n}.png',-1) for n in('cab','mid','left')}; S=lambda n:W[n][...,:3].astype(np.float32)
out=lay(out,S('left'),[R(-60,-60,972,730)],5)
out=lay(out,S('mid'),[R(1310,150,1700,560),R(1275,540,1738,868)],6)
out=lay(out,S('cab'),[R(1797,72,2215,740)],4)
out=lay(out,old,[R(2186,66,2240,893)],2)

v=W['left'][...,3]
out=lay(out,S('left'),[R(160,700,262,744)],1.5,False)
u8=lambda o: np.clip(o+.5,0,255).astype(np.uint8)
def grain(o,m,src): # painted grain back on inpainted places
    g=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1.5)[...,None]; y0,x0,h,w=src; ys,xs=np.where(m>0); a=out[y0:y0+h,x0:x0+w]; gr=a-cv2.GaussianBlur(a,(0,0),3)
    t=np.zeros_like(out); H,Wd=m.shape; T=np.tile(np.concatenate([np.concatenate([gr,gr[:,::-1]],1),np.concatenate([gr[::-1],gr[::-1,::-1]],1)],0),(H//(2*h)+1,Wd//(2*w)+1,1))[:H,:Wd]; return o+T*g
def heal(m,rad,src): 
    global out; r=cv2.inpaint(u8(out),m,rad,cv2.INPAINT_TELEA).astype(np.float32); b=cv2.GaussianBlur(r,(0,0),2.2); k=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1)[...,None]
    out=grain(out*(1-k)+b*k,m,src)
Z=lambda: np.zeros((1440,2560),np.uint8)
def clone(poly,dx,dy,fe):
    global out; src=np.roll(out,(-dy,-dx),(0,1)); out=lay(out,src,[poly],fe,True)
out=lay(out,S('left'),[R(60,690,345,741)],2,False)
clone([(140,743),(300,741),(300,757),(140,763)],140,-9,2.2)
clone([(40,741),(145,741),(145,761),(40,763)],250,-8,3)
clone([(561,672),(607,672),(607,710),(561,710)],30,-48,1.6)
out=lay(out,old,[[(512,713),(558,709),(640,709),(640,730),(512,734)]],1.2,True)
clone([(492,717),(520,717),(520,732),(492,734)],0,10,1.5)
sh=Z(); cv2.ellipse(sh,(95,752),(75,13),-4,0,360,255,-1); out*=1-.3*cv2.GaussianBlur(sh.astype(np.float32)/255,(0,0),9)[...,None]
m=Z(); m[772:800,1366:1396]=0; cv2.fillPoly(m,[np.int32([(1365,820),(1396,812),(1398,826),(1368,834)])],255); heal(m,5,(815,1420,25,100))
m=Z(); cv2.line(m,(926,393),(928,424),255,4); heal(m,4,(560,480,60,60))
# the four tagged clocks at their times: F 03:12, B 13:28, C 06:01, J.C. 18:23
import math
for (cx,cy),(h,mi) in zip([(714,342),(789,335.2),(858,341),(932,338.8)],[(3,12),(1,28),(6,1),(6,23)]):
    yy,xx=np.mgrid[0:1440,0:2560]; rad=np.hypot(xx-cx,yy-cy); L=out.mean(2); ring=(rad<13); med=np.median(out[ring&(L>np.percentile(L[ring],45))],0)
    k=np.clip((12.6-rad)/1.6,0,1)[...,None]; keep=cv2.GaussianBlur(out,(0,0),6); fill=med*(1-.0*rad[...,None]); n=np.random.default_rng(2).normal(0,2.2,rad.shape+(1,)); n=cv2.GaussianBlur(n,(0,0),.8)[...,None]*1.6
    ang=np.arctan2(yy-cy,xx-cx); out=out*(1-k)+(fill+n+(-(xx-cx)-(yy-cy))[...,None]*.25)*k
    q=8; x0,y0=int(cx)-30,int(cy)-30; g=np.zeros((60*q,60*q),np.uint8); P=lambda x,y:(int((x-x0+.5)*q),int((y-y0+.5)*q))
    for a,l,w,t in (((h+mi/60)*30,8.6,2.3,2),(mi*6,14.2,1.5,3)):
        a=math.radians(a); dx,dy=math.sin(a),-math.cos(a); cv2.fillPoly(g,[np.int32([P(cx-dx*t+dy*w*.4,cy-dy*t-dx*w*.4),P(cx+dx*l*.7+dy*w*.55,cy+dy*l*.7-dx*w*.55),P(cx+dx*l,cy+dy*l),P(cx+dx*l*.7-dy*w*.55,cy+dy*l*.7+dx*w*.55),P(cx-dx*t-dy*w*.4,cy-dy*t+dx*w*.4)])],255,16)
    cv2.circle(g,P(cx,cy),int(1.9*q),255,-1,16)
    g=cv2.resize(g,(60,60),interpolation=cv2.INTER_AREA).astype(np.float32)/255; G=np.zeros(rad.shape,np.float32); G[y0:y0+60,x0:x0+60]=g; sh=cv2.GaussianBlur(np.roll(G,(1,1),(0,1)),(0,0),1)[...,None]
    out=out*(1-.3*sh); out=out*(1-.93*G[...,None])+np.array([10,16,22])*.93*G[...,None]
# the case empty: the old painting's own empty case (same frame, same place), in the new one's tone
lc=cv2.imread('/home/user/alansanchez/art/layers/antiques_case.webp',-1).astype(np.float32); hh,ww=lc.shape[:2]; lc=cv2.resize(lc,(ww*2,hh*2),interpolation=cv2.INTER_CUBIC)
oe=old.copy(); a=lc[...,3:].clip(0,255)/255; reg=oe[582:582+hh*2,1372:1372+ww*2]; reg[:]=reg*(1-a)+lc[...,:3]*a
full=out.copy(); cv2.imwrite('/dev/shm/lac/oe.png',u8(oe))
cv2.imwrite('new.png',u8(out)); pass
