# water films on black -> atlases with alpha (webp): arm, crest, whirl, splash
import cv2,numpy as np,sys
from PIL import Image
import os; OUT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/art/layers/'
def rd(f,sel,size):
    c=cv2.VideoCapture(f); o=[];i=0
    while 1:
        ok,x=c.read()
        if not ok: break
        if i in sel: o.append(cv2.resize(x,size,interpolation=cv2.INTER_AREA).astype(np.float32)/255)
        i+=1
    return o
def key(f,body,floor=.02,gain=1.7,tint=(1,1,1),deep=(.055,.085,.02),light=1.0,fill=True):
    "f bgr on black; body = how solid the water inside its outline is"
    L=f.max(2); a=np.clip((L-floor)*gain,0,1)
    if body:
        b=(cv2.GaussianBlur(L,(0,0),1.2)>floor*1.6).astype(np.uint8); b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((9,9)))
        cs,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); s=np.zeros_like(b)
        for q in cs:
            if cv2.contourArea(q)>L.size*.004: cv2.drawContours(s,[q],-1,1,-1)
        if not fill: s=s*cv2.morphologyEx((cv2.GaussianBlur(L,(0,0),2)>.022).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)))
        s=cv2.GaussianBlur(cv2.erode(s,np.ones((3,3))).astype(np.float32),(0,0),1); A=np.maximum(a,s*body)
    else: A=a
    g=f.mean(2,keepdims=True)*(1-.35)+f*.35; col=g*np.float32(tint)*light   # keep a third of its own colour, the rest the pool's green
    pm=col+np.float32(deep)*np.clip(A-a,0,1)[...,None]                      # premultiplied: light on the water, dark green where it's only body
    c=np.where(A[...,None]>.004,pm/np.maximum(A,.004)[...,None],0); return np.dstack([np.clip(c,0,1),A])
def atlas(name,fr,cols,q=78):
    h,w=fr[0].shape[:2]; rows=-(-len(fr)//cols); S=np.zeros((rows*h,cols*w,4),np.float32)
    for i,f in enumerate(fr): S[i//cols*h:i//cols*h+h,i%cols*w:i%cols*w+w]=f
    im=Image.fromarray((S[...,[2,1,0,3]]*255+.5).astype(np.uint8)); im.save(OUT+f'film_{name}.webp',quality=q,alpha_quality=85,method=4)
    import os; print(name,len(fr),(w,h),S.shape[:2],os.path.getsize(OUT+f'film_{name}.webp')//1024,'KB')
    bg=np.full(S.shape[:2]+(3,),(.10,.13,.07),np.float32); p=S[...,:3]*S[...,3:]+bg*(1-S[...,3:]); cv2.imwrite(f'at_{name}.png',cv2.resize(p*255,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
G=(1.0,1.18,.86); n=sys.argv[1]
if n=='arm':
    f=[x[:,30:-30] for x in rd('arm.mp4',set(range(6,121,2)),(300,480))]
    # the model drew every edge as a bright wire, which reads as glass: thin highlights cut to a third, the broad ones kept
    K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))
    def soft(x):
        L=np.clip(x,0,1).max(2); T=cv2.GaussianBlur(cv2.morphologyEx(L,cv2.MORPH_TOPHAT,K),(0,0),.7); return np.clip(x,0,1)*((L-.62*T)/np.maximum(L,.01))[...,None]
    fr=[key(soft(x)**1.05,.80,.04,1.15,(.66,.92,.62),deep=(.045,.10,.04),light=1.0) for x in f]; fr=[np.dstack([x[...,:3],x[...,3]*np.clip((np.arange(x.shape[0])[::-1][:,None])/46,0,1)**1.3]) for x in fr]; atlas('arm',fr,10)
if n=='crest':
    f=rd('crest.mp4',set(range(0,121,4)),(480,360)); X=np.arange(480)[None]; Y=np.arange(360)[:,None]
    e=np.clip(X/150,0,1)**1.3*np.clip((359-Y)/60,0,1)*np.clip((479-X)/20,0,1)
    fr=[key(x,.8,.03,1.6,G,light=1.1,fill=False) for x in f]; fr=[np.dstack([x[...,:3],x[...,3]*e]) for x in fr]; atlas('crest',fr,6)
if n=='whirl':
    f=rd('whirl.mp4',set(range(0,121)),(512,288)); g=[cv2.resize(x,(128,72)) for x in f]
    b=sorted((np.mean([np.abs(g[a+j]-g[a+L+j]).mean() for j in(0,2,4)]),a,L) for a in range(4,60) for L in range(44,100) if a+L+6<121)[0]; print('loop',b,'step',np.abs(g[20]-g[21]).mean())
    _,a,L=b; o=[]
    for i in range(0,L,2):
        j=i-(L-20); x=f[a+i]
        if j>=0 and a+i-L>=0: k=(j+1)/21; x=x*(1-k)+f[a+i-L]*k
        elif j>=0: k=max(0,(j+1)/21); x=x*(1-k)+f[max(0,a+i-L)]*k
        o.append(x)
    X=np.linspace(-1,1,512)[None];Y=np.linspace(-1,1,288)[:,None]; r=np.sqrt((X/.93)**2+(Y/.95)**2); e=np.clip((1-r)/.22,0,1); hole=np.clip(1-np.sqrt(((X+.0)/.5)**2+((Y-.1)/.55)**2),0,1)
    fr=[]
    for x in o:
        z=key(x,0,.02,1.9,G,light=1.05); A=z[...,3]; A2=np.maximum(A,np.clip(hole*1.8,0,.88)); c=z[...,:3]*(A/np.maximum(A2,.004))[...,None]; fr.append(np.dstack([c,A2*e]))
    atlas('whirl',fr,8)
if n=='splash':
    f=rd('splash2.mp4',set(range(3,91,2)),(400,300)); X=np.arange(400)[None]; Y=np.arange(300)[:,None]
    e=np.clip((X-8)/170,0,1)**1.4*np.clip((395-X)/60,0,1)*np.clip(Y/60,0,1)*np.clip((286-Y)/40,0,1)
    K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)); g=[]
    for x in f: # the dark bits the model threw into the spray, filled from the water round them
        L=x.max(2); C=cv2.GaussianBlur(cv2.morphologyEx(L,cv2.MORPH_CLOSE,K),(0,0),3); m=cv2.GaussianBlur(np.clip((C-L-.07)*12,0,1),(0,0),1.2)[...,None]; q=cv2.GaussianBlur(cv2.morphologyEx(x,cv2.MORPH_CLOSE,K),(0,0),2); n=cv2.GaussianBlur(np.random.default_rng(3).normal(0,1,L.shape).astype(np.float32),(0,0),.8)[...,None]; g.append(np.clip(x*(1-m)+(q*(.78+.25*n))*m,0,1))
    fr=[key(x,0,.10,1.7,(.80,1.02,.80),light=1.35) for x in g]; fr=[np.dstack([x[...,:3],x[...,3]*e]) for x in fr]; atlas('splash',fr,8)
