# Writes report_2026-12-25.md from defects.json, coverage.csv and the text below: python3 report.py
import json, csv, os, collections
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = json.load(open(H + '/defects.json')); C = list(csv.DictReader(open(H + '/coverage.csv'))); T = open(H + '/tools/report_text.md').read()
v = collections.Counter(r['verdict'].split(' ')[0] for r in C); s = collections.Counter(x['severity'] for x in D)
miss = json.load(open(H + '/tools/missed.json')); o = []
for x in D:
    o += [f"### {x['id']} · {x['severity']} · {x['title']}", '', f"- **Where:** Chapter {x['location']['chapter']}, {x['location']['place']} ({x['location']['subject']}). {x['classification']}, {x['basis']}." + (f" Known as {x['known_as']}." if x.get('known_as') else ''), f"- **What happens:** {x['actual']}", f"- **Seen:** {x['frequency']}" + (f"; pictures: {', '.join(x['evidence'])}" if x['evidence'] else ''), f"- **Cause:** {x['suspected_cause']}", f"- **Fix:** {x['recommendation']}", f"- **Fixed when:** {' '.join(x['acceptance_criteria'])}", f"- **Why the tests missed it:** {miss[x['id']]}"]
    if x['branch_note']: o.append(f"- **State:** {x['branch_note']}")
    o.append('')
for k, w in dict(UNITS=len(C), OK=v['ok'], DEF=v['defect'], UNT=v['untested'], COUNTS=', '.join(f'{s[p]} {p}' for p in ('P0', 'P1', 'P2', 'P3', 'P4')), FINDINGS='\n'.join(o)).items(): T = T.replace('{{' + k + '}}', str(w))
assert '{{' not in T, 'a blank is left'; open(H + '/report_2026-12-25.md', 'w').write(T); print(len(T), 'characters;', dict(v), dict(s), 'without a verdict:', sum(not r['verdict'] for r in C))
