# 🛠️ Ferramentas de teste

Três verificações que rodam **sem navegador** — servem para entregar qualquer
mudança na v1.0 com segurança.

## 1. Montar o jogo

```sh
npm install --prefix .cache/b three@0.188 esbuild@0.28
python3 src/montar.py          # gera rio-bravo-amazonico-v1.0.html
```

O build é **reprodutível**: rodar duas vezes gera arquivos byte-idênticos.

## 2. Validar o HTML único

```sh
python3 ferramentas/validar-html.py [arquivo]
```

Confere título, placeholders de build pendentes (`__FOTO_*`, `__FONTES__`…),
tags balanceadas, sintaxe de todo o JS embutido (`node --check`) e o equilíbrio
do CSS. Sai com código 1 se algo estiver errado.

## 3. Testar o banco de sons

```sh
node ferramentas/teste-sons.mjs
```

Gera **todos** os sons (incluindo o carimbó e as paisagens) e confere: é
`Float32Array`, não tem NaN/Inf, não está mudo, não estoura e não demora demais
— o que pesa na tela de carregamento.

## 4. Rodar o jogo de verdade (headless)

```sh
npm install --prefix .cache/harness jsdom
node ferramentas/teste-headless.js            # menu + partida + troca de qualidade
node ferramentas/teste-headless.js --longo    # + vitória, derrota e troca de tema
```

Usa jsdom com um **WebGL falso** e um **AudioContext falso**, mas three.js é o
de verdade: o jogo inicializa, carrega, entra em partida e roda alguns segundos.
É assim que se pega erro de execução (o que a validação estática não vê).

> O WebGL falso não desenha nada: ele serve para executar o código, **não**
> para julgar o visual. Aparência e fluidez só se conferem no aparelho.

## 5. Diagnóstico dentro do jogo

Com o console aberto (ou pelo WebView), o jogo expõe:

| Comando | O que mostra |
|---|---|
| `teste.grafico()` | perfil, resolução, água, sombra, matas, ambiente |
| `teste.desempenho()` | média e cauda (p95) dos quadros, degrau, partículas, bruma |
| `teste.audio()` | carimbó, festa, paisagem em curso, próximo evento do rio |
| `teste.motor()` | velocidade, distância, acelerador |
| `teste.fauna()` | animais vivos na cena |
| `teste.medir()` | chamadas de desenho e triângulos do último quadro |
