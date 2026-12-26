# python3 tools/sheet.py <n> <regex> <out.jpg> [step] [cols] [cellh]   overlay: green head, yellow neck, blue chest, red what keeps still
import cv2,json,sys,re,numpy as np
n=int(sys.argv[1]);rx=sys.argv[2];out=sys.argv[3];step=int(sys.argv[4]) if len(sys.argv)>4 else 1;cols=int(sys.argv[5]) if len(sys.argv)>5 else 14;ch=int(sys.argv[6]) if len(sys.argv)>6 else 200
REPO=os.path.dirname(os.path.dirname(HERE));R=REPO+('/' if n==1 else '/sequel/');S=json.load(open(WORK+f'/g{n}.json'))['S'];G=json.load(open(WORK+f'/reg{n}.json'))
import os
import os
HERE=os.path.dirname(os.path.abspath(__file__));WORK=os.environ.get('BREATH_WORK','/tmp/breath')
ks=[l.strip() for l in open(rx[1:])] if rx[0]=='@' else [k for k in S if re.search(rx,k)]
ks=ks[::step];cells=[]
for k in ks:
    s=S[k];im=cv2.imread(R+(s.get('src') or f'art/sprites/{k}.webp').split('?')[0],-1)
    if im.shape[2]==3: im=np.dstack([im,np.full(im.shape[:2],255,np.uint8)])
    g=G.get(k);z=im.shape[1]/s['w'];a=im[...,3:]/255.;b=(im[...,:3]*a+120*(1-a)).astype(np.uint8)
    y1=b.shape[0]
    if g and g['P']: # the upper body only
        y1=min(y1,int(max(p['chest'][1]+2.2*p['HH'] for p in g['P'])*z))
    b=b[:y1].copy();f=(ch-14)/b.shape[0];b=cv2.resize(b,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);f*=z
    I=lambda p:(int(p[0]*f),int(p[1]*f))
    if g:
        for p in g['P']:
            cv2.circle(b,I(p['head']),int(.44*p['HH']*f),(0,220,0),1 if p['kh']>.8 else 2);cv2.circle(b,I(p['neck']),2,(0,230,255),-1)
            cv2.ellipse(b,I(p['chest']),(int(p['rx']*f),int(p['ry']*f)),0,0,360,(255,120,0) if p['k']>.8 else (255,120,200),1)
        for e in g['K']: cv2.ellipse(b,I(e[:2]),(max(1,int(e[2]*f)),max(1,int(e[3]*f))),0,0,360,(0,0,255),1)
    cw=max(b.shape[1],70);c=np.full((ch,cw+2,3),60,np.uint8);c[14:14+b.shape[0],:b.shape[1]]=b[:ch-14];t=k if len(k)*5<cw else k[-(cw//5):];cv2.putText(c,t,(1,10),0,.3,(255,255,255),1);cells.append(c)
rows=[];row=[];w=0;W=cols*130
for c in cells:
    if c.shape[1]>W:c=c[:,:W]
    if w+c.shape[1]>W:rows.append((row,w));row=[];w=0
    row.append(c);w+=c.shape[1]
rows.append((row,w));A=np.vstack([np.hstack(r+[np.zeros((ch,W-w,3),np.uint8)]) for r,w in rows]);cv2.imwrite(out,A,[1,85]);print(out,A.shape,len(ks))
