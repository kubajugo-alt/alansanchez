# Usage: python3 jump.py <vfilm dir> [threshold] : frames whose change from the previous one is far above the local median (cuts, pops), with the log line
import sys,glob,numpy as np
from PIL import Image
d=sys.argv[1];th=float(sys.argv[2]) if len(sys.argv)>2 else 5
fs=sorted(glob.glob(d+'/f_*.jpg'));log=[l.rstrip('\n').split('\t') for l in open(d+'/log.tsv')] if glob.glob(d+'/log.tsv') else []
p=None;D=[]
for f in fs:
    a=np.asarray(Image.open(f).convert('L').resize((320,180)),float)
    D.append(0 if p is None else np.percentile(np.abs(a-p),99));p=a
D=np.array(D)
for i in range(2,len(D)-2):
    m=np.median(D[max(0,i-6):i+7])+2
    if D[i]>th*m and D[i]>=D[i-1] and D[i]>=D[i+1]: print(i,round(D[i],1),round(m,1),' '.join(log[i][1:]) if i<len(log) else '')
