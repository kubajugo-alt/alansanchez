# leftover light background in the hair: near-white dots at the edge of dark hair in the top fifth of a painting. usage: python3 specks.py seen.json
import json,sys,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
R='/home/user/alansanchez/';S=json.load(open('spr.json'));seen=json.load(open(sys.argv[1]))['cur']
def f(k):
    kk=k.rstrip('~')
    if kk not in S: return None
    im=cv2.imread(R+S[kk]['f'],-1)
    if im is None or im.shape[2]<4: return None
    a=im[...,3];ys=np.where((a>128).any(1))[0]
    if not len(ys): return None
    H=ys[-1]-ys[0]
    if H<150: return None
    top=im[ys[0]:ys[0]+max(20,int(H*.13))].astype(int);al=top[...,3]>90
    rgb=top[...,:3];lo=rgb.min(2);sat=rgb.max(2)-lo;dark=(rgb.max(2)<75)&al
    sp=((lo>150)&(sat<45)&al).astype(np.uint8)
    n,l,st,c=cv2.connectedComponentsWithStats(sp,connectivity=8);tot=0
    dd=cv2.boxFilter(dark.astype(np.float32),-1,(9,9));edge=cv2.boxFilter((~al).astype(np.float32),-1,(9,9))
    for i in range(1,n):
        if 1<=st[i,4]<=60:
            x,y=map(int,c[i])
            if dd[y,x]>.3 and edge[y,x]>.08: tot+=st[i,4]
    return int(tot),k,int(H)
if __name__=='__main__':
    with ProcessPoolExecutor(2) as ex: o=[x for x in ex.map(f,sorted(seen),chunksize=40) if x]
    o.sort(reverse=True);json.dump(o,open('specks.json','w'));print(len(o),sum(t[0]>10 for t in o));print(o[:60])
