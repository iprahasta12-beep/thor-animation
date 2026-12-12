"""Livelier physics on cape / hair / braids / fur: softer springs, more inertia, base wind (the preview varies it as gusts)."""
import json, sys
J = sys.argv[1]; j = json.load(open(J)); cs = j.get('constraints') or j.get('physics') or []
T = {'cape_': dict(inertia=.7, strength=70, damping=.9, mass=2.5, wind=4, gravity=0),   # v56 cape physics (+ wind for the preview gusts)
     'hair_': dict(inertia=.75, strength=75, damping=.8, mass=1.3, wind=4, gravity=20),
     'braid_': dict(inertia=.7, strength=90, damping=.8, mass=1.6, wind=3, gravity=30),
     'fur_': dict(inertia=.5, strength=150, damping=.72, mass=.6, wind=1.5, gravity=0)}
n = 0
for c in cs:
    if c.get('type', 'physics') != 'physics' or 'bone' not in c: continue
    for pre, v in T.items():
        if c['bone'].startswith(pre):
            c.update(v); seg = int(c['bone'][-1]) if c['bone'][-1].isdigit() else 1; c['mix'] = round(min(1, .7 + .1 * (seg - 1)), 2); n += 1; break
json.dump(j, open(J, 'w')); print('physics tuned', n)
