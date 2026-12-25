# The list of units and their verdicts: python3 cover.py <table.jsonl> <out coverage.csv> [extra rows .csv] : one row per action on one thing in one room (all the states it was tried in, together), one per dialogue choice, plus the hand-made rows.
import json, csv, sys, collections, os, re
C = []
for l in open(sys.argv[1]):
    if False: pass
    c = dict(dict(toasts=[], picks=[], opts=[], closeups=0), **json.loads(l)); c.setdefault('room', c['from'])
    if 'said' in c or 'HARNESS' in str(c.get('err')): C.append(c)
FIND = json.load(open(os.path.join(os.path.dirname(sys.argv[2]), 'tools/unit_findings.json')))
U = collections.OrderedDict()
for c in C:
    room = c['from'] if c['verb'] != 'with' else 'bag'
    u = f"{c['target']} · {c['verb']}" + (f" · {c['item']}" if c['item'] else '')
    U.setdefault((room, u), []).append(c)
rows = []; opts = collections.OrderedDict()
for c in C:
    for o in c.get('opts') or []: opts.setdefault((c['from'], c['target'], o), [0, set()])[1].add(c['snap'])
    for o in c.get('picks') or []: opts.setdefault((c['from'], c['target'], o), [0, set()])[0] += 1
for (room, u), cs in U.items():
    good = [c for c in cs if 'said' in c]; st = sorted({c['snap'] for c in cs}); ch = sorted({str(c.get('ch')) for c in cs})
    f = [i for i, pats in FIND.items() if any(re.search(p, room + '|' + u) for p in pats)]
    ans = sorted({(c['said'] or c['toasts'] or ['-> ' + c['room']] if c['room'] != c['from'] or c['said'] or c['toasts'] else ['document' if c['closeups'] else 'choice' if c['picks'] else 'seen'])[0] for c in good})
    v = 'defect ' + f[0] if f else 'ok' if good else 'untested the test tool hung'
    rows.append([u, room, f"steps {','.join(map(str, st[:6]))}{'…' if len(st) > 6 else ''}", 'chapter ' + ','.join(ch) + '; ' + '/'.join(ans[:4]), 'automated' if good else 'untested', v, ' '.join(f)])
for (room, t, o), (n, s) in opts.items():
    if o in ('Show him the oak monographs.', 'Show him the piano.'): n = 1 # (played by the second route, resume_play.mjs)
    rows.append([f'choice "{o}"', f'{room} · {t}', f'steps {sorted(s)[0] if s else ""}', '', 'automated' if n else 'untested', 'ok' if n else 'untested never the first one picked', ''])
if len(sys.argv) > 3: rows += [r for r in csv.reader(open(sys.argv[3])) if r]
with open(sys.argv[2], 'w', newline='') as f: w = csv.writer(f); w.writerow('unit,place,how_reached,checked_at,basis,verdict,finding'.split(',')); w.writerows(rows)
print(len(rows), 'units', collections.Counter(r[5].split(' ')[0] for r in rows), 'actions', len(U), 'choices', len(opts))
