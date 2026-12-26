# usage: python3 pitch.py <voicedir> id...   pitch per line by harmonic sum (robust against octave errors): 10th, 50th, 90th percentile in Hz, share of voiced frames, spectral tilt (energy under 1 kHz against 1 to 4 kHz, dB) and noise floor
import sys,subprocess,numpy as np
SR=16000;N=2048;H=320;F=np.fft.rfftfreq(4*N,1/SR);C=np.exp(np.linspace(np.log(65),np.log(450),240))
for i in sys.argv[2:]:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{sys.argv[1]}/{i}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    X=y[np.arange(N)[None]+H*np.arange(max(1,(len(y)-N)//H))[:,None]]; e=np.sqrt((X**2).mean(1)); S=np.abs(np.fft.rfft(X*np.hanning(N),4*N)); S=np.log1p(S/ (S.max(1,keepdims=True)+1e-9)*200)
    idx=lambda f:np.clip(np.round(f/F[1]).astype(int),0,len(F)-1)
    sc=sum((.84**(h-1))*(S[:,idx(C*h)]-.5*S[:,idx(C*(h-.5))]-.5*S[:,idx(C*(h+.5))]) for h in range(1,9)); b=sc.argmax(1); q=sc.max(1); v=(e>e.max()*.1)&(q>np.percentile(q[e>e.max()*.1],35))
    P=np.abs(np.fft.rfft(X[e>e.max()*.1]*np.hanning(N)))**2; f=np.fft.rfftfreq(N,1/SR); t=10*np.log10(P[:,(f>80)&(f<1000)].sum()/P[:,(f>1000)&(f<4000)].sum())
    print(f"{i:16} {len(y)/SR:5.2f}s f0",*[f"{x:4.0f}" for x in np.percentile(C[b][v],[10,50,90])],f"tilt {t:5.1f}")
