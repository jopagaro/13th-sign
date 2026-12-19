"""Step 3: writes ../CREDITS.md from props.json, the pack index and the Poly Haven asset list (authors).

  python3 p3_credits.py props.json <pack dir> <poly haven assets json (https://api.polyhaven.com/assets?t=models)> <out file>
"""
import json, sys
cfg, pack, assets, out = sys.argv[1:5]
props = json.load(open(cfg))['props']; ix = json.load(open(pack + '/props13.json'))['props']; A = json.load(open(assets))
L = ['# Credits for the prop pack', '',
     'Every model and texture in `pack/` is derived from a Poly Haven asset (https://polyhaven.com), all released under CC0 1.0 (public domain, no attribution required). They are credited here anyway: the shapes and the surfaces are their authors\' work; this pack only reduces, re-bakes and repacks them.', '',
     '| Prop in the pack | Poly Haven asset | Author(s) | Page |', '|---|---|---|---|']
for p in props:
    if p['name'] not in ix:
        continue
    a = A[p['src']]
    L.append('| `%s` | %s (`%s`) | %s | https://polyhaven.com/a/%s |' % (p['name'], a['name'], p['src'], ', '.join(a['authors']), p['src']))
L += ['', 'Licence text: https://creativecommons.org/publicdomain/zero/1.0/', '']
open(out, 'w').write('\n'.join(L)); print('credits for', len(L) - 9, 'props')
