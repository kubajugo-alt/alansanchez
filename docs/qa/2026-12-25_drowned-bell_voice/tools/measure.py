# usage: python measure.py <folder> <out.json> [ext]   per file: seconds, integrated LUFS, max momentary, true peak dB, leading/trailing silence, longest inner pause, median pitch, spectral centroid, clicks, seam jump
import sys,os,json,glob,subprocess,warnings
import numpy as np, pyloudnorm as pyln, librosa
from concurrent.futures import ProcessPoolExecutor
warnings.filterwarnings('ignore')
SR=48000
def dec(p,sr=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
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
        yy=dec(p,16000); f0=librosa.yin(yy,fmin=60,fmax=420,sr=16000,frame_length=1024,hop_length=320)
        rm=librosa.feature.rms(y=yy,frame_length=1024,hop_length=320)[0]; zc=librosa.feature.zero_crossing_rate(yy,frame_length=1024,hop_length=320)[0]; n=min(len(f0),len(rm),len(zc)); f0=f0[:n][(rm[:n]>rm.max()*.15)&(zc[:n]<.12)]
        r['f0']=round(float(np.median(f0)),1) if len(f0)>8 else None
        M=librosa.feature.mfcc(y=yy,sr=16000,n_mfcc=13); a=librosa.feature.rms(y=yy)[0]; n=min(M.shape[1],len(a)); s=a[:n]>a.max()*.1
        r['mfcc']=[round(float(v),1) for v in M[:,:n][:,s].mean(1)]
    return r
if __name__=='__main__':
    fs=sorted(sum([glob.glob(sys.argv[1]+'/*.'+x) for x in ('mp3','opus','ogg','wav','opus.m4a')],[])); 
    with ProcessPoolExecutor(2) as ex: res=list(ex.map(one,fs,chunksize=8))
    json.dump(res,open(sys.argv[2],'w'))
