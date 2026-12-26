import cv2,numpy as np,json,os
A='/home/user/alansanchez/art/'
C={'police_out':['out_ticket1','out_pjwindow','door_police_in'],'lavadouro_out':['out_lavsign','door_lav_in'],'lavadouro_out_dusk':['out_lavsign_dusk','door_lav_in'],'carmo_out':['out_carmogreen','out_basin','door_nave_in'],'carmo_out_night':['out_ruicar_night','door_nave_night_in'],'se_out':['door_se_in'],'antiques_out':['out_drystones','out_barometer','out_goldletters','door_antiques_in'],'ferreira_out':['door_ferreira_in'],'pass_stair':['pass_soot'],'pass_gallery':['pass_prints','pass_knees'],'pass_gate':['pass_gate_clean','pass_gate_leaf'],'bastos_out':['door_bstair'],'bastos_stair_b':['graca_boxes_b','graca_umbrella','door_graca'],'bastos_landing':['graca_photo','graca_tape','door_bastos','door_ofelia']}
pos={}
d=json.load(open('dump.json'))
for R in d['rooms'].values():
    for l in R.get('layers') or []: pos[l['img']]=(l['x'],l['y'],l.get('k') or 1)
out=[]
for bg,ls in C.items():
    B=cv2.imread(A+'bg2x/'+bg+'.jpg');O=cv2.imread('obg/old_'+bg+'.jpg')
    s,r=cv2.phaseCorrelate(np.float64(cv2.cvtColor(O,6)),np.float64(cv2.cvtColor(B,6)))
    print(bg,B.shape,O.shape,'shift',[round(v,2) for v in s],round(r,2),'lap old/new %.1f %.1f'%(cv2.Laplacian(cv2.cvtColor(O,6),cv2.CV_64F).std(),cv2.Laplacian(cv2.cvtColor(B,6),cv2.CV_64F).std()))
    for l in ls:
        f=A+'layers/'+l+'.webp'
        if not os.path.exists(f): print('  MISSING',l);continue
        L=cv2.imread(f,-1);x,y,k=pos[l]
        L=cv2.resize(L,None,fx=2*k,fy=2*k,interpolation=cv2.INTER_AREA) if k!=.5 else L
        if L.ndim==3 and L.shape[2]==3:L=np.dstack([L,np.full(L.shape[:2],255,np.uint8)])
        a=L[...,3:]/255.; X,Y=int(2*x),int(2*y);h,w=L.shape[:2]; h=min(h,B.shape[0]-Y);w=min(w,B.shape[1]-X);a=a[:h,:w];L=L[:h,:w]
        N=B.copy();p=N[Y:Y+h,X:X+w];N[Y:Y+h,X:X+w]=(L[...,:3]*a+p*(1-a)).astype(np.uint8)
        ys,xs=np.where(a[...,0]>.02); 
        if not len(ys): print('  empty',l);continue
        # colour step at the outline: opaque pixels at edge vs bg there
        m=(a[...,0]>.5).astype(np.uint8);e=m-cv2.erode(m,np.ones((5,5),np.uint8)); dd=(L[...,:3].astype(int)-p.astype(int))[e>0]
        print('  ',l,L.shape,'bbox',xs.min()+X,ys.min()+Y,xs.max()+X,ys.max()+Y,'edge diff mean',np.abs(dd).mean().round(1),'signed',dd.mean(0).round(1))
        q=40;x0,x1,y0,y1=max(0,xs.min()+X-q),min(B.shape[1],xs.max()+X+q),max(0,ys.min()+Y-q),min(B.shape[0],ys.max()+Y+q)
        im=np.hstack([B[y0:y1,x0:x1],np.zeros((y1-y0,6,3),np.uint8)+255,N[y0:y1,x0:x1]]);cv2.imwrite('ly_'+bg[:14]+'__'+l+'.jpg',im,[1,90])
