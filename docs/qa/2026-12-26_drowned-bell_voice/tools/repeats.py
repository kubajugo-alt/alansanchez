# usage: python3 repeats.py lines.json [n]   word n-grams (default 4) heard in two or more different lines, and line pairs with high overlap
import sys,json,re,collections
L=json.load(open(sys.argv[1]));N=int(sys.argv[2]) if len(sys.argv)>2 else 4
W={x['id']:re.findall(r"[a-zà-ÿ0-9']+",re.sub(r'\[[^\]]*\]','',x['text']).lower().replace('’',"'")) for x in L}
g=collections.defaultdict(set)
for i,w in W.items():
    for k in range(len(w)-N+1): g[' '.join(w[k:k+N])].add(i)
stop=set("the a an of and to in on it is was i you he she that this for with at as be my his her not don't it's do we they are have had there's if so but no one all up out from by me him what".split())
r=[(k,sorted(v)) for k,v in g.items() if len(v)>1 and sum(w not in stop for w in k.split())>=2]
r.sort(key=lambda t:(-len(t[1]),t[0]))
for k,v in r: print(k,'|',' '.join(v))
