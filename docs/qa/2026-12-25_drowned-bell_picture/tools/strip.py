# frames of a recording side by side. usage: python3 strip.py <recDir> out.jpg "k,k,.. or a-b:step" x,y,w,h cols cellW
import sys,cv2,numpy as np
D,out,ks,cr,c,w=sys.argv[1:7];c=int(c);w=int(w);K=[]
for p in ks.split(','):
    if '-' in p:
        a,b=p.split(':')[0].split('-');s=int(p.split(':')[1]) if ':' in p else 1;K+=list(range(int(a),int(b)+1,s))
    else: K.append(int(p))
x,y,W,H=map(int,cr.split(','));v=cv2.VideoCapture(D+'/v.mp4');want=set(K);G={};i=0
lo=min(K); 
if lo>60: v.set(cv2.CAP_PROP_POS_FRAMES,lo-40); i=int(v.get(cv2.CAP_PROP_POS_FRAMES))
while i<=max(K):
    ok,f=v.read()
    if not ok: break
    if i in want: G[i]=f
    i+=1
k=w/W;h=int(H*k);C=[]
for n in K:
    q=np.zeros((h+14,w,3),np.uint8)
    if n in G:
        f=G[n][max(0,y):y+H,max(0,x):x+W];f=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC if k>1 else cv2.INTER_AREA);q[14:14+f.shape[0],:f.shape[1]]=f[:h,:w]
    cv2.putText(q,f'{n} {n/30:.2f}s',(2,11),cv2.FONT_HERSHEY_SIMPLEX,.38,(0,255,255),1,cv2.LINE_AA);C.append(q)
while len(C)%c:C.append(np.zeros_like(C[0]))
cv2.imwrite(out,np.vstack([np.hstack(C[j:j+c]) for j in range(0,len(C),c)]),[1,86])
