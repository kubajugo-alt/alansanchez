# a standing figure that slides sideways between two paintings (his legs fit far better when shifted). usage: python3 slide.py recDir... -> slide.json
import json,sys,cv2,numpy as np,re
S=json.load(open('spr.json'));R='/home/user/alansanchez/';C={}
def mask(a,x0,y0,W,H):
    k=a[0].rstrip('~');key=(k,a[1]!=a[0].endswith('~'),round(a[4]),round(a[5]))
    if key not in C:
        im=cv2.imread(R+S[k]['f'],-1);im=im[:,::-1] if key[1] else im;C[key]=cv2.resize(im,(max(1,round(a[4])),max(1,round(a[5]))),interpolation=cv2.INTER_AREA)[...,3]>120
    m=C[key];o=np.zeros((H,W),bool);X,Y=round(a[2]-x0),round(a[3]-y0);h,w=m.shape;h=min(h,H-Y);w=min(w,W-X);o[Y:Y+h,X:X+w]=m[:h,:w];return o
res={}
for D in sys.argv[1:]:
    prev={}
    for l in open(D+'/rows.jsonl'):
        r=json.loads(l)
        if (r.get('f') or 0)>.8 or (r.get('s') and r['s'][1]>.95): prev={};continue
        for w,a in r['a'].items():
            b=prev.get(w);prev[w]=a
            if not b or b[0]==a[0] or a[8]<.5: continue
            if re.search('walk|_w24|lwalk|lpass|climb|pair|shadow',a[0]+b[0]) or abs(a[10]-b[10])>1 or abs(a[11]-b[11])>1 or a[1]!=b[1]: continue
            k=(w,b[0],a[0])
            if k in res: res[k][2]+=1;continue
            x0=min(a[2],b[2])-45;y0=min(a[3],b[3]);W=int(max(a[2]+a[4],b[2]+b[4])-x0)+46;H=int(max(a[3]+a[5],b[3]+b[5])-y0)+2
            A=mask(b,x0,y0,W,H);B=mask(a,x0,y0,W,H);t=int(H*.55);A=A[t:];B=B[t:];best=(0,0);z=0
            for s in range(-40,41):
                q=np.roll(B,s,1);u=(A&q).sum()/max(1,(A|q).sum())
                if s==0:z=u
                if u>best[0]:best=(u,s)
            res[k]=[-best[1],round(float(best[0]-z),3),1,round(float(best[0]),3),D.split('/')[-1],r['t']]
o=sorted([[*k,*v] for k,v in res.items()],key=lambda q:-abs(q[3]));json.dump(o,open('slide.json','w'))
print(len(o),'joints of a standing figure;',sum(abs(q[3])>=5 and q[6]>.8 and q[4]>.08 for q in o),'slide 5 px or more with the same leg pose')
for q in o:
    if abs(q[3])>=5 and q[6]>.78 and q[4]>.08: print(q)
