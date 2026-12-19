#!/usr/bin/env python3
"""SCRIPT.md is the source. This writes the same lines as data. Standard library only. Same grammar and same files as ../saturday/build.py.

    python3 build.py           write scenes.json, texts.json, road.json, dialogue-sunday.js, and check the plan's own lines
    python3 build.py --check   the same, then run ../check.py on them (in a temporary folder, with the rosters joined)
    python3 build.py --read    the same as --check, and print every line for reading aloud

    ## 10:00 AM · Damage Control · `step-id`      a chapter
    ### sun-bench                                 a conversation; also `### text: id · 09:52` and `### road: id`
    a paragraph                                   title, where and when
    - **ELI:** Yeah.                              a spoken line
    - {700}                                       ms of silence before the next line
    - *(cue-name) What is seen.* {2500}           a beat and how long it has, in ms
    - `again` **WHO:** ...                        said if Eli comes back
    - `vera` ok     - `eli>vera` fast             a text message
    - `at .5` / `pass` / `won` ... **WHO:** ...   on a road: starts a new group, which runs until the next tag
"""
import json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
PEOPLE = ('../roster.json', '../friday-part-two/people.json', '../saturday/people.json', 'people.json')
COLORS = {'NAOMI': '#6f8fd8', 'CONRAD': '#8a93a0', 'MARINA': '#9fc4d6', 'PEMBROKE': '#9a7b4f', 'SINCLAIR': '#c2a15a', 'ELLIOT': '#c9a24a',
          'TRIPP': '#b9c0cb', 'BROOKS': '#8f98a6', 'FITZ': '#a7b59a', 'HOLLIS': '#a89f8c', 'ASHBY': '#9aa7c0'}
CONTACTS = [('naomi', 'Naomi', 'Naomi Akiyama', 'Honda CBR1000RR'), ('conrad', 'Conrad', 'Conrad Blackwell', 'Mercedes SLR McLaren'),
            ('tripp', 'Tripp', 'Lowell Thatcher Kingsley III', 'BMW M6'), ('owen', 'Owen', 'Owen Prewitt', 'Volvo V70 R')]
PLACES = [('elysium', 'Elysium', 'altair'), ('mountain', "Blackwell's Mountain", 'industrial')]
# Word for word from docs/CAMPAIGN.md, section 9. If one of these changes, the build stops.
PLAN = {'mon-class': [('SINCLAIR', 'Mr. Ophiuchus.'), ('ELI', 'Hm?'), ('SINCLAIR', 'Was there something particularly exhausting about your weekend?')],
        'unknown-number': [('unknown', 'welcome to the club, serpentarius.')]}
TAGS = ('grid', 'near', 'pass', 'back', 'won', 'lost', 'after')

SPOKEN = re.compile(r"^\*\*([A-Z][A-Z. '-]*):\*\* (.+)$")
CUE = re.compile(r'^\*\(([a-z0-9-]+)\) (.+)\*(?: \{(\d+)\})?$')
TAG = re.compile(r'^`([^`]+)` (.+)$')


def stop(n, msg): sys.exit('SCRIPT.md line %d: %s' % (n, msg))


def parse():
    step = title = None; cur = None; out = []; hush = 0

    def line(n, s):
        nonlocal hush
        m = SPOKEN.match(s)
        if m: e = {'who': m[1], 'text': m[2]}
        else:
            m = CUE.match(s)
            if not m: stop(n, 'neither a spoken line nor a beat: ' + s)
            e = {'cue': m[1], 'note': m[2], 'pause': int(m[3] or 1400)}
        if hush: e['pause'] = e.get('pause', 0) + hush; hush = 0
        return e
    for n, raw in enumerate(open(os.path.join(HERE, 'SCRIPT.md'), encoding='utf-8'), 1):
        s = raw.rstrip()
        if not s or s.startswith('# '): continue
        if s.startswith('## '):
            p = s[3:].split(' \u00b7 '); cur = None; step, title = p[2].strip('`'), p[1]; continue
        if s.startswith('### '):
            m = re.match(r'(?:(text|road): )?([a-z0-9-]+)(?: \u00b7 (\d\d:\d\d))?$', s[4:])
            if not m: stop(n, 'heading not understood')
            cur = {'kind': m[1] or 'scene', 'id': m[2], 'at': m[3], 'step': step, 'title': title, 'when': '', 'lines': [], 'repeat': [], 'groups': [], 'messages': []}
            out.append(cur); continue
        if cur is None: continue
        if not s.startswith('- '):
            if not (cur['lines'] or cur['groups'] or cur['messages']): cur['when'] = (cur['when'] + ' ' + s).strip()
            continue
        s = s[2:]; m = re.match(r'^\{(\d+)\}$', s)
        if m: hush = int(m[1]); continue
        m = TAG.match(s)
        if cur['kind'] == 'text':
            if not m: stop(n, 'a text needs a name')
            msg = {'from': m[1], 'text': m[2]}
            if '>' in m[1]: msg['from'], msg['to'] = m[1].split('>')
            msg['delay'] = 800 if not cur['messages'] else min(5000, 900 + 70 * len(m[2]))
            cur['messages'].append(msg)
        elif cur['kind'] == 'road':
            if m: cur['groups'].append((m[1], [])); s = m[2]
            if not cur['groups']: stop(n, 'a road line needs a tag first')
            cur['groups'][-1][1].append(line(n, s))
        elif m:
            if m[1] != 'again': stop(n, 'unknown tag ' + m[1])
            cur['repeat'].append(line(n, m[2]))
        else: cur['lines'].append(line(n, s))
    return out


def data(blocks):
    scenes, threads, road, seen = [], [], {}, set()
    for b in blocks:
        if b['id'] in seen: sys.exit('two blocks are called ' + b['id'])
        seen.add(b['id'])
        if b['kind'] == 'scene':
            e = {'id': b['id'], 'step': b['step'], 'when': b['when'], 'lines': b['lines']}
            if b['repeat']: e['repeat'] = b['repeat']
            scenes.append(e)
        elif b['kind'] == 'text': threads.append({'id': b['id'], 'at': b['at'], 'trigger': b['when'], 'messages': b['messages']})
        else:
            r = {'title': b['title'], 'note': b['when']}
            if b['id'] == 'long-6-pass': r['flag'] = 'pisces.won'
            elif not b['id'].startswith('long-'): r['flag'] = b['id'] + '.won'
            for tag, lines in b['groups']:
                if tag.startswith('at '): r.setdefault('at', []).append({'share': float(tag[3:]), 'lines': lines})
                elif tag in TAGS and tag not in r: r[tag] = lines
                else: sys.exit('road %s: unknown or repeated tag %s' % (b['id'], tag))
            road[b['id']] = r
    for k, want in PLAN.items():
        got = [(l['who'], l['text']) for s in scenes if s['id'] == k for l in s['lines'] if 'who' in l] + [(m['from'], m['text']) for t in threads if t['id'] == k for m in t['messages']]
        if got != want: sys.exit('%s is no longer word for word as in the plan: %s' % (k, got))
    plan = open(os.path.join(HERE, '..', '..', 'docs', 'CAMPAIGN.md'), encoding='utf-8').read()
    for want in PLAN.values():
        for _, t in want:
            if t not in plan: sys.exit('not in docs/CAMPAIGN.md: ' + t)
    return scenes, threads, road


DOC = {
    'scenes': ['Each entry is one script for Sign13.dialogue.play(id). `lines` have the same shape as in systems/dialogue-friday.js; a cue is a beat for the scene to act out, `pause` is how long it has for it.',
               '`step` is the chapter. `repeat` is what that person says if Eli comes back: one line each time, in order, then the last one again.',
               'An id ending in -won or -lost is chosen by the flag of the race before it (mon-fitz-*: rivalry.won). sun-turn-*: the player picks which friend speaks. sun-talk-*: the player walks up.'],
    'texts': ['Same shape as writing/texts-friday-night.json. A message from eli has `to`, the thread it belongs in.'],
    'road': ['Same shape as ../saturday/road.json: `at` carries `share`, the part of the road already driven (0 to 1). Metres = share x ROUTE.length.',
             '`grid` is said before the start. `pass`: Eli goes past. `back`: the rival takes the place back. Each plays once. `won` or `lost`, then `after`, with everybody standing at the end.',
             'long-1 to long-6 are one race in six pieces. Only the last has a result, pisces.won. Lines are never waited for: if the next one is due, the rest of the last one is dropped.'],
}


def write(scenes, threads, road):
    def put(name, title, key, body):
        with open(os.path.join(HERE, name + '.json'), 'w', encoding='utf-8') as f:
            json.dump({'meta': {'title': title, 'source': 'Written by build.py from SCRIPT.md. Change the line there.', 'how_to_play': DOC[name]}, key: body}, f, indent=1, ensure_ascii=False); f.write('\n')
    put('scenes', 'Sunday and Monday: the talks', 'scenes', scenes); put('texts', "Sunday and Monday: Eli's phone", 'threads', threads)
    put('road', 'Sunday: what is said while driving', 'road', road)

    q = lambda v: json.dumps(v, ensure_ascii=False)
    rows = lambda L: '[\n' + ',\n'.join('    ' + q(x) for x in L) + '\n  ]'
    o = ["/* The 13th Sign \u00b7 Sunday, October 15 and Monday, October 16 2006: dialogue, texts and road talk (data only). A DRAFT, not wired in.",
         " * Written by build.py from SCRIPT.md. Change the line there. Load it after sign13.js, as dialogue-friday.js is.",
         " * Line format: see systems/README.md. D.repeat and D.road are read by the scenes, not by Sign13. */",
         "(function (root) {", "  'use strict';", "  const D = root.Sign13Data = root.Sign13Data || {};",
         "  for (const k of ['dialogue', 'texts', 'repeat', 'road', 'speakers']) D[k] = D[k] || {};", ""]
    last = None
    for s in scenes:
        if s['step'] != last: last = s['step']; o.append('  // ------------------------------------------------------------ ' + last)
        o.append('  // ' + s['when']); o.append('  D.dialogue[%s] = %s;' % (q(s['id']), rows(s['lines'])))
        if s.get('repeat'): o.append('  D.repeat[%s] = %s;' % (q(s['id']), rows(s['repeat'])))
    o.append('\n  // ------------------------------------------------------------ the phone')
    for t in threads: o.append('  // %s%s' % (t['at'] + ' \u00b7 ' if t['at'] else '', t['trigger'])); o.append('  D.texts[%s] = %s;' % (q(t['id']), rows(t['messages'])))
    o.append('\n  // ------------------------------------------------------------ on the road')
    for k, r in road.items(): o.append('  D.road[%s] = %s;' % (q(k), q(r)))
    o.append('\n  // ------------------------------------------------------------ names, contacts, places')
    o.append('  const color = %s;' % q(COLORS)); o.append('  for (const k in color) D.speakers[k] = D.speakers[k] || { color: color[k] };')
    o.append('  const add = (list, o) => { if (list && !list.some(x => x.id === o.id)) list.push(o); };')
    for i, n, full, note in CONTACTS: o.append('  add(D.contacts, %s);' % q({'id': i, 'name': n, 'full': full, 'note': note}))
    for i, n, r in PLACES:
        o.append('  add(D.locations, %s);' % q({'id': i, 'name': n, 'kind': 'place'}))
        o.append("  if (D.roads && !D.roads.some(r => r[1] === %s)) D.roads.push(%s);" % (q(i), q([r, i])))
    o.append("})(typeof window !== 'undefined' ? window : globalThis);\n")
    open(os.path.join(HERE, 'dialogue-sunday.js'), 'w', encoding='utf-8').write('\n'.join(o))


def check(read):
    """check.py looks at its own folder, so give it one: these files, and everybody's roster in one."""
    with tempfile.TemporaryDirectory() as t:
        shutil.copy(os.path.join(HERE, '..', 'check.py'), t)
        roster, known = None, set()
        for f in PEOPLE:
            p = os.path.join(HERE, f)
            if not os.path.exists(p): print('missing: ' + f); continue
            d = json.load(open(p, encoding='utf-8')); roster = roster or dict(d, characters=[])
            for c in d['characters']:
                if c['id'] in known and f != 'people.json': continue
                roster['characters'] = [x for x in roster['characters'] if x['id'] != c['id']]   # BOOTS and SOMEBODY have names now
                known.add(c['id']); roster['characters'].append(dict(c, in_hall_tonight=False))   # nobody is in the hall on Friday's terms
        json.dump(roster, open(os.path.join(t, 'roster.json'), 'w'))
        for f in ('scenes', 'texts', 'road'): shutil.copy(os.path.join(HERE, f + '.json'), t)
        return subprocess.call([sys.executable, 'check.py'] + (['--read'] if read else []), cwd=t)


if __name__ == '__main__':
    D = data(parse()); write(*D)
    print('%d talks, %d threads, %d roads' % tuple(len(x) for x in D))
    if '--check' in sys.argv or '--read' in sys.argv: sys.exit(check('--read' in sys.argv))
