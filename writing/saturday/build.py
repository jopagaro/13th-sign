#!/usr/bin/env python3
"""SCRIPT.md is the source. This writes the same lines as data. Standard library only.

    python3 build.py           write scenes.json, texts.json, road.json, overheard.json, dialogue-saturday.js
    python3 build.py --check   the same, then run ../check.py on them (in a temporary folder, with the rosters joined)
    python3 build.py --read    the same as --check, and print every line for reading aloud

The grammar of SCRIPT.md:
    ## 9:30 AM · Morning After · `step-id`        a chapter
    ### sat-wake                                  a conversation; `### text: id · 10:31`, `### road: id`, `### overheard: id · place`
    a paragraph                                   where and when
    - **ELI:** Yeah.                              a spoken line
    - *(cue-name) What is seen.*                  a beat; `{2500}` at its end sets how long it has, in ms
    - `again` **WHO:** ...                        said if Eli comes back
    - `vera` ok     - `eli>vera` fast             a text message; `+4000` after the name sets its delay
    - `at .5` / `near` / `won` ... **WHO:** ...   on a road: starts a new group, which runs until the next tag
"""
import json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
COLORS = {'CORALIE': '#5fb7b0', 'GRANT': '#8c7a4e', 'ALEXANDER': '#d9a441', 'NAOMI': '#6f8fd8', 'BIANCA': '#d8c7a6', 'SCARLETT': '#a3283a',
          'LEONARDO': '#e2b23c', 'CONRAD': '#8a93a0', 'TRIPP': '#b9c0cb', 'BROOKS': '#8f98a6', 'FITZ': '#a7b59a', 'ASHBY': '#9aa7c0'}
CONTACTS = [('coralie', 'Coralie', 'Coralie Hayes', 'Porsche 911 Turbo Cabriolet'), ('grant', 'Grant', 'Grant Sterling', 'Aston Martin Vanquish'),
            ('alexander', 'Alexander', 'Alexander Haddad', 'Ford GT'), ('bianca', 'Bianca', 'Bianca Beaumont', 'Maserati GranSport'),
            ('scarlett', 'Scarlett', 'Scarlett Voss', 'MV Agusta F4'), ('leonardo', 'Leonardo', 'Leonardo De Luca', 'Lamborghini Murci\u00e9lago'),
            ('fitz', 'Fitz', 'Fitzgerald Carrington', 'Aston Martin V8 Vantage')]
PLACES = [('solarium', 'Solarium', 'coast'), ('orpheus', 'Orpheus', 'beaumont')]

SPOKEN = re.compile(r"^\*\*([A-Z][A-Z. '-]*):\*\* (.+)$")
CUE = re.compile(r'^\*\(([a-z0-9-]+)\) (.+?)\*(?: \{(\d+)\})?$')
TAG = re.compile(r'^`([^`]+)` (.+)$')


def stop(n, msg):
    sys.exit('SCRIPT.md line %d: %s' % (n, msg))


def line(n, s, pause):
    m = SPOKEN.match(s)
    if m: return {'who': m[1], 'text': m[2]}
    m = CUE.match(s)
    if m: return {'cue': m[1], 'note': m[2], 'pause': int(m[3] or pause)}
    stop(n, 'neither a spoken line nor a beat: ' + s)


def parse():
    step = title = None; cur = None; out = []
    for n, raw in enumerate(open(os.path.join(HERE, 'SCRIPT.md'), encoding='utf-8'), 1):
        s = raw.rstrip()
        if not s or s.startswith('# '): continue
        if s.startswith('## '):
            p = s[3:].split(' \u00b7 '); cur = None
            step = p[2].strip('`') if len(p) > 2 else None; title = p[1] if len(p) > 1 else p[0]
            continue
        if s.startswith('### '):
            m = re.match(r'(?:(text|road|overheard): )?([a-z0-9-]+)(?: \u00b7 (.+))?$', s[4:])
            if not m: stop(n, 'heading not understood')
            cur = {'kind': m[1] or 'scene', 'id': m[2], 'extra': m[3], 'step': step, 'title': title, 'when': '', 'lines': [], 'repeat': [], 'groups': [], 'messages': []}
            out.append(cur); continue
        if cur is None: continue
        if not s.startswith('- '): cur['when'] = (cur['when'] + ' ' + s).strip(); continue
        s = s[2:]; pause = 2200 if step == 'virgo' else 1400
        m = TAG.match(s)
        if cur['kind'] == 'text':
            if not m: stop(n, 'a text needs a name')
            who, _, delay = m[1].partition('+'); who = who.strip(); msg = {'from': who, 'text': m[2]}
            if '>' in who: msg['from'], msg['to'] = who.split('>')
            msg['delay'] = int(delay) if delay else (800 if not cur['messages'] else min(5000, 900 + 70 * len(m[2])))
            cur['messages'].append(msg)
        elif cur['kind'] == 'road':
            if m: cur['groups'].append((m[1], [])); s = m[2]
            if not cur['groups']: stop(n, 'a road line needs a tag first')
            cur['groups'][-1][1].append(line(n, s, pause))
        elif m:
            if m[1] != 'again': stop(n, 'unknown tag ' + m[1])
            cur['repeat'].append(line(n, m[2], pause))
        else: cur['lines'].append(line(n, s, pause))
    return out


def ampm(t):
    return t if t and re.match(r'\d\d:\d\d$', t) else None


def data(blocks):
    whos = {}
    for f in ('../roster.json', '../friday-part-two/people.json', 'people.json'):
        p = os.path.join(HERE, f)
        if os.path.exists(p):
            for c in json.load(open(p, encoding='utf-8'))['characters']: whos[c['who']] = c['id']
    scenes, threads, road, heard, seen = [], [], {}, [], set()
    for b in blocks:
        key = b['kind'] + b['id']
        if key in seen: sys.exit('two blocks are called ' + b['id'])
        seen.add(key)
        if b['kind'] == 'scene':
            e = {'id': b['id'], 'step': b['step'], 'when': b['when'], 'lines': b['lines']}
            if b['repeat']: e['repeat'] = b['repeat']
            scenes.append(e)
        elif b['kind'] == 'text':
            threads.append({'id': b['id'], 'at': ampm(b['extra'] and b['extra'].zfill(5)), 'trigger': b['when'], 'messages': b['messages']})
        elif b['kind'] == 'overheard':
            names = []
            for l in b['lines']:
                if 'who' in l and whos.get(l['who'], l['who']) not in names: names.append(whos.get(l['who'], l['who']))
            heard.append({'id': b['id'], 'where': b['extra'], 'spot': b['when'], 'who': names, 'lines': b['lines'], 'again': b['repeat']})
        elif b['groups']:
            r = {'title': b['title'], 'flag': b['id'] + '.won', 'note': b['when']}
            for tag, lines in b['groups']:
                if tag.startswith('at '): r.setdefault('at', []).append({'share': float(tag[3:]), 'lines': lines})
                elif tag in ('grid', 'near', 'pass', 'back', 'won', 'lost', 'hill', 'harbor'):
                    if tag in r: sys.exit('road %s has two groups called %s' % (b['id'], tag))
                    r[tag] = lines
                else: sys.exit('road %s: unknown tag %s' % (b['id'], tag))
            road[b['id']] = r
    return scenes, threads, road, heard


DOC = {
    'scenes': ['Each entry is one script for Sign13.dialogue.play(id). `lines` have the same shape as in systems/dialogue-friday.js; a cue is a beat for the scene to act out, `pause` is how long it has for it.',
               '`step` is the chapter. `repeat` is what that person says if Eli comes back: one line each time, in order, then the last one again.',
               'An id ending in -won or -lost is chosen by the flag of the race before it. Sign13 sets dlg.<id> when a script has ended.'],
    'texts': ['Same shape as writing/texts-friday-night.json. A message from eli has `to`, the thread it belongs in.'],
    'road': ['Same shape as ../friday-part-two/road.json, except that `at` carries `share`, the part of the road already driven (0 to 1), because these roads are not built. Metres = share x ROUTE.length.',
             '`grid` is said before the start. `near`: close behind the rival. `pass`: Eli goes past. `back`: the rival takes the place back. Each plays once.',
             '`won` or `lost` play with the cars standing at the end, before the result card. `flag` keeps the result (1 or 0). Won or lost, the day goes on.',
             '`hill` and `harbor` (libra) play when the player has chosen a side of the fork.'],
    'overheard': ['Same shape as `overheard` in writing/hall-friday-night.json. Plays without Eli when the player stands near; `again` if he comes back. When played, set the flag heard:<id>.'],
}


def write(scenes, threads, road, heard):
    def put(name, title, key, body):
        with open(os.path.join(HERE, name + '.json'), 'w', encoding='utf-8') as f:
            json.dump({'meta': {'title': title, 'source': 'Written by build.py from SCRIPT.md. Change the line there.', 'how_to_play': DOC[name]}, key: body}, f, indent=1, ensure_ascii=False); f.write('\n')
    put('scenes', 'Saturday: the talks', 'scenes', scenes); put('texts', "Saturday: Eli's phone", 'threads', threads)
    put('road', 'Saturday: what is said while driving', 'road', road); put('overheard', "Saturday: overheard at Bianca's", 'overheard', heard)

    q = lambda v: json.dumps(v, ensure_ascii=False)
    rows = lambda L, pad: '[\n' + ',\n'.join(pad + '  ' + q(x) for x in L) + '\n' + pad + ']'
    o = ["/* The 13th Sign \u00b7 Saturday, October 14 2006: dialogue, texts, road talk and overheard scraps (data only). A DRAFT, not wired in.",
         " * Written by build.py from SCRIPT.md. Change the line there. Load it after sign13.js, as dialogue-friday.js is.",
         " * Line format: see systems/README.md. `dorm-saturday`, the plan's own morning exchange, is in dialogue-friday.js and belongs between",
         " * `sat-wake` and `sat-essay`. D.repeat, D.road and D.overheard are read by the scenes, not by Sign13. */",
         "(function (root) {", "  'use strict';", "  const D = root.Sign13Data = root.Sign13Data || {};",
         "  for (const k of ['dialogue', 'texts', 'repeat', 'road', 'speakers']) D[k] = D[k] || {};", ""]
    last = None
    for s in scenes:
        if s['step'] != last: last = s['step']; o.append('  // ------------------------------------------------------------ ' + str(last))
        o.append('  // ' + s['when']); o.append('  D.dialogue[%s] = %s;' % (q(s['id']), rows(s['lines'], '  ')))
        if s.get('repeat'): o.append('  D.repeat[%s] = %s;' % (q(s['id']), rows(s['repeat'], '  ')))
    o.append('\n  // ------------------------------------------------------------ the phone')
    for t in threads: o.append('  // %s \u00b7 %s' % (t['at'], t['trigger'])); o.append('  D.texts[%s] = %s;' % (q(t['id']), rows(t['messages'], '  ')))
    o.append('\n  // ------------------------------------------------------------ on the road')
    for k, r in road.items(): o.append('  D.road[%s] = %s;' % (q(k), q(r)))
    o.append("\n  // ------------------------------------------------------------ overheard at Bianca's")
    o.append('  D.overheard = (D.overheard || []).concat(%s);' % rows(heard, '  '))
    o.append('\n  // ------------------------------------------------------------ names, contacts, places')
    o.append('  const color = %s;' % q(COLORS)); o.append('  for (const k in color) D.speakers[k] = D.speakers[k] || { color: color[k] };')
    o.append('  const add = (list, o) => { if (list && !list.some(x => x.id === o.id)) list.push(o); };')
    for i, n, full, note in CONTACTS: o.append('  add(D.contacts, %s);' % q({'id': i, 'name': n, 'full': full, 'note': note}))
    for i, n, road_ in PLACES:
        o.append('  add(D.locations, %s);' % q({'id': i, 'name': n, 'kind': 'place'}))
        o.append("  if (D.roads && !D.roads.some(r => r[1] === %s)) D.roads.push(%s);" % (q(i), q([road_, i])))
    o.append("})(typeof window !== 'undefined' ? window : globalThis);\n")
    open(os.path.join(HERE, 'dialogue-saturday.js'), 'w', encoding='utf-8').write('\n'.join(o))


def check(read):
    """check.py looks at its own folder, so give it one: these files, and everybody's roster in one."""
    with tempfile.TemporaryDirectory() as t:
        shutil.copy(os.path.join(HERE, '..', 'check.py'), t)
        roster = json.load(open(os.path.join(HERE, '..', 'roster.json'), encoding='utf-8')); known = {c['id'] for c in roster['characters']}
        for c in roster['characters']: c['in_hall_tonight'] = False          # nobody is in the hall on Friday's terms
        for f in ('../friday-part-two/people.json', 'people.json'):
            p = os.path.join(HERE, f)
            if os.path.exists(p): roster['characters'] += [c for c in json.load(open(p, encoding='utf-8'))['characters'] if c['id'] not in known]
        json.dump(roster, open(os.path.join(t, 'roster.json'), 'w'))
        for f in ('scenes', 'texts', 'road', 'overheard'): shutil.copy(os.path.join(HERE, f + '.json'), t)
        return subprocess.call([sys.executable, 'check.py'] + (['--read'] if read else []), cwd=t)


if __name__ == '__main__':
    D = data(parse()); write(*D)
    print('%d talks, %d threads, %d roads, %d overheard' % tuple(len(x) for x in D))
    if '--check' in sys.argv or '--read' in sys.argv: sys.exit(check('--read' in sys.argv))
