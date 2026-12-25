# usage: python3 usage.py <repo> <lines.json> > usage.json   where each line id is named in the code (file:line), excluding lines.js and tables that only set poses
import sys,json,re,glob,os
repo,L=sys.argv[1],json.load(open(sys.argv[2]))
src={}
for f in sorted(glob.glob(repo+'/js/**/*.js',recursive=True))+[repo+'/index.html']:
    b=os.path.relpath(f,repo)
    if b=='js/lines.js': continue
    src[b]=open(f,encoding='utf8').read().split('\n')
idx={}
for b,ls in src.items():
    for n,l in enumerate(ls,1):
        for m in re.finditer(r"[A-Za-z_][A-Za-z0-9_]*",l):
            idx.setdefault(m.group(0),[]).append((b,n))
out={}
for x in L:
    out[x['id']]=[f"{b}:{n}" for b,n in dict.fromkeys(idx.get(x['id'],[]))]
json.dump(out,sys.stdout,indent=0)
