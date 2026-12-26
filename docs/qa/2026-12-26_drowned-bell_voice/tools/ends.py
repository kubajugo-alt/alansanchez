# usage: python3 ends.py <voicedir> id...   level (dB under the line's loudest 10 ms) of the first and last 300 ms in steps of 20 ms, and the biggest jump of the last samples to silence: shows a cut start or end
import sys,subprocess,numpy as np
for i in sys.argv[2:]:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{sys.argv[1]}/{i}.mp3','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32); h=960
    r=lambda a:20*np.log10(np.sqrt(np.mean(a**2))+1e-7); p=max(r(y[k:k+480]) for k in range(0,len(y)-480,480))
    s=[round(r(y[k*h:(k+1)*h])-p) for k in range(15)]; n=len(y); e=[round(r(y[n-(k+1)*h:n-k*h])-p) for k in range(15)][::-1]
    print(f"{i:18} {n/48000:.2f}s start",*s,'| end',*e,f"| last sample {abs(y[-1]):.3f} peak {abs(y).max():.2f}")
