# faces (yunet) in every sprite of a game: out/faces<n>.json  {key:[[x,y,w,h,score,ang,[lm...]]...]}
import cv2,json,sys,os,numpy as np
import os
HERE=os.path.dirname(os.path.abspath(__file__));WORK=os.environ.get('BREATH_WORK','/tmp/breath')
from multiprocessing import Pool
cv2.setNumThreads(1)
n=int(sys.argv[1]);REPO=os.path.dirname(os.path.dirname(HERE));R=REPO+('/' if n==1 else '/sequel/')
S=json.load(open(WORK+f'/g{n}.json'))['S'];M=REPO+'/scripts/models/yunet.onnx'
D=None
def det(img,th):
    global D
    if D is None: D=cv2.FaceDetectorYN_create(M,'',(img.shape[1],img.shape[0]),0.5,0.3,50)
    D.setInputSize((img.shape[1],img.shape[0]));D.setScoreThreshold(th);r=D.detect(img)[1];return [] if r is None else r
def one(k):
    s=S[k];p=R+(s.get('src') or f'art/sprites/{k}.webp').split('?')[0]
    im=cv2.imread(p,-1)
    if im is None:return k,None
    if im.shape[2]==3: im=np.dstack([im,np.full(im.shape[:2],255,np.uint8)])
    a=im[...,3:]/255.;bg=(im[...,:3]*a+150*(1-a)).astype(np.uint8);pad=60
    bg=cv2.copyMakeBorder(bg,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(150,150,150));H,W=bg.shape[:2];sx=im.shape[1]/s['w']
    out=[]
    for rot in(0,1,2):
        if rot and out:break
        g=bg if rot==0 else cv2.rotate(bg,cv2.ROTATE_90_CLOCKWISE if rot==1 else cv2.ROTATE_90_COUNTERCLOCKWISE)
        for sc in((1.,.6,1.6) if rot==0 else(1.,)):
            q=cv2.resize(g,None,fx=sc,fy=sc) if sc!=1 else g
            for r in det(q,.55 if rot==0 else .7):
                pts=np.array([[r[0],r[1]],[r[0]+r[2],r[1]+r[3]]]+[[r[4+2*i],r[5+2*i]] for i in range(5)])/sc
                if rot==1: pts=np.stack([pts[:,1],H-pts[:,0]],1)
                if rot==2: pts=np.stack([W-pts[:,1],pts[:,0]],1)
                pts=(pts-pad)/sx
                x0,y0=pts[:2].min(0);x1,y1=pts[:2].max(0)
                c=np.array([(x0+x1)/2,(y0+y1)/2]);w=x1-x0
                dup=[i for i,o in enumerate(out) if np.hypot(o[0]+o[2]/2-c[0],o[1]+o[3]/2-c[1])<.6*max(w,o[2])]
                e=[float(round(v,1)) for v in(x0,y0,x1-x0,y1-y0)]+[float(round(r[14],2)),rot,[[float(round(u,1)) for u in p] for p in pts[2:]]]
                if dup:
                    if e[4]>out[dup[0]][4]: out[dup[0]]=e
                else: out.append(e)
    return k,out
with Pool(3) as p: r=dict(p.imap_unordered(one,list(S),8))
json.dump(r,open(WORK+f'/faces{n}.json','w'));c={}
for v in r.values(): q=len(v) if v is not None else -1;c[q]=c.get(q,0)+1
print(n,c)
