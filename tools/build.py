#!/usr/bin/env python3
"""index.html 의 <script src="..."> 를 인라인해 단일 파일 dist/game.html 생성 (오프라인 배포/아티팩트용)."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / 'index.html').read_text(encoding='utf-8')
def inl(m):
    return '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '\n</script>'
s = re.sub(r'<script src="([^"]+)"></script>', inl, s)
out = root / 'dist' / 'game.html'; out.parent.mkdir(exist_ok=True)
out.write_text(s, encoding='utf-8'); print(out, len(s))
# GitHub Pages(main 브랜치 /docs)용 사본
docs = root / 'docs'; docs.mkdir(exist_ok=True)
(docs / 'index.html').write_text(s, encoding='utf-8'); (docs / '.nojekyll').write_text('')
print(docs / 'index.html')
