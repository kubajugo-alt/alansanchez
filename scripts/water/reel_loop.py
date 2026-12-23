import numpy as np, subprocess, os
from PIL import Image, ImageDraw, ImageFilter
v=np.load('vid/v.npy').astype(np.float32); A,N=11,108
# the still is the video itself (its camera sits a few pixels off the painting's): the median of the loop's frames,
# in the painting's colours (per channel, by quantiles)
raw=subprocess.run(['ffmpeg','-v','error','-i','vid/reels.mp4','-vf',"select='between(n,11,118)*not(mod(n-11,9))'",'-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
full=np.frombuffer(raw,np.uint8).reshape(-1,1080,1920,3).astype(np.float32); med=np.median(full,0); P=np.asarray(Image.open('full_reelA.png')).astype(np.float32)
qs=np.linspace(0,100,65); lut=[(np.maximum.accumulate(np.percentile(med[...,c],qs))+np.arange(65)*1e-3,np.percentile(P[...,c],qs)) for c in range(3)]
grade=lambda f:np.stack([np.interp(f[...,c],*lut[c]) for c in range(3)],-1)
S=grade(med); first=grade(full[0]); st=S[150:710,180:1140]
m=Image.new('L',(960,560),0); d=ImageDraw.Draw(m)
def el(cx,cy,rx,ry): d.ellipse((cx-180-rx,cy-150-ry,cx-180+rx,cy-150+ry),fill=255)
el(396,370,183,122); el(396,382,183,122); el(800,300,177,122); el(800,312,177,122); el(954,500,76,62)   # the reels with their rims; the meter
d.polygon([(560-180,395-150),(700-180,370-150),(700-180,410-150),(560-180,430-150)],fill=255)   # the tape between them
mask=m.filter(ImageFilter.GaussianBlur(5)); M=np.asarray(m)>0
out=[]
for i in range(N):
    f=v[A+i]
    if i>=N-10: w=(i-(N-10)+1)/11; f=f*(1-w)+v[A+i-N]*w if A+i-N>=0 else f   # the last frames dissolve into the ones before the first
    out.append(f)
out=np.stack(out); mean=out.mean(0); q=~M
out=grade(out)
print('static diff',np.abs(out.mean(0)-st)[q].mean())
out=out.clip(0,255).astype(np.uint8)
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D=R+'/art/video/'; os.makedirs(D,exist_ok=True)
for ext,args in(('mp4',['-c:v','libx264','-profile:v','high','-crf','21','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart']),('webm',['-c:v','libvpx-vp9','-crf','31','-b:v','0','-pix_fmt','yuv420p','-row-mt','1'])):
    subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x560','-r','24','-i','-','-vf','scale=768:448:flags=lanczos',*args,D+'reels.'+ext],input=out.tobytes(),check=True)
Image.merge('RGBA',[Image.new('L',(768,448),255)]*3+[mask.resize((768,448))]).save(D+'reels_mask.png',optimize=True)
big=np.zeros((1080,1920),np.float32); big[150:710,180:1140]=np.asarray(mask)/255.; S=S*(1-big[...,None])+first*big[...,None]
Image.fromarray(S.clip(0,255).astype(np.uint8)).resize((1536,864),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,2)).save(R+'/art/closeups/close_recorder_reels.jpg',quality=92)
