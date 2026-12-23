# python3 loops_out.py <key> <painting> <first frame> <frames> <dissolve> <x y w h>: closes the loop, takes the painting's colours, writes art/video/<key>.*
import sys,cv2,numpy as np,subprocess
import os; D=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/art/video/'
key,paint,a,N,X,x,y,w,h=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:]); W=np.load(key+'_s.npy',mmap_mode='r')[:, y:y+h, x:x+w]
P=cv2.resize(cv2.imread(paint),(1280,720),interpolation=cv2.INTER_AREA)[y:y+h,x:x+w]
o=[]
for i in range(N):
    f=W[a+i].astype(np.float32); j=i-(N-X)
    if j>=0: k=(j+1)/(X+1); k=k*k*(3-2*k); f=f*(1-k)+W[a+i-N]*k
    o.append(f)
o=np.stack(o); qs=np.linspace(0,100,65); s=o[::8,::2,::2]
for c in range(3):
    q=np.maximum.accumulate(np.percentile(s[...,c],qs))+np.arange(65)*1e-3; o[...,c]=np.interp(o[...,c],q,np.percentile(P[...,c],qs))
b=o.clip(0,255).astype(np.uint8)
print(key,'step',np.abs(o[40]-o[41]).mean(),'seam',np.abs(o[-1]-o[0]).mean(),'sharp',cv2.Laplacian(o[5].astype(np.float32),cv2.CV_32F).std(),cv2.Laplacian(P.astype(np.float32),cv2.CV_32F).std())
ps=[subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-','-threads','2',*A,D+key+e],stdin=subprocess.PIPE) for e,A in(('.mp4',['-c:v','libx264','-profile:v','high','-crf','20','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart']),('.webm',['-c:v','libvpx-vp9','-crf','31','-b:v','0','-cpu-used','3','-pix_fmt','yuv420p','-row-mt','1']))]
import threading
ts=[threading.Thread(target=lambda p=p:p.communicate(b.tobytes())) for p in ps]; [t.start() for t in ts]; [t.join() for t in ts]
m=np.zeros((720,1280),np.uint8)
if key=='cistern':
    for p in([(160,385),(1008,385),(1008,470),(968,488),(966,512),(940,516),(905,532),(900,544),(756,541),(430,537),(210,530),(130,522),(198,497),(198,452),(160,442)],[(1162,385),(1280,385),(1280,487),(1180,487),(1168,465)]): cv2.fillPoly(m,[np.int32(p)],255)
    m=cv2.GaussianBlur(cv2.erode(m,np.ones((5,5))),(0,0),2.5)
else: m[:]=255
m=m[y:y+h,x:x+w]; cv2.imwrite(D+key+'_mask.png',cv2.merge([np.full_like(m,255)]*3+[m]))
