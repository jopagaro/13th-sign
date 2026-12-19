#!/usr/bin/env python3
"""SCRIPT.md is the source; this writes the same lines as data. Standard library only. The grammar is ../saturday/build.py's, whose parser is used.

    python3 build.py           write lines.json and dialogue-friday-afternoon.js
    python3 build.py --read    the same, and print every line for reading aloud
"""
import importlib.util, json, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('saturday', os.path.join(HERE, '..', 'saturday', 'build.py')); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S); S.HERE = HERE
scenes, threads, road, heard = S.data(S.parse())

known = {c['who'] for f in ('../roster.json', 'people.json') for c in json.load(open(os.path.join(HERE, f), encoding='utf-8'))['characters']}
bad = [(s['id'], l) for s in scenes + heard for l in s['lines'] + s.get('repeat', []) + s.get('again', []) if 'who' in l and (l['who'] not in known or len(l['text'].split()) > 12)]
if bad: sys.exit('\n'.join('%s: unknown speaker or too long: %s' % (i, l) for i, l in bad))
plan = ['Nice Porsche. Was it your grandfather\'s?', 'Yeah. He had good taste.']
said = [l.get('text') for s in scenes if s['id'] == 'chirp' for l in s['lines']]
assert said[said.index(plan[0]) + 1] == plan[1], 'the exchange from the plan has changed'

out = {'meta': {'title': 'Friday afternoon', 'source': 'Written by build.py from SCRIPT.md. Change the line there.'}, 'scenes': scenes, 'overheard': heard, 'texts': threads}
with open(os.path.join(HERE, 'lines.json'), 'w', encoding='utf-8') as f: json.dump(out, f, indent=1, ensure_ascii=False); f.write('\n')
q = lambda v: json.dumps(v, ensure_ascii=False)
o = ['/* The 13th Sign, Friday, October 13 2006, 3:30 PM: the errand, the library, the Regents, the back stair. Data only.', ' * Written by writing/friday-afternoon/build.py from SCRIPT.md. Load it after sign13.js and dialogue-friday.js. */', '(function (root) {', "  'use strict';", '  const D = root.Sign13Data = root.Sign13Data || {};', "  for (const k of ['dialogue', 'texts', 'repeat', 'speakers', 'scraps']) D[k] = D[k] || {};"]
for s in scenes:
    o += ['  // ' + s['when'], '  D.dialogue[%s] = [\n    %s\n  ];' % (q(s['id']), ',\n    '.join(q(l) for l in s['lines']))]
    if s.get('repeat'): o.append('  D.repeat[%s] = %s;' % (q(s['id']), q(s['repeat'])))
for h in heard: o += ['  // ' + h['spot'], '  D.scraps[%s] = %s;' % (q(h['id']), q(h['lines']))]
for t in threads: o += ['  // ' + t['trigger'], '  D.texts[%s] = %s;' % (q(t['id']), q(t['messages']))]
o += ["  const color = {\"FINCH\": \"#7f9c86\", \"TUCKER\": \"#b8a47c\", \"ELLIOT\": \"#8fa3bf\", \"TRIPP\": \"#b9c0cb\", \"BROOKS\": \"#8f98a6\", \"FITZ\": \"#a7b59a\", \"ASHBY\": \"#9aa7c0\"};", '  for (const k in color) D.speakers[k] = D.speakers[k] || { color: color[k] };', "})(typeof window !== 'undefined' ? window : globalThis);", '']
open(os.path.join(HERE, 'dialogue-friday-afternoon.js'), 'w', encoding='utf-8').write('\n'.join(o))
n = [l for s in scenes + heard for l in s['lines'] if 'who' in l]
print('%d conversations, %d spoken lines, %d said again, %d texts' % (len(scenes) + len(heard), len(n), sum(len(s.get('repeat', [])) for s in scenes), sum(len(t['messages']) for t in threads)))
if '--read' in sys.argv:
    for s in scenes + heard:
        print('\n' + s['id']); [print('   %-8s %s' % (l.get('who', '(' + l.get('cue', '') + ')'), l.get('text', l.get('note')))) for l in s['lines']]
