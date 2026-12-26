# things that vanish for one or two pictures: |f(k-1)-f(k+1)| small while |f(k)-f(k-1)| big. usage: python3 blink.py recDir [n]
import sys,cv2,numpy as np,json
D=sys.argv[1];R=[json.loads(l) for l in open(D+'/rows.jsonl') if '"k"' in l];v=cv2.VideoCapture(D+'/v.mp4');Q=[];k=0;hit=[]
while 1:
    ok,f=v.read()
    if not ok:break
    Q.append(cv2.resize(f,(640,360),interpolation=cv2.INTER_AREA).astype(np.int16));Q=Q[-4:]
    for g in(1,2):
        if len(Q)>g+1:
            a,b,c=Q[-1-g-1],Q[-1-g],Q[-1]
            m=((np.abs(b-a).max(2)>25)&(np.abs(b-c).max(2)>25)&(np.abs(a-c).max(2)<10)).astype(np.uint8)
            m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));s=int(m.sum())
            if s>60: ys,xs=np.where(m);hit.append((k-g,R[min(k-g,len(R)-1)]['t'],g,s,[int(xs.min()*2),int(ys.min()*2),int(xs.max()*2),int(ys.max()*2)]))
    k+=1
for h in hit: print(*h)
