# every painting of a figure in a time window, each at its real place, with a fixed plumb line, from the paintings alone. usage: python3 runstrip.py <recDir> out.jpg who t0 t1 [cellH]
import json,sys,cv2,numpy as np
D,out,who,t0,t1=sys.argv[1:6];t0=int(t0);t1=int(t1);H=int(sys.argv[6]) if len(sys.argv)>6 else 300
S=json.load(open('spr.json'));R='/home/user/alansanchez/';L=[];last=None
for l in open(D+'/rows.jsonl'):
    r=json.loads(l);a=r['a'].get(who)
    if a and t0<=r['t']<=t1 and (a[0],a[1])!=last: L.append((r['t'],a));last=(a[0],a[1])
x0=min(a[2] for _,a in L);x1=max(a[2]+a[4] for _,a in L);y0=min(a[3] for _,a in L);y1=max(a[3]+a[5] for _,a in L);z=H/(y1-y0);W=int((x1-x0)*z)+4;C=[]
for t,a in L:
    k=a[0].rstrip('~');im=cv2.imread(R+S[k]['f'],-1);im=im[:,::-1] if bool(a[1])!=a[0].endswith('~') else im
    w,h=max(1,int(a[4]*z)),max(1,int(a[5]*z));im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA);c=np.full((H+30,W+40,3),(120,112,108),np.uint8);X,Y=int((a[2]-x0)*z),int((a[3]-y0)*z)+14
    h=min(h,c.shape[0]-Y);w=min(w,c.shape[1]-X);al=im[:h,:w,3:]/255.;c[Y:Y+h,X:X+w]=im[:h,:w,:3]*al+c[Y:Y+h,X:X+w]*(1-al)
    px=int((a[10]-x0)*z);cv2.line(c,(px,14),(px,H+20),(0,255,0),1);cv2.putText(c,f'{t} {a[0][-18:]}',(1,10),0,.33,(0,255,255),1);C.append(c)
n=max(1,1900//C[0].shape[1]);C+=[np.zeros_like(C[0])]*(-len(C)%n);cv2.imwrite(out,np.vstack([np.hstack(C[i:i+n]) for i in range(0,len(C),n)]),[1,85]);print(len(L))
