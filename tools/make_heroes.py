#!/usr/bin/env python3
"""영웅 샘플 갤러리 생성: samples/heroes.html (sprites.js + HEROES 인라인)"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
g = (root/'src/game.js').read_text(encoding='utf-8')
heroes = re.search(r'const HEROES=\{.*?\}\};\n', g, re.S).group(0)
types = re.search(r'const TYPES=\{.*?\}\};', g, re.S).group(0)
spr = (root/'src/sprites.js').read_text(encoding='utf-8')
tpl = (root/'tools/heroes_tpl.html').read_text(encoding='utf-8')
pix = (root/'src/pix.js').read_text(encoding='utf-8')
cs = (root/'src/cutscene.js').read_text(encoding='utf-8')
out = tpl.replace('/*SPR*/', spr).replace('/*PIX*/', pix).replace('/*DATA*/', heroes + '\n' + types).replace('/*CS*/', cs)
(root/'samples/heroes.html').write_text(out, encoding='utf-8'); (root/'dist').mkdir(exist_ok=True)
(root/'dist/heroes.html').write_text(out, encoding='utf-8'); print(len(out))
