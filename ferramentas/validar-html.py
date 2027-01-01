#!/usr/bin/env python3
"""Valida o HTML único do jogo sem precisar de navegador.

Confere: título, placeholders de build pendentes, tags balanceadas, sintaxe de
todo o JavaScript embutido (via node --check) e o equilíbrio do CSS.

Uso:  python3 ferramentas/validar-html.py [arquivo]
"""
import os, re, subprocess, sys, tempfile
from html.parser import HTMLParser

ARQ = sys.argv[1] if len(sys.argv) > 1 else 'rio-bravo-amazonico-v1.0.html'
html = open(ARQ, encoding='utf-8').read()
erros, avisos = [], []
print(f'Arquivo: {ARQ} ({len(html.encode()):,} bytes)')

t = re.search(r'<title>(.*?)</title>', html, re.S)
print('Título:', t.group(1) if t else 'AUSENTE')
if not t or t.group(1).strip() != 'Rio Bravo Amazônico v1.0':
    erros.append('título inesperado')

ph = set(re.findall(r'__(FOTO|FONTES|BRUXA|BTN_PREMIUM)[A-Za-z_]*__', html))
if ph:
    erros.append(f'placeholders de build pendentes: {sorted(ph)}')

class P(HTMLParser):
    VAZIAS = {'meta','link','br','img','hr','input','source','area','base','col','embed','param','track','wbr'}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.pilha, self.problemas = [], []
    def handle_starttag(self, tag, attrs):
        if tag not in self.VAZIAS: self.pilha.append(tag)
    def handle_endtag(self, tag):
        if tag in self.VAZIAS: return
        if not self.pilha: self.problemas.append(f'</{tag}> sem abertura'); return
        if self.pilha[-1] == tag: self.pilha.pop()
        elif tag in self.pilha:
            while self.pilha and self.pilha[-1] != tag:
                self.problemas.append(f'<{self.pilha.pop()}> não fechada')
            if self.pilha: self.pilha.pop()
        else: self.problemas.append(f'</{tag}> sem abertura')
p = P(); p.feed(html)
if p.pilha: p.problemas.append('abertas no fim: ' + ','.join(p.pilha))
if p.problemas: erros.append('estrutura: ' + '; '.join(p.problemas[:8]))
print('Tags desbalanceadas:', len(p.problemas))

scripts = re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', html, re.S)
print(f'Blocos <script>: {len(scripts)} ({sum(len(s) for s in scripts):,} bytes)')
with tempfile.TemporaryDirectory() as d:
    for i, s in enumerate(scripts):
        if not s.strip(): continue
        f = os.path.join(d, f'b{i}.js')
        open(f, 'w', encoding='utf-8').write(s)
        r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
        if r.returncode:
            erros.append(f'sintaxe JS bloco {i}: {r.stderr.strip().splitlines()[:2]}')

for nome, pad in [('fontes woff2', r'data:font/woff2;base64,'), ('fotos base64', r'data:image/jpeg;base64,'), ('three.js', r'revision')]:
    n = len(re.findall(pad, html))
    print(f'  {nome}: {n}')
    if n == 0: erros.append('faltando ' + nome)

for id_ in ['id="carregando"', 'id="jogar"', 'id="hud"', 'id="grade"', 'id="menu"']:
    if id_ not in html: erros.append('ausente ' + id_)

for i, css in enumerate(re.findall(r'<style[^>]*>(.*?)</style>', html, re.S)):
    if css.count('{') != css.count('}'):
        erros.append(f'CSS bloco {i} desbalanceado')
print('  CSS balanceado:', 'não' if any('CSS' in e for e in erros) else 'ok')

print()
if avisos: [print('  •', a) for a in avisos]
if erros:
    print('ERROS:')
    [print('  ✗', e) for e in erros]
    sys.exit(1)
print('✓ VALIDAÇÃO OK — HTML bem formado, JS e CSS sem erro de sintaxe, tudo embutido (abre offline).')
