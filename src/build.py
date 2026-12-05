"""Arma index.html: el motor común (src/shell.html) más la portada y las cuatro etapas.

Cada etapa vive en un solo lugar, src/parts/eN.html, .css y .js, con sus pantallas en el orden en que
se presentan. Este script solo las une; no cambia textos ni reordena pantallas.

Uso: python3 src/build.py
"""
import base64
import os
import re

SRC = os.path.dirname(os.path.abspath(__file__))
ETAPAS = ['e1', 'e2', 'e3', 'e4']


def leer(*ruta):
    with open(os.path.join(SRC, *ruta), encoding='utf-8') as f:
        return f.read()


def poner(texto, marca, contenido):
    assert texto.count(marca) == 1, f'{marca} tiene que aparecer una sola vez en shell.html'
    return texto.replace(marca, contenido)


logo = base64.b64encode(open(os.path.join(SRC, '..', 'assets', 'fi-logo.png'), 'rb').read()).decode()
css = leer('parts', 'comun.css') + ''.join(leer('parts', e + '.css') for e in ETAPAS)
html = '\n'.join([leer('parts', 'portada.html')] + [leer('parts', e + '.html') for e in ETAPAS])
js = leer('parts', 'comun.js') + '\n' + '\n'.join(leer('parts', e + '.js') for e in ETAPAS)

s = leer('shell.html')
s = poner(s, '/*@@CSS@@*/\n', css)
s = poner(s, '<!--@@SLIDES@@-->\n', html.replace('@@LOGO@@', logo))
s = poner(s, '/*@@JS@@*/\n', js)

ids = re.findall(r'<section class="slide[^"]*" id="([^"]+)"', s)
repetidos = sorted({i for i in ids if ids.count(i) > 1})
assert not repetidos, f'ids de pantalla repetidos: {repetidos}'
assert '@@' not in s, 'quedó un marcador sin reemplazar'

with open(os.path.join(SRC, '..', 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
    f.write(s)
print(f'index.html · {len(ids)} pantallas')
