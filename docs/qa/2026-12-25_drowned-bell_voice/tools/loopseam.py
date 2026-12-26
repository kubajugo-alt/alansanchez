# usage: python loopseam.py file.mp3...   for beds looped by js/audio.js loopFile (0.06 s trimmed each end): sample jump at the seam, level just before/after it, and for ticking loops the onset spacing across the seam
import sys,subprocess,numpy as np,librosa
for p in sys.argv[1:]:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32); d=len(y)/48000
    a=min(.06,d*.01); b=max(a+1,d-.06); r=lambda t0,t1:20*np.log10(np.sqrt(np.mean(y[int(t0*48000):int(t1*48000)]**2))+1e-9)
    j=abs(y[int(b*48000)-1]-y[int(a*48000)]); typ=np.percentile(np.abs(np.diff(y)),99)
    lv=[r(t,t+.25) for t in np.arange(0,d-.25,.25)]
    loop=np.concatenate([y[int(a*48000):int(b*48000)]]*2); on=librosa.onset.onset_detect(y=loop,sr=48000,units='time',hop_length=256,delta=.12)
    s=f"{p}: loop {a:.3f}-{b:.3f}s jump {j:.4f} (99% step {typ:.4f}) level before {r(b-.25,b):.1f} after {r(a,a+.25):.1f} (range {min(lv):.1f}..{max(lv):.1f}) onset gaps"
    print(s,np.round(np.diff(on),2)[:40].tolist() if 'tick' in p or 'clock' in p or 'ferreira' in p else '')
