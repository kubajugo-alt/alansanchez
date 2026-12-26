import cv2,json,numpy as np,sys
r=sys.argv[1];v=cv2.VideoCapture(r+'/v.mp4')
R=[json.loads(l) for l in open(r+'/rows.jsonl') if '"k"' in l];S=[]
while 1:
    ok,f=v.read()
    if not ok:break
    S.append(cv2.resize(f,(160,90),interpolation=cv2.INTER_AREA).astype(np.int16))
S=np.array(S);m=S.mean((1,2,3));d=np.abs(np.diff(S,axis=0)).mean((1,2,3));print(len(R),len(S))
st=lambda k:(R[k]['s'] or [0])[0]
for k in range(1,min(len(R),len(S))):
    if st(k)!=st(k-1): print(k,R[k]['t'],st(k),'mean',m[max(0,k-3):k+6].round(0).tolist(),'diff',d[max(0,k-3):k+6].round(1).tolist())
