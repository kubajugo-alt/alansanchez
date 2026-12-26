# The files the game loads: python3 files.py <repo> <live url> <n>: sizes and hashes of the offline list on disk, files the code names that are missing, and n random files asked from the live site.
import json,os,re,sys,random,hashlib,subprocess,urllib.parse
from concurrent.futures import ThreadPoolExecutor
repo,live,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); os.chdir(repo)
L=json.load(open('offline.json'))['list']; bad=[]
for e in L:
    if not os.path.exists(e['p']): bad.append(('missing',e['p'])); continue
    if os.path.getsize(e['p'])!=e['b']: bad.append(('size',e['p']))
print('listed',len(L),'bad on disk',len(bad),bad[:10])
random.seed(7); S=random.sample(L,n)
def ask(e):
    r=subprocess.run(['curl','-s','-o','/dev/null','-m','60','-w','%{http_code} %{size_download} %{time_total}',live+urllib.parse.quote(e['p'])],capture_output=True,text=True).stdout.split(); return e,r
with ThreadPoolExecutor(6) as p: R=list(p.map(ask,S))
b=[(e['p'],r) for e,r in R if r[0]!='200' or int(r[1])!=e['b']]; print('live asked',len(R),'bad',len(b),b[:10]); t=sorted(float(r[2]) for _,r in R); print('time median',t[len(t)//2],'max',t[-1])
