#!/usr/bin/env python3
"""Checks the dialogue data in this folder. Standard library only.

    python3 check.py            parse every .json, check every speaker against roster.json, print line counts
    python3 check.py --read     also print everything as a script, for reading aloud

Exit status is 1 if anything is wrong.
"""
import json, os, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
WHEN = {'always', 'vera_texted', 'near_eleven', 'after_eleven', 'ran_past', 'from_common_room'}
WHERE = {'corridor', 'common room fire', 'sofa', 'window seat', 'landing'}
BANNED_HAIR = ('dreadlock', 'ponytail', 'pony tail', ' bun', 'mohawk')
errors = []

def err(msg):
    errors.append(msg)

def load(name):
    with open(os.path.join(HERE, name), encoding='utf-8') as f:
        return json.load(f)

docs = {}
for path in sorted(glob.glob(os.path.join(HERE, '*.json'))):
    name = os.path.basename(path)
    try:
        docs[name] = load(name)
    except Exception as e:                      # noqa: BLE001
        err('%s does not parse: %s' % (name, e))
if 'roster.json' not in docs:
    print('\n'.join(errors) or 'roster.json is missing'); sys.exit(1)

roster = docs['roster.json']['characters']
ids = {c['id'] for c in roster}
whos = {c['who'] for c in roster}
by_id = {c['id']: c for c in roster}
by_who = {c['who']: c['id'] for c in roster}
if len(ids) != len(roster): err('roster: duplicate id')
if len(whos) != len(roster): err('roster: duplicate who')
for c in roster:
    for k in c['friends'] + c['enemies']:
        if k not in ids: err('roster: %s refers to unknown id %s' % (c['id'], k))
    if c['group'] != 'faculty' and not (isinstance(c['age'], int) and c['age'] >= 18):
        err('roster: %s is not 18 or older' % c['id'])
    if any(b in c['look'].lower() for b in BANNED_HAIR): err('roster: %s has a haircut the brief rules out' % c['id'])

def check_when(expr, where):
    for part in expr.split('&'):
        p = part.strip().lstrip('!')
        if p in WHEN: continue
        if p.startswith('heard:') or p.startswith('talked:'): continue
        err('%s: unknown condition "%s"' % (where, p))

def spoken(lines, where, counter):
    """Check a list of lines; return how many are spoken."""
    n = 0
    for i, ln in enumerate(lines):
        if 'cue' in ln:
            if 'who' in ln or 'text' in ln: err('%s line %d: a cue has no who or text' % (where, i + 1))
            continue
        if ln.get('who') not in whos: err('%s line %d: who "%s" is not in roster.json' % (where, i + 1, ln.get('who')))
        if not ln.get('text', '').strip(): err('%s line %d: empty text' % (where, i + 1))
        if 'when' in ln: check_when(ln['when'], where)
        if 'to' in ln and ln['to'] not in ids: err('%s line %d: to "%s" is not in roster.json' % (where, i + 1, ln['to']))
        counter[ln.get('who')] = counter.get(ln.get('who'), 0) + 1
        n += 1
    return n

def walk(node, where, counter, out):
    """Find every list of lines inside a document of any shape."""
    total = 0
    if isinstance(node, list):
        if node and all(isinstance(x, dict) and ('text' in x or 'cue' in x) and 'from' not in x for x in node):
            out.append((where, node))
            return spoken(node, where, counter)
        for i, x in enumerate(node):
            total += walk(x, '%s[%s]' % (where, x.get('id', i) if isinstance(x, dict) else i), counter, out)
    elif isinstance(node, dict):
        for k, v in node.items():
            if k == 'meta': continue
            total += walk(v, where + '.' + k, counter, out)
    return total

READ = '--read' in sys.argv
grand, per_who = 0, {}
for name, doc in docs.items():
    if name == 'roster.json': continue
    blocks = []
    n = walk(doc, name[:-5], per_who, blocks)
    extra = ''
    if name == 'hall-friday-night.json':
        seen = set()
        for t in doc['talk']:
            if t['id'] not in ids: err('hall: talk id %s is not in roster.json' % t['id'])
            if t['id'] in seen: err('hall: %s has two talk entries' % t['id'])
            seen.add(t['id'])
            if t['where'] not in WHERE: err('hall: %s is standing somewhere unknown: %s' % (t['id'], t['where']))
            if not by_id.get(t['id'], {}).get('in_hall_tonight'): err('hall: %s talks but roster says he is not in the hall' % t['id'])
            for s in t['state']:
                check_when(s['when'], 'hall ' + t['id'])
                cut_in = {by_who[ln['who']] for ln in s['lines'] if ln.get('who') in by_who} - {'eli', t['id']}
                if cut_in != set(s.get('needs', [])): err('hall %s: `needs` should list exactly who else speaks: %s' % (t['id'], sorted(cut_in)))
            if not t['repeat']: err('hall: %s has nothing to repeat' % t['id'])
        for o in doc['overheard']:
            for k in o['who']:
                if k not in ids: err('hall: overheard %s has unknown id %s' % (o['id'], k))
        groups = {}
        for t in doc['talk']: groups[by_id[t['id']]['group']] = groups.get(by_id[t['id']]['group'], 0) + 1
        extra = '  (%d people: %s; %d overheard)' % (len(doc['talk']), ', '.join('%d %s' % (v, k) for k, v in sorted(groups.items())), len(doc['overheard']))
    if 'threads' in doc:
        m = 0
        for th in doc['threads']:
            for msg in th['messages']:
                if msg['from'] not in ids: err('%s thread %s: from "%s" is not in roster.json' % (name, th['id'], msg['from']))
                if not isinstance(msg.get('delay'), int): err('%s thread %s: delay must be a whole number of ms' % (name, th['id']))
                m += 1
        n += m
        extra = '  (%d threads)' % len(doc['threads'])
    print('%-30s %4d lines%s' % (name, n, extra))
    grand += n
    if READ:
        for where, lines in blocks:
            print('\n  # ' + where)
            for ln in lines:
                if 'cue' in ln: print('      (%s)' % (ln.get('note') or ln['cue']))
                else: print('    %s%s: %s' % ('[%s] ' % ln['when'] if 'when' in ln else '', ln['who'], ln['text']))
        for th in doc.get('threads', []):
            print('\n  # %s  %s  %s' % (th['id'], th.get('at') or '', th['trigger']))
            for msg in th['messages']: print('    %-8s %s' % (msg['from'], msg['text']))
        print()

print('%-30s %4d lines' % ('total', grand))
groups = {}
for c in roster: groups[c['group']] = groups.get(c['group'], 0) + 1
print('roster: %d characters (%s)' % (len(roster), ', '.join('%d %s' % (v, k) for k, v in sorted(groups.items()))))
silent = [c['id'] for c in roster if c.get('in_hall_tonight') and c['who'] not in per_who]
if silent: err('in the hall with no lines: ' + ', '.join(silent))
if READ:
    print('lines by speaker: ' + ', '.join('%s %d' % (k, v) for k, v in sorted(per_who.items(), key=lambda kv: -kv[1])))
if errors:
    print('\nPROBLEMS'); print('\n'.join('  ' + e for e in errors)); sys.exit(1)
print('ok')
