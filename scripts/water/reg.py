import cv2,numpy as np
def reg(new,old,mask=None,scale=1280):
    "warp new onto old (same size as old) by matched features + homography"
    H,W=old.shape[:2]; n=cv2.resize(new,(W,H),interpolation=cv2.INTER_LANCZOS4); k=scale/W
    g=lambda x:cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(cv2.resize(x,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY))
    s=cv2.SIFT_create(6000); m=None if mask is None else cv2.resize(mask,(int(W*k),int(H*k)),interpolation=cv2.INTER_NEAREST)
    k1,d1=s.detectAndCompute(g(n),None); k2,d2=s.detectAndCompute(g(old),m)
    M=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.75*b.distance and np.hypot(*(np.subtract(k1[a.queryIdx].pt,k2[a.trainIdx].pt)))<40]
    A=np.float32([k1[a.queryIdx].pt for a in M])/k; B=np.float32([k2[a.trainIdx].pt for a in M])/k
    Hm,inl=cv2.findHomography(A,B,cv2.USAC_MAGSAC,3); e=np.linalg.norm(cv2.perspectiveTransform(A[None],Hm)[0]-B,axis=1)[inl.ravel()>0]
    print('matches',len(M),'inliers',int(inl.sum()),'err',e.mean().round(2)); return cv2.warpPerspective(n,Hm,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),Hm
