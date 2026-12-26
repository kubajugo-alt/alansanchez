# every change of painting in a recording, measured on the paintings themselves as placed on screen.
# usage: python3 joints.py <recDir> <dump.json> [spriteDirList]   -> joints.json, and prints the suspects
import json,sys,os,cv2,numpy as np
cv2.setNumThreads(1)
R='/home/user/alansanchez/';D=sys.argv[1];d=json.load(open(sys.argv[2]))
SRC={k[4:]:R+v[2].split('8110/')[1].split('?')[0] for k,v in d['img'].items() if k.startswith('spr:')}
def path(k):
    k=k.rstrip('~')
    if k in SRC: return SRC[k]
    for p in ('art/sprites/','art/review/candidates/'):
        if os.path.exists(R+p+k+'.webp'): return R+p+k+'.webp'
C={}
def spr(k):
    if k not in C:
        p=path(k);C[k]=cv2.imread(p,cv2.IMREAD_UNCHANGED) if p else None
        if len(C)>400: C.pop(next(iter(C)))
    return C[k]
def meas(k,fl,x,y,w,h):
    im=spr(k)
    if im is None or im.shape[2]<4 or w<2: return None
    s=1.0; W,H=max(2,int(round(w))),max(2,int(round(h)))
    a=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)
    if bool(fl)!=k.endswith('~'): a=a[:,::-1]
    m=a[...,3]>128
    if not m.any(): return None
    ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];top,bot=ys[0],ys[-1];hh=bot-top+1
    def cx(a0,a1):
        q=np.where(m[top+int(hh*a0):top+max(int(hh*a1),int(hh*a0)+1)].any(0))[0];return (q[0]+q[-1])/2+x if len(q) else None
    b,g,r=[a[...,i].astype(int) for i in range(3)];hsv=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2HSV)
    sk=m&(hsv[...,0]>3)&(hsv[...,0]<17)&(hsv[...,1]>70)&(hsv[...,1]<175)&(hsv[...,2]>120)
    return dict(top=top+y,bot=bot+y,l=xs[0]+x,r=xs[-1]+x,h=hh,head=cx(0,.12),hip=cx(.45,.55),foot=cx(.93,1),area=int(m.sum()),mean=[float(a[...,i][m].mean()) for i in (2,1,0)],skin=[float(a[...,i][sk].mean()) for i in (2,1,0)] if sk.sum()>60 else None,mask=(m,x,y))
def iou(p,q):
    (m,x,y),(n,u,v)=p['mask'],q['mask'];x0=int(min(x,u));y0=int(min(y,v));W=int(max(x+m.shape[1],u+n.shape[1]))-x0+2;H=int(max(y+m.shape[0],v+n.shape[0]))-y0+2
    A=np.zeros((H,W),bool);B=A.copy();A[int(y-y0):int(y-y0)+m.shape[0],int(x-x0):int(x-x0)+m.shape[1]]=m;B[int(v-y0):int(v-y0)+n.shape[0],int(u-x0):int(u-x0)+n.shape[1]]=n
    return float((A&B).sum()/max(1,(A|B).sum()))
last={};J=[]
for ln in open(D+'/rows.jsonl'):
    r=json.loads(ln)
    for w,a in r['a'].items():
        key=(a[0],a[1]);o=last.get(w)
        if o and (o[0][0],o[0][1])!=key and o[2]==r['r'] and r['t']-o[1]<80:
            p=meas(*o[0][:6]);q=meas(*a[:6])
            if p and q:
                f=lambda n:round(q[n]-p[n],1) if q[n] is not None and p[n] is not None else None
                col=lambda n:round(max(abs(i-j) for i,j in zip(p[n],q[n])),1) if p[n] and q[n] else None
                J.append(dict(t=r['t'],k=r.get('k'),who=w,a=o[0][0],b=a[0],fl=[o[0][1],a[1]],top=f('top'),bot=f('bot'),h=round(100*(q['h']/p['h']-1),1),head=f('head'),hip=f('hip'),foot=f('foot'),iou=round(iou(p,q),3),mean=col('mean'),skin=col('skin'),fade=a[7],line=r['l'],f=r['f'],dx=round(a[10]-o[0][10],1),still=r['s'],size=round(q['h'])))
        last[w]=(a,r['t'],r['r'])
json.dump(J,open(D+'/joints.json','w'),default=float)
S=[j for j in J if j['f']<.9 and not(j['still'] and j['still'][1]>.95)]
print(D,len(J),'joints',len(S),'visible')
def bad(j):
    w='walk' in j['a'] and 'walk' in j['b']
    return (abs(j['bot'] or 0)>2 or abs(j['h'])>4 or (j['iou']<.6 and not w) or (abs((j['head'] or 0)-(j['dx'] or 0))>8 and not w) or (j['skin'] or 0)>8 or (j['mean'] or 0)>12)
for j in S:
    if bad(j): print(j['t'],j['k'],j['who'],j['a'],'>',j['b'],'top',j['top'],'bot',j['bot'],'h%',j['h'],'head',j['head'],'foot',j['foot'],'dx',j['dx'],'iou',j['iou'],'mean',j['mean'],'skin',j['skin'],'fade',j['fade'],'fl' if j['fl'][0]!=j['fl'][1] else '')
