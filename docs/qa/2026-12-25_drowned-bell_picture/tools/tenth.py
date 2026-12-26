# random tenth of the joints that passed by measure alone: the two paintings laid over each other (red = before, cyan = after) at their places. usage: python3 tenth.py <coverage.csv> <outPrefix> [n]
import csv,json,random,sys,cv2,numpy as np,glob
random.seed(25);R='/home/user/alansanchez/';S=json.load(open('spr.json'))
rows=[r for r in csv.DictReader(open(sys.argv[1])) if r['unit'].startswith('joint ') and r['basis']=='automated' and r['verdict']=='ok']
import re
W=lambda s:re.search(r'walk|_w24|_lu_|\d\d$',s)
pick=random.sample(rows,max(1,len(rows)//10));pos={}
want={}
for r in pick:
    _,w,a,_,b=r['unit'].split(' ');want[(w,a,b)]=r
for f in glob.glob('r*/*/rows.jsonl'):
    P={}
    for l in open(f):
        q=json.loads(l)
        for w,a in q['a'].items():
            p=P.get(w);P[w]=a
            if p and p[0]!=a[0] and (w,p[0],a[0]) in want and (w,p[0],a[0]) not in pos: pos[(w,p[0],a[0])]=(p,a,f.split('/')[1],q['t'])
def pic(a,x0,y0,k,sz):
    im=cv2.imread(R+S[a[0].rstrip('~')]['f'],-1);im=im[:,::-1] if a[1]!=(1 if a[0].endswith('~') else 0) else im
    w,h=max(1,int(a[4]*k)),max(1,int(a[5]*k));im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA);o=np.zeros((sz,sz),np.float32)+60
    X,Y=int((a[2]-x0)*k),int((a[3]-y0)*k);g=im[...,:3].mean(2);m=im[...,3]/255.
    x1,y1=max(0,X),max(0,Y);x2,y2=min(sz,X+w),min(sz,Y+h)
    if x2>x1 and y2>y1: s=(slice(y1-Y,y2-Y),slice(x1-X,x2-X));o[y1:y2,x1:x2]=o[y1:y2,x1:x2]*(1-m[s])+(g[s]*.8+50)*m[s]
    return o
C=[]
for k,(p,a,rec,t) in sorted(pos.items()):
    x0=min(p[2],a[2]);y0=min(p[3],a[3]);W2=max(p[2]+p[4],a[2]+a[4])-x0;H=max(p[3]+p[5],a[3]+a[5])-y0;sz=170;z=sz/max(W2,H,1)
    A,B=pic(p,x0,y0,z,sz),pic(a,x0,y0,z,sz);c=np.dstack([B,B,A]).clip(0,255).astype(np.uint8);cv2.putText(c,k[1][-24:],(1,8),0,.27,(0,255,255),1);cv2.putText(c,'>'+k[2][-23:],(1,17),0,.27,(0,255,255),1);C.append(c)
print(len(rows),'passed by measure;',len(pick),'picked;',len(C),'drawn')
n=11*9
for i in range(0,len(C),n):
    q=C[i:i+n];q+=[np.zeros_like(q[0])]*(-len(q)%11);cv2.imwrite(f'{sys.argv[2]}_{i//n}.jpg',np.vstack([np.hstack(q[j:j+11]) for j in range(0,len(q),11)]),[1,86])
