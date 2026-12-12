# Gera as imagens de compartilhar (1200x630) em src/og/, uma por guia + capa, quiz e padrão.
# São tipográficas: papel, título em Fraunces, ícone do guia e a prateleira preta. Sem imagem de IA.
# Instalar uma vez: pip install playwright && python -m playwright install chromium
# Uso (na raiz do repositório): python tools/og.py   e depois  node tools/build.js
import json, os, re, subprocess
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'og')
FONTS = 'file://' + os.path.join(ROOT, 'src', 'fonts')

def frontmatter(p):
    t = open(p, encoding='utf8').read()
    m = re.match(r'^---\n([\s\S]*?)\n---\n', t)
    meta = {}
    for l in (m.group(1).split('\n') if m else []):
        if ':' in l:
            k, v = l.split(':', 1); meta[k.strip()] = v.strip()
    return meta

def icone(nome):
    js = f"process.stdout.write(require('./tools/icones.js').icone({json.dumps(nome)},'ic'))"
    return subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout

PAGINAS = [('padrao', 'Quadrinho, mangá e livro sem gastar muito.', 'Guias pra escolher o que ler e qual edição sai mais em conta.', None),
           ('capa', 'Quadrinho, mangá e livro sem gastar muito.', 'Guias pra escolher o que ler e qual edição sai mais em conta.', None),
           ('quiz', 'Qual HQ ler primeiro?', 'Seis perguntas e três leituras que cabem no bolso.', 'manga'),
           ('biblioteca', 'Biblioteca', 'Quadrinho, mangá e livro com edição e ordem de leitura.', 'graphic')]
for f in sorted(os.listdir(os.path.join(ROOT, 'content'))):
    if f.endswith('.md'):
        m = frontmatter(os.path.join(ROOT, 'content', f))
        PAGINAS.append((f[:-3], m['titulo'], m.get('resumo', ''), f[:-3]))

CSS = f"""
@font-face{{font-family:F;src:url('{FONTS}/fraunces-latin-opsz-normal.woff2');font-weight:100 900}}
@font-face{{font-family:S;src:url('{FONTS}/source-serif-4-latin-opsz-normal.woff2');font-weight:200 900}}
*{{box-sizing:border-box;margin:0}}
body{{width:1200px;height:630px;background:#F5EFE3;color:#1C1A17;position:relative;overflow:hidden;--vermelho:#B3261E}}
.m{{position:absolute;left:80px;top:64px;font:800 34px/1 F;letter-spacing:-.01em}}.m span{{color:#B3261E}}
.ic{{position:absolute;right:80px;top:52px;width:96px;height:96px}}
h1{{position:absolute;left:80px;right:80px;top:150px;font:750 76px/1.02 F;font-variation-settings:"opsz" 144;letter-spacing:-.025em;max-height:320px}}
h1.l{{font-size:62px}}
p{{position:absolute;left:80px;right:300px;bottom:112px;font:400 30px/1.3 S;color:#5E574D}}
.prat{{position:absolute;left:0;right:0;bottom:0;height:56px;background:#1C1A17}}
.lomb{{position:absolute;right:80px;bottom:56px;display:flex;align-items:flex-end;gap:3px}}
.lomb i{{display:block;width:26px;border:1px solid #1C1A17;border-bottom:0}}
"""
LOMB = ''.join(f'<i style="height:{h}px;background:{c}"></i>' for h, c in
               [(120, '#EDE4D3'), (96, '#1C1A17'), (138, '#B3261E'), (104, '#E3D7C1'), (128, '#1C1A17'), (90, '#EDE4D3')])

os.makedirs(OUT, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for slug, titulo, sub, ic in PAGINAS:
        esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;')
        html = (f'<html><head><style>{CSS}</style></head><body><div class="m">HQs <span>Baratas</span></div>'
                + (icone(ic) if ic else '')
                + f'<h1 class="{"l" if len(titulo) > 34 else ""}">{esc(titulo)}</h1><p>{esc(sub)}</p><div class="lomb">{LOMB}</div><div class="prat"></div></body></html>')
        tmp = os.path.join(OUT, '_tmp.html'); open(tmp, 'w', encoding='utf8').write(html)
        pg.goto('file://' + tmp); pg.wait_for_timeout(250)
        pg.screenshot(path=os.path.join(OUT, slug + '.png'))
        os.remove(tmp)
        print('ok', slug)
    b.close()
