"""Rebuild the showcase summaries from the three independently verified registers."""
import json
from pathlib import Path
from hashlib import sha256
root = Path(__file__).resolve().parents[1]
summary = []
for name, picks in [('clip', [0,4,5]), ('rag', [1,3,5]), ('tarelka', [4,7,8])]:
    board = root / 'boards' / name
    register = json.loads((board / 'register.json').read_text())
    manifest = json.loads((board / 'manifest.json').read_text())
    for file, digest in (manifest.get('artifacts') or manifest['sha256']).items():
        assert sha256((board / file).read_bytes()).hexdigest() == digest, file
    if 'canonical_sha256' in manifest:
        assert sha256((board / 'register.json').read_bytes()).hexdigest() == manifest['canonical_sha256']
    features = register['features']
    live = sum(item['status'] == 'live' for item in features)
    assert live == manifest['counts']['live'] and len(features) == sum(manifest['counts'].values())
    blocks = register['blocks']
    assert all(1 <= b['level'] <= 4 and b['source'].startswith('https://github.com/djd1m/') for b in blocks)
    highlights = [register['events'][index] for index in picks]
    summary.append(dict(live=live, total=len(features), blocks=blocks, highlights=highlights))
(root / 'data.js').write_text('const facts = ' + json.dumps(summary, ensure_ascii=False, indent=2) + ';\n')
