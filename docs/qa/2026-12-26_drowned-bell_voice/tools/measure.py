# usage: python measure.py <folder> <out.json> [ext]   per file: seconds, integrated LUFS, max momentary, true peak dB, leading/trailing silence, longest inner pause, median pitch, spectral centroid, clicks, seam jump
import sys,os,json,glob,subprocess,warnings
import numpy as np, pyloudnorm as pyln
from scipy.fft import dct
from concurrent.futures import ProcessPoolExecutor
warnings.filterwarnings('ignore')
SR=48000
def dec(p,sr=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def frames(y,n,h): 
    k=max(1,(len(y)-n)//h+1); y=np.pad(y,(0,max(0,n-len(y)))); return y[np.arange(n)[None]+h*np.arange(k)[:,None]]
def yin(F,sr,lo,hi):
    n=F.shape[1]; S=np.fft.rfft(F,2*n); ac=np.fft.irfft(abs(S)**2)[:,:n]; c=np.cumsum(F**2,1); e=c[:,-1:]
    t=np.arange(n); d=(c[:,::-1]+(e-np.concatenate([np.zeros((len(F),1)),c[:,:-1]],1))-2*ac); d[:,0]=0
    m=d*np.maximum(t,1)/np.maximum(np.cumsum(d,1),1e-9); m[:,0]=1; a,b=int(sr/hi),int(sr/lo); w=m[:,a:b]
    q=np.where((w<.15).any(1),(w<.15).argmax(1),w.argmin(1))
    for i in range(len(q)):
        while q[i]+1<w.shape[1] and w[i,q[i]+1]<w[i,q[i]]: q[i]+=1
    return sr/(a+q)
def mel(n,sr,k=40):
    f=np.linspace(0,sr/2,n//2+1); M=lambda x:2595*np.log10(1+x/700); p=np.linspace(M(60),M(sr/2),k+2); m=M(f)
    return np.maximum(0,np.minimum((m-p[:-2,None])/(p[1:-1]-p[:-2])[:,None],(p[2:,None]-m)/(p[2:]-p[1:-1])[:,None]))
def one(p):
    y=dec(p); r=dict(id=os.path.splitext(os.path.basename(p))[0],dur=round(len(y)/SR,3))
    if len(y)<SR*0.05: return r
    db=lambda v:round(float(20*np.log10(max(v,1e-7))),1)
    try:
        z=y if len(y)>=SR*0.4 else np.pad(y,(0,int(SR*0.41)-len(y)))
        r['lufs']=round(float(pyln.Meter(SR).integrated_loudness(z.astype(np.float64))),1)
    except Exception as e: r['lufs']=None
    e=dec(p,192000); r['tp']=db(np.abs(e).max())
    h=int(SR*.01); f=np.sqrt(np.array([np.mean(y[i:i+h]**2) for i in range(0,len(y)-h,h)])+1e-12); d=20*np.log10(f+1e-9)
    thr=max(d.max()-45,-60); on=np.where(d>thr)[0]
    r['lead']=round(on[0]*.01,2); r['tail']=round((len(d)-1-on[-1])*.01,2); r['endlev']=round(float(d[-3:].max()-d.max()),1); r['startlev']=round(float(d[:2].max()-d.max()),1)
    gaps=np.diff(on); r['pause']=round(float(gaps.max()*.01) if len(gaps) else 0,2); r['pause_at']=round(float(on[gaps.argmax()]*.01) if len(gaps) else 0,2)
    noise=np.sort(d)[:max(1,len(d)//20)].mean(); r['floor']=round(float(noise),1)
    # clicks: isolated sample jumps far over the neighbourhood
    dy=np.abs(np.diff(y)); loc=np.convolve(dy,np.ones(480)/480,'same')+1e-5; k=np.where((dy>0.12)&(dy/loc>25))[0]; r['clicks']=int(len(k)); r['click_at']=round(float(k[0]/SR),3) if len(k) else None
    r['seam']=round(float(abs(y[0]-y[-1])),4)
    if len(sys.argv)>3 and sys.argv[3]=='pitch':
        yy=dec(p,16000); F=frames(yy,1024,320); rm=np.sqrt((F**2).mean(1)); zc=(np.diff(np.sign(F),axis=1)!=0).mean(1); s=(rm>rm.max()*.15)&(zc<.12); f0=yin(F,16000,60,420)[s]
        r['f0']=round(float(np.median(f0)),1) if len(f0)>8 else None
        P=np.abs(np.fft.rfft(F*np.hanning(1024)))**2; C=dct(10*np.log10(P@mel(1024,16000).T+1e-10),norm='ortho')[:,:13]; s=rm>rm.max()*.1
        r['mfcc']=[round(float(v),1) for v in C[s].mean(0)]
    return r
if __name__=='__main__':
    fs=sorted(sum([glob.glob(sys.argv[1]+'/*.'+x) for x in ('mp3','opus','ogg','wav','opus.m4a')],[])); 
    with ProcessPoolExecutor(2) as ex: res=list(ex.map(one,fs,chunksize=8))
    json.dump(res,open(sys.argv[2],'w'))
