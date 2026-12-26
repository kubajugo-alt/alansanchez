# Usage: python3 mix_check.py <recording dir from record_scene.mjs> : loudness of the captured mix overall and per 10 s, true peak, silences > 2 s, clipped samples
import subprocess,sys,re,json,os
import numpy as np
d=sys.argv[1]; f=d+'/audio.webm'
e=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',f,'-af','ebur128=peak=true,silencedetect=n=-55dB:d=2','-f','null','-'],capture_output=True,text=True).stderr
I=re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]; LRA=re.findall(r'LRA:\s+(-?[\d.]+) LU\b',e)[-1]; tp=re.findall(r'Peak:\s+(-?[\d.]+) dBFS',e)[-1]
print('integrated',I,'LUFS  LRA',LRA,' true peak',tp); print('silences',re.findall(r'silence_(start|end): (-?[\d.]+)',e)[:30])
x=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-i',f,'-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2); x=x[np.arange(len(x)),abs(x).argmax(1)]
print('dur',round(len(x)/48000,1),'samples >=0.999:',int((abs(x)>=.999).sum())); n=48000*10
print('rms dB per 10 s',[round(float(20*np.log10(np.sqrt((x[i:i+n]**2).mean())+1e-9)),1) for i in range(0,len(x),n)])
# gaps shorter than 60 ms in the middle of sound (drop-outs)
w=480; r=np.array([np.abs(x[i:i+w]).max() for i in range(0,len(x)-w,w)]); z=r<1e-4; g=[];i=0
while i<len(z):
    if z[i]:
        j=i
        while j<len(z) and z[j]: j+=1
        if 1<=j-i<=20 and i>5 and r[i-3:i].max()>.02 and r[j:j+3].max()>.02: g.append((round(i*.01,2),(j-i)*10))
        i=j
    else: i+=1
print('drop-outs (s, ms)',len(g),g[:12])
