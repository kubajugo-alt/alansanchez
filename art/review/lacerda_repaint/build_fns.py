import cv2,numpy as np
def lay(out,src,polys,fe,tone=True,valid=None):
    m=np.zeros((1440,2560),np.uint8); [cv2.fillPoly(m,[np.int32(p)],255) for p in polys]; m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),fe)
    if valid is not None: m*=cv2.erode(valid,np.ones((5,5)),borderValue=0)/255.
    if tone:
        rim=((m>.05)&(m<.95)).astype(np.float32)[...,None]; w=cv2.GaussianBlur(rim,(0,0),40)[...,None]+1e-3
        src=src+cv2.GaussianBlur((out-src).clip(-14,14)*rim,(0,0),40)/w*.8
    return out*(1-m[...,None])+src*m[...,None]
R=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
u8=lambda o: np.clip(o+.5,0,255).astype(np.uint8)
