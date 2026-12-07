#!/usr/bin/env python3
"""assets/ost/*.m4a → src/ost.js (base64). 오프라인 단일 HTML에 BGM을 내장하기 위함."""
import base64, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = {p.stem: base64.b64encode(p.read_bytes()).decode() for p in sorted((root / 'assets' / 'ost').glob('*.m4a'))}
(root / 'src' / 'ost.js').write_text('window.OST={' + ','.join(f'{k}:"{v}"' for k, v in d.items()) + '};\n', encoding='utf-8')
print({k: len(v) // 1024 for k, v in d.items()})
