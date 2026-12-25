#!/usr/bin/env python3
"""The weekend game (docs/design/WEEKEND-PLAY.md): checks the lines, then writes the readable script and the game's data from them.

    python3 make.py             check everything, write README.md and ../../systems/dialogue-play.js
    python3 make.py --check     check only, write nothing

The lines live in scenes.json, barks.json, texts.json; the words on the screen in words.json; new speakers in people.json.
Do not edit README.md or systems/dialogue-play.js by hand. Every id is play-<something>.
The checks are those of ../check.py, run on these files with ../roster.json and people.json together, plus the countable rules of
../STYLE.md and ../VOICE.md. Standard library only.
"""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
UP = HERE.parent
OUT = UP.parent / 'systems' / 'dialogue-play.js'
PARTS = ['scenes', 'barks', 'texts', 'words']
doc = {n: json.loads((HERE / (n + '.json')).read_text(encoding='utf-8')) for n in PARTS + ['people']}
scenes, threads, words = doc['scenes']['scenes'], doc['texts']['threads'], doc['words']
barks = {k: v for k, v in doc['barks'].items() if k != 'meta'}
bad = []

# 1. ../check.py on these files, with the new people added to the roster
with tempfile.TemporaryDirectory() as t:
    t = Path(t)
    shutil.copy(UP / 'check.py', t)
    for f in UP.glob('*.json'): shutil.copy(f, t)
    roster = json.loads((UP / 'roster.json').read_text(encoding='utf-8'))
    known = {c['id'] for c in roster['characters']}
    roster['characters'] += [c for c in doc['people']['characters'] if c['id'] not in known]
    (t / 'roster.json').write_text(json.dumps(roster), encoding='utf-8')
    for n in PARTS[:3]: (t / ('play-' + n + '.json')).write_text(json.dumps(doc[n]), encoding='utf-8')   # words.json holds game data, not lines: checked below
    run = subprocess.run([sys.executable, str(t / 'check.py')], capture_output=True, text=True)
    print('\n'.join(l for l in run.stdout.strip().splitlines() if l.startswith(('play-', 'total', 'roster', 'ok', 'PROBLEMS', '  '))))
    if run.returncode: bad.append('check.py found problems')

# 2. the rules that can be counted
def spoken():
    for s in scenes:
        for k in ('lines', 'repeat'):
            for l in s.get(k, []): yield s['id'], l
    for k, b in barks.items():
        for l in b['barks']: yield k, l
lines = [(w, l) for w, l in spoken() if 'text' in l]
BANNED = r'\b(zodiac|sign|signs|signed|club|clubs|horoscope|thirteen|thirteenth|aries|gemini|taurus|cancer|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces|initiat\w*|rowing|crew trials|river)\b'
for w, l in lines:
    x = l['text']
    if len(x.split()) > 20: bad.append('%s: over twenty words: %s' % (w, x))
    if re.search(BANNED, x, re.I): bad.append('%s: says what nobody says: %s' % (w, x))
    if l['who'] == 'TRIPP' and re.search(r'\b(fuck|shit|damn|hell)\w*', x, re.I): bad.append('%s: Tripp never swears: %s' % (w, x))
ids = [s['id'] for s in scenes] + [t['id'] for t in threads] + list(barks)
for i in ids:
    if not i.startswith('play-'): bad.append('id does not start play-: ' + i)
if len(ids) != len(set(ids)): bad.append('two things share an id')
for t in threads:
    for m in t['messages']:
        x = m['text']
        if m['from'] == 'vera' and (x != x.lower() or re.search(r'[.,!?\']', x) or len(x.split()) > 4): bad.append('Vera does not write like that: ' + x)
        if m['from'] == 'charlie' and x != 'bro' and x != x.upper(): bad.append('Charlie does not write like that: ' + x)
        if m['from'] in ('theo', 'julian', 'adrian') and x != x.lower(): bad.append('%s writes in lower case: %s' % (m['from'], x))
        if m['from'] == 'unknown' and (x != x.lower() or x.count(',') != 1 or x.count('.') != 1): bad.append('The unknown number writes one comma, one period: ' + x)
EN = words['play-english']
for x in EN['word']:
    if '___' not in x['text'] or not all(x.get(k) for k in ('right', 'pompous', 'wrong', 'charlie')): bad.append('english word item is incomplete: ' + x['text'])
for x in EN['cut']:
    if not 0 <= x['dead'] < len(x['text'].split(' ')): bad.append('english cut is out of range: ' + x['text'])
for x in EN['line']:
    if len(x['options']) < 2: bad.append('english line has too few options: ' + x['text'])
if len(EN['word']) < 4 or len(EN['cut']) < 3 or len(EN['line']) < 3: bad.append('english needs at least 4 word, 3 cut and 3 line items (the game draws that many)')
per = {}
for _, l in lines: per[l['who']] = per.get(l['who'], 0) + 1
nb = sum(len(b['barks']) for b in barks.values())
wc = sum(len(l['text'].split()) for _, l in lines)
long = [(w, l['text']) for w, l in lines if len(l['text'].split()) > 10]
print('play: %d talks, %d barks, %d spoken lines in all, %.1f words each, %d over ten words; %d text threads' % (len(scenes), nb, len(lines), wc / len(lines), len(long), len(threads)))
print('by speaker: ' + ', '.join('%s %d' % kv for kv in sorted(per.items(), key=lambda kv: -kv[1])))
for w, x in long: print('  long: [%s] %s' % (w, x))
if bad: print('\nPROBLEMS\n  ' + '\n  '.join(bad)); sys.exit(1)
if '--check' in sys.argv: sys.exit(0)

# 3. the script to read
out = ['# The weekend game: the lines', '', 'Written by `make.py` from the `.json` files here. The design is `docs/design/WEEKEND-PLAY.md`; the section of each talk is in brackets. Drafts until the author has read them.', '']
def say(ls):
    for l in ls:
        out.append('> *%s*' % l['note'] if 'cue' in l else '> **%s** %s' % (l['who'], l['text'])); out.append('>')
    if ls: out.pop()
    out.append('')
section = None
for s in scenes:
    sec = s['where'].split(' ')[0]
    if sec != section: section = sec; out.append('## Section %s\n' % sec)
    out.append('**%s** (`%s`, %s)%s\n' % (s['title'], s['id'], s['where'], ' ' + s['when'] if s['when'] else ''))
    say(s['lines'])
    if s.get('repeat'): out.append('If he comes back:\n'); say(s['repeat'])
out.append('## Said in passing\n')
for k, b in barks.items():
    out.append('**`%s`** %s\n' % (k, b['note']))
    for l in b['barks']:
        cond = ', '.join('%s %s' % (a, l[a]) for a in ('min', 'max', 'kit', 'thing', 'at', 'after') if a in l)
        out.append('- **%s** %s%s' % (l['who'], l['text'], ' *(%s)*' % cond if cond else ''))
    out.append('')
out.append('## The phone\n')
for t in threads:
    out.append('**`%s`**%s %s\n' % (t['id'], ' ' + t['at'] if t['at'] else '', t['trigger']))
    for m in t['messages']: out.append('> **%s** `%s`' % (m['from'].upper(), m['text'])); out.append('>')
    out.pop(); out.append('')
out.append('## Miss Sinclair\'s red pen (English, section 3.1)\n')
for x in EN['word']: out.append('- *Pick:* %s → **%s** / %s / %s / %s' % (x['text'], x['right'], x['pompous'], x['wrong'], x['charlie']))
for x in EN['cut']: out.append('- *Cut:* %s → cut "%s". %s' % (x['text'], x['text'].split(' ')[x['dead']], x.get('yes', '')))
for x in EN['line']: out.append('- *The line, after* "%s" → **%s** / %s' % (x['text'], x['options'][0], ' / '.join(x['options'][1:])))
out.append('\n## Files\n\n- `scenes.json` the talks, `barks.json` single lines, `texts.json` the phone, `words.json` the words on the screen, `people.json` the speakers.\n- `make.py` checks all of it and writes this page and `systems/dialogue-play.js`. Change the `.json` files and run it again.\n')
(HERE / 'README.md').write_text('\n'.join(out), encoding='utf-8')

# 4. the same lines as game data
J = lambda o: json.dumps(o, ensure_ascii=False)
COLORS = {'MR. THACKERAY': '#7fae8c', 'MR. FENNIMORE': '#b58fc4', 'MISS ROOK': '#8e9a7a', 'SLOANE': '#a7b6a0', 'HATTIE': '#b7c2a8', 'PAIGE': '#c79a9a',
          'CLEM': '#d0a7b8', 'MARGOT': '#b8a3c9', 'NEIL': '#9fb0c4', 'ANNIE': '#c4b49f', 'SIMON': '#a4a89a', 'MR. DOBBS': '#9a8f7a', 'DJ': '#58a6ff',
          'THE GUEST': '#d8c48a', 'ADRIAN': '#8aa0b5', 'ANSEL': '#a3b58a'}
js = ['/* The 13th Sign · the weekend game: talks, barks, texts and screen words for free time, classes, errands, mischief, the Book (data only).',
      ' * Written by writing/play/make.py from the .json files there. Change those, not this. Design: docs/design/WEEKEND-PLAY.md. Drafts until the author has read them. */',
      '(function (root) {', "  'use strict';", '  const D = root.Sign13Data = root.Sign13Data || {};', '  D.dialogue = D.dialogue || {}; D.texts = D.texts || {}; D.speakers = D.speakers || {};', '']
for s in scenes:
    js.append('  D.dialogue[%s] = [\n    %s\n  ];' % (J(s['id']), ',\n    '.join(J(l) for l in s['lines'])))
    if s.get('repeat'): js.append('  D.dialogue[%s] = [\n    %s\n  ];' % (J(s['id'] + '.repeat'), ',\n    '.join(J(l) for l in s['repeat'])))
js.append('')
for t in threads: js.append('  D.texts[%s] = [\n    %s\n  ];' % (J(t['id']), ',\n    '.join(J(m) for m in t['messages'])))
js.append('\n  D.barks = Object.assign(D.barks || {}, %s);' % J({k: v['barks'] for k, v in barks.items()}))
js.append('  D.playWords = %s;' % J({k: v for k, v in words.items() if k != 'meta'}))
js.append('  const color = %s;' % J(COLORS))
js.append('  for (const k in color) D.speakers[k] = D.speakers[k] || { color: color[k] };')
js.append("})(typeof window !== 'undefined' ? window : globalThis);\n")
OUT.write_text('\n'.join(js), encoding='utf-8')
print('wrote README.md and ' + str(OUT.relative_to(UP.parent)))
