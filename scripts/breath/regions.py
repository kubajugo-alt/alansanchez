# Works out, for every sprite of a game, where each person's head, neck and chest are and which blobs (hands, props) must keep still.
# in: out/g<n>.json (sprites), out/faces<n>.json (detected faces), tools/hand<n>.py (hand corrections)   out: out/reg<n>.json
import cv2,json,sys,re,numpy as np,importlib.util
import os
HERE=os.path.dirname(os.path.abspath(__file__));WORK=os.environ.get('BREATH_WORK','/tmp/breath')
from multiprocessing import Pool
cv2.setNumThreads(1)
n=int(sys.argv[1]);REPO=os.path.dirname(os.path.dirname(HERE));R=REPO+('/' if n==1 else '/sequel/')
G=json.load(open(WORK+f'/g{n}.json'));S=G['S'];FC=G['F'] or {};D=json.load(open(WORK+f'/faces{n}.json'))
spec=importlib.util.spec_from_file_location('hand',HERE+f'/hand{n}.py');H=importlib.util.module_from_spec(spec);spec.loader.exec_module(H)
def load(k):
    s=S[k];im=cv2.imread(R+(s.get('src') or f'art/sprites/{k}.webp').split('?')[0],-1)
    if im.shape[2]==3: im=np.dstack([im,np.full(im.shape[:2],255,np.uint8)])
    if im.shape[1]!=round(s['w']): im=cv2.resize(im,(round(s['w']),round(s['hh'])),interpolation=cv2.INTER_AREA)
    if k.endswith('~') : im=im
    return im
def many(k): # how many people the painting is known to hold
    for rx,c in H.COUNT:
        if re.search(rx,k): return c
    return 2 if S[k].get('rigid') else 1
def isback(k): return bool(re.search(r'_back(_|\d|$)|_climb_',k)) and not re.search(r'turn_side_back|stepback',k)
def run(k): m=re.match(r'(.*?)(\d+)(~?)$',k); return (m[1],int(m[2]),m[3]) if m else None
def pick(k):
    f=[x for x in (D.get(k) or [])]; c=many(k); s=S[k]
    if isback(k) and '_climb_' not in k: f=[]
    if c==0: return []
    if c==1:
        if not f: return []
        big=max(x[3] for x in f); f=[x for x in f if x[3]>.6*big]
        return [max(f,key=lambda x:x[4]-.6*abs(x[0]+x[2]/2-s['ax'])/max(1,s['w'])-(x[1]/s['hh'])*.3)]
    return sorted(sorted(f,key=lambda x:-x[4])[:c],key=lambda x:x[0]+x[2]/2)
PK={k:pick(k) for k in S}
fam=lambda k:re.sub(r'(_ib)?_?[a-z]?\d+.*$','',k)
# face height relative to the painted standing height, by character: for heads seen from behind
who=lambda k:re.sub(r'^(talk_[a-z]+|npc_[a-z0-9]+|pair_[a-z]+|x_\w+|[a-z0-9]+).*',r'\1',k)
rel={}
for k,f in PK.items():
    if many(k)==1:
        for x in f: rel.setdefault(who(k),[]).append(x[3]/S[k]['h'])
allr=float(np.median([v for r in rel.values() for v in r]));rel={k:float(np.median(v)) for k,v in rel.items()}
def person(k,f,A):
    s=S[k];x,y,w,h=f[:4];lm=np.array(f[6]);c=np.array([x+w/2,y+h/2]);eye=(lm[0]+lm[1])/2;mo=(lm[3]+lm[4])/2
    HH=1.42*max(h,1.12*w) if f[5]==0 else 1.42*max(w,1.12*h)
    u=eye-mo;u/=np.hypot(*u)+1e-6;roll=np.degrees(np.arctan2(u[0],-u[1]))
    if abs(roll)<24:u=np.array([0,-1.])
    r=np.array([-u[1],u[0]]);side=float(np.dot(lm[2]-eye,r))/w   # which way the nose points
    side=max(-.45,min(.45,side))
    back=-r*side*.34*HH
    head=c+u*.17*HH+back;neck=c-u*.50*HH+back*1.15
    return dict(HH=HH,head=head,neck=neck,u=u,src='face')
def blind(k,A):  # no face: the top of the figure at its head anchor
    s=S[k];HH=1.42*rel.get(who(k),allr)*s['h'];x=s['ax'];y=s.get('top',3)
    col=A[:,int(max(0,min(A.shape[1]-1,x-.18*HH))):int(x+.18*HH)+1]
    rows=np.where((col>128).mean(1)>.5)[0]
    if len(rows)<HH*.6: return None
    y=rows[0];band=A[int(y):int(y+.8*HH)]>128;xs=np.where(band[:, int(max(0,x-.6*HH)):int(x+.6*HH)])[1]
    if len(xs): x=max(0,x-.6*HH)+float(np.median(xs))
    return dict(HH=HH,head=np.array([x,y+.5*HH]),neck=np.array([x,y+1.05*HH]),u=np.array([0,-1.]),src='top')
def one(k):
    s=S[k]; ov=H.fix(k,s)
    if ov=='off' or many(k)==0: return k,None
    im=load(k);A=im[...,3];P=[person(k,f,A) for f in PK[k]]
    if ov and 'P' in ov: P=[dict(HH=q[2],head=np.array(q[:2],float),neck=np.array(q[3:5],float) if len(q)>3 else np.array([q[0],q[1]+.55*q[2]]),u=np.array([0,-1.]),src='hand') for q in ov['P']]
    if not P and many(k)==1:
        # a neighbour of the same run whose face was found, set against its feet
        r=run(k);b=None
        if r and not isback(k):
            for d in range(1,5):
                for j in(r[1]-d,r[1]+d):
                    for z in(0,2,3):
                        q=r[0]+(str(j).zfill(z) if z else str(j))+r[2]
                        if q in S and PK.get(q): b=q;break
                    if b:break
                if b:break
        if b:
            p=person(b,PK[b][0],None);d=np.array([s['ax']-S[b]['ax'],s['fy']-S[b]['fy']]);p['head']=p['head']+d;p['neck']=p['neck']+d;p['src']='near';P=[p]
        else:
            q=blind(k,A);P=[q] if q else []
    if not P: return k,dict(P=[],K=[],w=s['w'],h=s['hh'])
    # one HH per person; chest from the way the body goes on below the neck
    hgt,wid=A.shape;yy,xx=np.mgrid[0:hgt:3,0:wid:3];a=A[::3,::3]>128;e=int(1.5*max(p['HH'] for p in P)/3);r=a[-3:-1].any(0);a=np.vstack([a,np.repeat(r[None],e,0)]);yy,xx=np.mgrid[0:a.shape[0]*3:3,0:a.shape[1]*3:3];pts=np.stack([xx[a],yy[a]],1).astype(float)
    near=np.argmin(np.stack([np.hypot(*(pts-p['head']).T)/p['HH'] for p in P]),0)
    for i,p in enumerate(P):
        d=pts-p['neck'];q=np.hypot(*d.T)/p['HH'];m=(q>.35)&(q<1.35)&(near==i)&((d@p['u'])<.1*p['HH'])
        c=pts[m];v=(c.mean(0)-p['neck']) if len(c)>10 else -p['u']*p['HH'];v/=np.hypot(*v)+1e-6
        # below the neck, as far to the side as the painting itself goes: the direction with the most of him under it
        if p['u'][1]<-.9:
            t=max(-.28,min(.28,v[0]/max(.2,v[1]) if v[1]>0 else 0));base=np.arctan(t);best=None
            for th in ([0.] if re.search(H.STRAIGHT,k) else np.radians(np.arange(-85,86,5))):
                cc=p['neck']+np.array([np.sin(th),np.cos(th)])*.58*p['HH'];e=((pts-cc)/np.array([.58*p['HH'],.46*p['HH']]));e=((e**2).sum(1)<1)&(near==i)
                cov=e.sum()*9/(np.pi*.58*.46*p['HH']**2);sc=min(cov,.93)-.28*abs(th-base)
                if best is None or sc>best[0]: best=(sc,th)
            v=np.array([np.sin(best[1]),np.cos(best[1])])
        p['v']=v;p['chest']=p['neck']+v*.58*p['HH'];p['rx']=.58*p['HH'];p['ry']=.46*p['HH'];p['k']=1.;p['kh']=1.
        if p['src'] in('top','near'): p['k']=.6;p['kh']=.6
    # hands: skin of his own face's colour below the chin, not joined to the neck
    K=[]
    lab=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2LAB).astype(np.float32)
    for i,p in enumerate(P):
        if p['src']!='face' or i>=len(PK[k]): continue
        x,y,w,h=PK[k][i][:4];x0,x1,y0,y1=[int(max(0,v)) for v in(x+.25*w,x+.75*w,y+.3*h,y+.75*h)];f=lab[y0:y1,x0:x1].reshape(-1,3)
        if len(f)<20: continue
        m=np.median(f,0);dl=lab-m;sk=((np.hypot(dl[...,1],dl[...,2])<11)&(dl[...,0]>-46)&(dl[...,0]<62)&(np.hypot(lab[...,1]-128,lab[...,2]-128)>.62*np.hypot(m[1]-128,m[2]-128))&(lab[...,1]>131)&(A>128)).astype(np.uint8)
        sk=cv2.morphologyEx(sk,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));sk=cv2.morphologyEx(sk,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
        nl,L,st,ce=cv2.connectedComponentsWithStats(sk,connectivity=4);fa=(p['HH']*.72)**2
        for j in range(1,nl):
            ar=st[j,4]
            if ar<.02*fa or ar>.75*fa: continue
            bx,by,bw,bh=st[j,:4];cc=ce[j]
            if np.hypot(*(cc-p['head']))<.62*p['HH']: continue     # the face
            ys,xs=np.where(L[by:by+bh,bx:bx+bw]==j);dn=np.hypot(xs+bx-p['neck'][0],ys+by-p['neck'][1]).min()
            if dn<.30*p['HH']:                                       # throat, open collar
                continue
            d=np.hypot((cc[0]-p['chest'][0])/p['rx'],(cc[1]-p['chest'][1])/p['ry'])
            if d<2.4: K.append([float(cc[0]),float(cc[1]),bw/2+.09*p['HH'],bh/2+.09*p['HH']])
            hd=np.hypot(*(cc-p['head']))/p['HH']
            if hd<.95: p['kh']=min(p['kh'],.5)                        # a hand at the face
    p=P[0];HH=p['HH'];hsv=None
    grid=lambda m:np.where(m)
    # something held between two hands (a broom, a bell clapper, a rope): what is between them keeps still too
    if K and re.search(H.LINK,k):
        q=[e for e in K if e[1]>p['neck'][1]-.2*HH]
        q=sorted(q,key=lambda e:-e[2]*e[3])[:2]
        for a in range(len(q)):
            for b in range(a+1,len(q)):
                if np.hypot(q[a][0]-q[b][0],q[a][1]-q[b][1])<2.6*HH:
                    for t in(.25,.5,.75): K.append([q[a][0]*(1-t)+q[b][0]*t,q[a][1]*(1-t)+q[b][1]*t,.16*HH,.16*HH])
    if K and re.search(H.BIG,k):
        for e in K: e[2]+=.16*HH;e[3]+=.16*HH
    # a guitar: its body by the colour of the wood, its neck from there out past the fretting hand
    if re.search(H.GUITAR,k):
        hsv=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV);m=((hsv[...,0]>=6)&(hsv[...,0]<=24)&(hsv[...,1]>95)&(hsv[...,2]>110)&(A>128)).astype(np.uint8)
        m[:int(p['neck'][1])]=0;z=int(.30*HH)|1;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));o=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(z,z)))
        nl,L,st,ce=cv2.connectedComponentsWithStats(o)
        if nl>1:
            j=1+int(np.argmax(st[1:,4]))
            if st[j,4]>.35*HH*HH:
                ys,xs=np.where(L==j);c=np.array([xs.mean(),ys.mean()]);K=[e for e in K if e[2]<.6*HH]
                r=1.12*np.sqrt(st[j,4]/np.pi);K.append([c[0],c[1],r,r])
                ang=np.radians(H.GUITAR_ANG(k));d=np.array([np.cos(ang),-np.sin(ang)])
                for t in(1.15,1.45,1.75,2.05,2.35): K.append([c[0]+d[0]*r*t,c[1]+d[1]*r*t,.15*HH,.15*HH])
    if re.search(H.GUITAR+r'|^guitar_floor',k) and 'pair' not in k: p['chest'][1]-=.12*HH;p['rx']=.52*HH;p['ry']=.36*HH
    # a dark blue book against her (Inês)
    if re.search(H.BLUEBOOK,k):
        hsv=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV);m=((hsv[...,0]>=98)&(hsv[...,0]<=122)&(hsv[...,1]>95)&(hsv[...,2]>28)&(hsv[...,2]<120)&(A>128)).astype(np.uint8)
        m[:int(p['neck'][1]+.2*HH)]=0;m[int(p['neck'][1]+1.75*HH):]=0;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
        nl,L,st,ce=cv2.connectedComponentsWithStats(m)
        for j in range(1,nl):
            if .03*HH*HH<st[j,4]<.7*HH*HH and st[j,1]<p['neck'][1]+1.35*HH: K.append([float(ce[j][0]),float(ce[j][1]),st[j,2]/2+.08*HH,st[j,3]/2+.08*HH])
    if ov:
        for i,p in enumerate(P):
            for q in('k','kh'):
                v=ov.get(q)
                if v is not None: p[q]=(v[i] if isinstance(v,(list,tuple)) else v)
            for q in('dx','dy','rx','ry'):
                if q in ov:
                    v=ov[q][i] if isinstance(ov[q],(list,tuple)) else ov[q]
                    if q=='dx' and 'cat' not in ov:p['chest'][0]+=v*p['HH']
                    elif q=='dy':p['chest'][1]+=v*p['HH']
                    else:p[q]=v*p['HH']
        if 'cat' in ov: p=P[0];p['chest']=np.array(ov['cat'][:2],float);p['rx'],p['ry']=ov['cat'][2:]
        if ov.get('nohands'):K=[]
        for e in ov.get('K',[]):K.append([e[0]*s['w'],e[1]*s['hh'],e[2]*s['w'],e[3]*s['hh']])
        for e in ov.get('KH',[]): # in head heights from the first head's centre
            p=P[0];K.append([p['head'][0]+e[0]*p['HH'],p['head'][1]+e[1]*p['HH'],e[2]*p['HH'],e[3]*p['HH']])
    # hands or a book over the middle of the chest: the breath shows above them instead, nearer the collar
    for p in P:
        def live(c):
            x,y=np.meshgrid(np.linspace(-1,1,13)*p['rx']+c[0],np.linspace(-1,1,13)*p['ry']+c[1]);t=np.zeros_like(x)
            for e in K: q=np.clip(np.hypot((x-e[0])/e[2],(y-e[1])/e[3])-.9,0,1);t+=1-q*q*(3-2*q)
            return (np.exp(-((x-c[0])/p['rx'])**2-((y-c[1])/p['ry'])**2)*np.clip(1-t,0,1)).sum()/62.
        if not K or p['src']=='hand': continue
        a=p['neck']-p['chest'];a=a/(np.hypot(*a)+1e-6);p['chest']=max((live(p['chest']+a*u*p['HH'])-.75*u,-u,tuple(p['chest']+a*u*p['HH'])) for u in np.arange(0,.31,.05))[2]
    return k,dict(w=s['w'],h=s['hh'],K=[[round(v) for v in e] for e in K],P=[dict(src=p['src'],HH=round(p['HH'],1),head=[round(float(v),1) for v in p['head']],neck=[round(float(v),1) for v in p['neck']],chest=[round(float(v),1) for v in p['chest']],rx=round(p['rx'],1),ry=round(p['ry'],1),k=p['k'],kh=p['kh']) for p in P])
def smooth(r):
    # a run of frames drawn as one motion: head, neck and chest go along evenly, and a hand found in one frame and not in
    # the next comes and goes gradually, so the breath never jumps from frame to frame
    runs={}
    for k in S:
        m=run(k)
        if m and re.search(H.RUNS,k) and r.get(k) and r[k]['P']: runs.setdefault((m[0],m[2]),{})[m[1]]=k
    out={}
    for (a,b),fr in runs.items():
        for i,k in fr.items():
            g=json.loads(json.dumps(r[k]));s=S[k];N=[(d,fr[i+d]) for d in range(-3,4) if i+d in fr and len(r[fr[i+d]]['P'])==len(g['P'])]
            rel=lambda q,p:((p[0]-S[q]['ax'])/S[q]['h'],(p[1]-S[q]['fy'])/S[q]['h'])
            for j,p in enumerate(g['P']):
                for f in('HH','rx','ry'):
                    v=[r[q]['P'][j][f]/S[q]['h'] for d,q in N];p[f]=round(float(np.median(v))*s['h'],1)
                for f in('k','kh'): p[f]=round(float(np.mean([r[q]['P'][j][f] for d,q in N])),2)
                # the head itself moves in the painting: only an odd one out is put right; neck and chest follow it by the run's own offsets
                h=np.array(r[k]['P'][j]['head']);v=np.array([rel(q,r[q]['P'][j]['head']) for d,q in N if abs(d)<=2]);md=np.median(v,0);cur=np.array(rel(k,h))
                if np.hypot(*(cur-md))*s['h']>.22*p['HH']: h=np.array([md[0]*s['h']+s['ax'],md[1]*s['h']+s['fy']])
                p['head']=[round(float(t),1) for t in h]
                for f in('neck','chest'):
                    o=np.array([(np.array(r[q]['P'][j][f])-np.array(r[q]['P'][j]['head']))/S[q]['h'] for d,q in N]);o=np.sort(o,0);t=len(o)//4;o=o[t:len(o)-t].mean(0)*s['h'];p[f]=[round(float(t),1) for t in h+o]
            W={0:.3,1:.22,2:.1,3:.03};tot=sum(W[abs(d)] for d,q in N);C=[]
            for d,q in N:
                z=s['h']/S[q]['h']
                for e in r[q]['K']:
                    x,y=rel(q,e);x=x*s['h']+s['ax'];y=y*s['h']+s['fy'];e2=[x,y,e[2]*z,e[3]*z];w=W[abs(d)]/tot
                    best=[c for c in C if np.hypot(c[0]-x,c[1]-y)<.45*g['P'][0]['HH'] and d not in c[6]]
                    if best:
                        c=min(best,key=lambda c:np.hypot(c[0]-x,c[1]-y));t=c[4]+w
                        for v in range(4): c[v]=(c[v]*c[4]+e2[v]*w)/t
                        c[4]=t;c[6].add(d)
                    else: C.append(e2+[w,0,{d}])
            g['K']=[[round(v) for v in c[:4]]+[round(min(1,c[4]),2)] for c in C if c[4]>.12]
            out[k]=g
    r.update(out);print('smoothed',len(out))
if __name__=='__main__':
    only=sys.argv[2] if len(sys.argv)>2 else None;ks=[k for k in S if not only or re.search(only,k)]
    with Pool(3) as pool:r=dict(pool.imap_unordered(one,ks,16))
    if only:
        try:o=json.load(open(WORK+f'/raw{n}.json'));o.update(r);r=o
        except FileNotFoundError:pass
    json.dump(r,open(WORK+f'/raw{n}.json','w'));smooth(r);json.dump(r,open(WORK+f'/reg{n}.json','w'))
    c={}
    for v in r.values():
        t='none' if not v else ('/'.join(sorted(p['src'] for p in v['P'])) or 'empty');c[t]=c.get(t,0)+1
    print(n,len(r),c)
