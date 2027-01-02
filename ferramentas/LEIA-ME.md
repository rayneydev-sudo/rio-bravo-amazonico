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

## 3a. Layout (a interface cabe na tela?)

```sh
node ferramentas/teste-layout.js
```

O jsdom não desenha, mas calcula a cascata do CSS: este teste confere que menu,
HUD e controles estão em `position:fixed` e que o `<canvas>` 3D ficou no fundo
(`fixed`, `z-index:0`). Foi ele que revelou o bug do "só aparece o barco".

## 3b. Varredura completa (acha bug de verdade)

```sh
node ferramentas/auditar.js      # percorre TODAS as telas e botões e reporta erro
node ferramentas/teste-falhas.js # sem áudio / sem WebGL / fontes travadas
node ferramentas/teste-saves.js  # saves de jogadores antigos e corrompidos
```

O `auditar.js` abre o jogo, percorre os 6 passos do menu, troca os 5 temas,
mexe em qualidade/sensibilidade/controles, joga, pausa, vence, perde, avança de
fase e volta ao menu — reportando qualquer exceção capturada. Foi assim que o
`ReferenceError: olha is not defined` (que travava o jogo ao zarpar) apareceu.

O `teste-falhas.js` simula aparelhos problemáticos e confirma que **o menu sempre
aparece**, mesmo sem áudio, sem 3D ou com fontes que nunca carregam.

> `ferramentas/fake-gl.js` guarda o WebGL/2D falso usado pelos três testes — se
> um teste falhar "dentro do three.js", o problema costuma estar ali, não no jogo.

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
| `teste.cena()` | desenhos, triângulos, objetos, programas, lotes e instâncias da mata |
| `teste.longe()` | malhas desenháveis por faixa de distância (acha o que está fora da névoa) |
| `teste.pecas()` | confere a fusão das peças do casco (malhas × vértices) |
| `teste.mata()` | árvores na frente da câmera, triângulos cheios × cartões e desenhos da mata |
| `teste.tris()` | triângulos por grupo da cena (acha quem está pesando) |
| `teste.turbo` / botão **Modo turbo** nos ajustes | liga impostores, névoa curta, sombra leve e reflexo espaçado |
| `teste.erros()` | os últimos erros que o jogo registrou (vazio = tudo bem) |

## 6. Perfil de CPU (`perfil.js`)

```sh
MONTAR_DEBUG=1 python3 src/montar.py && cp rio-bravo-amazonico-v1.0.html /tmp/debug.html
python3 src/montar.py                                     # devolve o build normal
node --cpu-prof --cpu-prof-dir=/tmp/prof ferramentas/perfil.js /tmp/debug.html
```

Roda 7 s de partida em jsdom e deixa um `.cpuprofile` em `/tmp/prof` para abrir no
Chrome (DevTools → Performance → Load profile). Serve para comparar antes/depois de
uma otimização — foi assim que a mata (24 ms → 2 ms) e o reflexo da água foram medidos.

> Lembre: o WebGL falso não desenha, então o perfil mede **CPU e alocação**, não GPU.
> Fluidez de verdade só no aparelho.
