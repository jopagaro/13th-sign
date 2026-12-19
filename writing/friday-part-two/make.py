#!/usr/bin/env python3
"""The second half of Friday night: checks the lines, then writes the readable script and the game's data from them.

    python3 make.py             check everything, write README.md and dialogue-friday-two.js
    python3 make.py --check     check only, write nothing

The lines live in scenes.json, road.json, texts.json and barks.json; the beat sheet in beats.md. Do not edit README.md or the .js by hand.
The checks are the ones of ../check.py, run on these files with ../roster.json and people.json together. Standard library only.
"""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
UP = HERE.parent
PARTS = ['scenes', 'road', 'texts', 'barks']
doc = {n: json.loads((HERE / (n + '.json')).read_text(encoding='utf-8')) for n in PARTS + ['people']}
scenes, road, threads = doc['scenes']['scenes'], doc['road']['road'], doc['texts']['threads']
bad = []

# 1. the folder's own check, with the new people added to the roster
with tempfile.TemporaryDirectory() as t:
    t = Path(t)
    shutil.copy(UP / 'check.py', t)
    for f in UP.glob('*.json'): shutil.copy(f, t)
    roster = json.loads((UP / 'roster.json').read_text(encoding='utf-8'))
    known = {c['id'] for c in roster['characters']}
    roster['characters'] += [c for c in doc['people']['characters'] if c['id'] not in known]
    (t / 'roster.json').write_text(json.dumps(roster), encoding='utf-8')
    for n in PARTS: (t / ('two-' + n + '.json')).write_text(json.dumps(doc[n]), encoding='utf-8')
    run = subprocess.run([sys.executable, str(t / 'check.py')], capture_output=True, text=True)
    print(run.stdout.strip())
    if run.returncode: bad.append('check.py found problems')

# 2. rules of ../STYLE.md that can be counted
def spoken():
    for s in scenes:
        for k in ('lines', 'repeat'):
            for l in s.get(k, []): yield s['id'], l
    for rid, r in road.items():
        for k in ('grid', 'grid_cold', 'won', 'lost', 'after'):
            for l in r.get(k, []): yield rid + '.' + k, l
        for a in r.get('at', []):
            for l in a.get('lines', []): yield '%s at %s m' % (rid, a['s']), l
    for k, b in doc['barks'].items():
        if k != 'meta':
            for l in b['barks']: yield k, l
lines = [(w, l) for w, l in spoken() if 'text' in l]
long = [(w, l['text']) for w, l in lines if len(l['text'].split()) > 10]
for w, l in lines:
    if len(l['text'].split()) > 20: bad.append('%s: over twenty words: %s' % (w, l['text']))
    if re.search(r'\b(zodiac|sign|signs|club|thirteen|aries|gemini|initiat\w*)\b', l['text'], re.I): bad.append('%s: says too much: %s' % (w, l['text']))
ids = {t['id'] for t in threads}
for rid, r in road.items():
    for a in r.get('at', []):
        if 'texts' in a and a['texts'] not in ids: bad.append('%s: no thread %s' % (rid, a['texts']))
for t in threads:
    for m in t['messages']:
        x = m['text']
        if m['from'] == 'vera' and (x != x.lower() or re.search(r'[.,!?\']', x)): bad.append('Vera does not write like that: ' + x)
        if m['from'] == 'charlie' and x != 'bro' and x != x.upper(): bad.append('Charlie does not write like that: ' + x)
per = {}
for _, l in lines: per[l['who']] = per.get(l['who'], 0) + 1
words = sum(len(l['text'].split()) for _, l in lines)
print('part two: %d spoken lines, %.1f words each, %d over ten words; %d texts' % (len(lines), words / len(lines), len(long), sum(len(t['messages']) for t in threads)))
print('by speaker: ' + ', '.join('%s %d' % kv for kv in sorted(per.items(), key=lambda kv: -kv[1])))
for w, x in long: print('  long: [%s] %s' % (w, x))
if bad: print('\nPROBLEMS\n  ' + '\n  '.join(bad)); sys.exit(1)
if '--check' in sys.argv: sys.exit(0)

# 3. the script to read
TH = {t['id']: t for t in threads}
out = []
def say(ls):
    for l in ls:
        out.append('> *%s*' % l['note'] if 'cue' in l else '> **%s** %s' % (l['who'], l['text'])); out.append('>')
    if ls: out.pop()
    out.append('')
def text(tid):
    t = TH[tid]
    for m in t['messages']: out.append('> **%s** `%s`' % (m['from'].upper(), m['text'])); out.append('>')
    out.pop(); out.append('')
def scene(sid):
    s = next(x for x in scenes if x['id'] == sid)
    out.append('**%s.** %s\n' % (s['title'], s['when'])); say(s['lines'])
    if s.get('repeat'): out.append('If he comes back:\n'); say(s['repeat'])
def drive(rid):
    r = road[rid]
    if r.get('grid'): out.append('On the line:\n'); say(r['grid'])
    if r.get('grid_cold'): out.append('On the line, as long as the talk outside Altair cannot be played yet:\n'); say(r['grid_cold'])
    for a in r.get('at', []):
        out.append('At %s m%s:%s\n' % (format(a['s'], ','), ', near ' + a['near'] if a.get('near') else '', ' *%s*' % a['note'] if a.get('note') else ''))
        if a.get('lines'): say(a['lines'])
        if a.get('texts'): text(a['texts'])
    for k, h in (('won', 'Won:'), ('lost', 'Lost:'), ('after', 'Then, either way:')):
        if r.get(k): out.append(h + '\n'); say(r[k])
def barks(k):
    b = doc['barks'][k]; out.append('**In passing.** %s\n' % b['note'])
    say([{'who': l['who'], 'text': ('(%s) ' % l['room'] if 'room' in l else '') + l['text']} for l in b['barks']])
H = lambda t: out.append('### ' + t + '\n')
H('Altair · 11:24 PM'); out.append("The scene's own lines stay as they are. This is what is added.\n"); scene('altair-vera-lost'); scene('altair-vera-won'); scene('altair-vera-watches')
H('Leaving Altair · 11:55 PM'); scene('altair-out'); scene('leaving')
H('Aries · 12:10 AM'); drive('aries')
H('The drive · 12:40 AM'); out.append('Aria is ahead, on the phone.\n'); drive('cruise-altair-siberia')
H('Siberia · 1:00 AM'); scene('siberia-door'); out.append('On the steps:\n'); text('aria-siberia'); scene('siberia-theo'); scene('siberia-barman'); scene('siberia-line'); out.append('While he looks round:\n'); text('charlie-did-you-ask'); scene('siberia-gemma')
H('Gemini · 2:00 AM'); drive('gemini')
H('Siberia again · 3:15 AM'); scene('siberia-after'); out.append('> **CHARLIE** `BRIGGS IS DOING ROOM CHECKS`\n>\n> **CHARLIE** `bro`\n>\n> **CHARLIE** `BRO`\n'); scene('siberia-briggs')
H('Going Home · 3:16 AM'); drive('home')
H('The way in · 3:30 AM'); text('charlie-not-briggs'); scene('yard'); barks('briggs_outside'); barks('caldwell_room_checks')
H('Bed · 3:40 AM'); scene('bed-made'); scene('bed-late'); scene('bed-dark'); scene('bed-stand')
H('The end · 4:05 AM'); text('vera-home'); out.append('The title.\n')
files = '''## Files

- `scenes.json` the talks, `road.json` what is said while driving, `texts.json` the phone, `barks.json` single lines, `people.json` five new people for the roster, `beats.md` the page above.
- `make.py` checks all of it (the checks of `../check.py` plus a few of its own) and writes this page and `dialogue-friday-two.js`, the same lines as the game reads them. Change the lines in the `.json` files and run it again.
'''
(HERE / 'README.md').write_text((HERE / 'beats.md').read_text(encoding='utf-8').rstrip() + '\n\n---\n\n## The script\n\n' + '\n'.join(out).rstrip() + '\n\n---\n\n' + files, encoding='utf-8')

# 4. the same lines as game data
J = lambda o: json.dumps(o, ensure_ascii=False)
js = ['/* The 13th Sign · Friday night, part two: dialogue, texts and what is said on the road (data only).',
      ' * Written by writing/friday-part-two/make.py from the .json files there. Change those, not this. Drafts until the author has read them. */',
      '(function (root) {', "  'use strict';", '  const D = root.Sign13Data = root.Sign13Data || {};', '  D.dialogue = D.dialogue || {}; D.texts = D.texts || {}; D.road = D.road || {}; D.speakers = D.speakers || {};', '']
for s in scenes:
    js.append('  D.dialogue[%s] = [\n    %s\n  ];' % (J(s['id']), ',\n    '.join(J(l) for l in s['lines'])))
    if s.get('repeat'): js.append('  D.dialogue[%s] = [\n    %s\n  ];' % (J(s['id'] + '.repeat'), ',\n    '.join(J(l) for l in s['repeat'])))
js.append('')
for t in threads:
    if t['id'] != 'charlie-friend': js.append('  D.texts[%s] = [\n    %s\n  ];' % (J(t['id']), ',\n    '.join(J(m) for m in t['messages'])))
js.append('')
for k, r in road.items(): js.append('  D.road[%s] = %s;' % (J(k), J(r)))
js.append('\n  D.barks = Object.assign(D.barks || {}, %s);' % J({k: v['barks'] for k, v in doc['barks'].items() if k != 'meta'}))
js.append("  for (const [who, color] of [['DOORMAN', '#8b97a8'], ['MARCUS', '#b5524a'], ['BARMAN', '#9aa7b5'], ['GIRL IN LINE', '#b9b4d0']]) D.speakers[who] = D.speakers[who] || { color };")
js.append("})(typeof window !== 'undefined' ? window : globalThis);\n")
(HERE / 'dialogue-friday-two.js').write_text('\n'.join(js), encoding='utf-8')
print('wrote README.md and dialogue-friday-two.js')
