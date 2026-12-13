# Gera as imagens de compartilhar (1200x630) em src/og/, uma por guia + capa, quiz e padrão.
# São tipográficas (sebo de noite, 13/12): parede verde com grão, título em Bricolage, ícone do guia e lombadas na tábua. Sem imagem de IA.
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
@font-face{{font-family:F;src:url('{FONTS}/bricolage-grotesque-800.woff2');font-weight:700 900}}
@font-face{{font-family:S;src:url('{FONTS}/atkinson-400.woff2');font-weight:400}}
*{{box-sizing:border-box;margin:0}}
body{{width:1200px;height:630px;background:#1E3A33;color:#F4ECDC;position:relative;overflow:hidden;--vermelho:#F2C230}}
body::before{{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")}}
.m{{position:absolute;left:80px;top:60px;display:flex;align-items:center;gap:14px;font:800 36px/1 F;letter-spacing:-.035em}}
.ms{{width:48px;height:48px}}
.ic{{position:absolute;right:80px;top:48px;width:96px;height:96px;color:#F4ECDC}}
h1{{position:absolute;left:80px;right:80px;top:150px;font:800 78px/1 F;letter-spacing:-.035em;max-height:320px}}
h1.l{{font-size:64px}}
p{{position:absolute;left:80px;right:420px;bottom:120px;font:400 29px/1.3 S;color:#C9D6CC}}
.tabua{{position:absolute;left:0;right:0;bottom:30px;height:16px;background:#B07A46}}
.frente{{position:absolute;left:0;right:0;bottom:0;height:30px;background:#7A4A24}}
.lomb{{position:absolute;right:80px;bottom:46px;display:flex;align-items:flex-end;gap:4px}}
.lomb i{{display:block;border-radius:2px 2px 0 0;box-shadow:inset -4px 0 0 rgba(0,0,0,.18)}}
.lomb i.inc{{transform:rotate(-9deg);transform-origin:100% 100%;margin-left:22px}}
"""
LOMB = ''.join(f'<i class="{k}" style="width:{w}px;height:{h}px;background:{c}"></i>' for w, h, c, k in
               [(34, 150, '#F4ECDC', ''), (28, 120, '#C4512B', ''), (40, 170, '#2C4B7C', ''), (30, 132, '#F2C230', 'inc'), (34, 158, '#1D1B18', ''), (28, 116, '#8C9A4B', '')])

os.makedirs(OUT, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    for slug, titulo, sub, ic in PAGINAS:
        esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;')
        html = (f'<html><head><style>{CSS}</style></head><body><div class="m"><svg class="ms" viewBox="0 0 40 40"><path d="M6 6h18l10 10v18H6z" fill="#F2C230"/><circle cx="25" cy="13" r="2.6" fill="#1E3A33"/><path d="M12 14v16M17 18v12" stroke="#1E3A33" stroke-width="3" stroke-linecap="round"/></svg>hqs baratas</div>'
                + (icone(ic) if ic else '')
                + f'<h1 class="{"l" if len(titulo) > 34 else ""}">{esc(titulo)}</h1><p>{esc(sub)}</p><div class="lomb">{LOMB}</div><div class="tabua"></div><div class="frente"></div></body></html>')
        tmp = os.path.join(OUT, '_tmp.html'); open(tmp, 'w', encoding='utf8').write(html)
        pg.goto('file://' + tmp); pg.wait_for_timeout(250)
        pg.screenshot(path=os.path.join(OUT, slug + '.png'))
        os.remove(tmp)
        print('ok', slug)
    b.close()
