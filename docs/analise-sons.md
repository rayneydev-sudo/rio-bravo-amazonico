# Análise de todos os sons — o que é da Amazônia e o que não é

Revisão de 2 de janeiro de 2027. O jogo tem **70 sons** no banco (`src/sons.js`), mais as
três paisagens (manhã, tarde, noite) geradas à parte. Todos são sintetizados aqui — nenhuma
gravação de terceiros.

## Resumo em uma linha

**41 sons são do mundo amazônico** (bichos, água, madeira, gente, tempo), **3 são de
embarcação de verdade** (motor, buzina, voadeira — refeitos nesta rodada) e **26 são dos
modos de fantasia** (zumbi, halloween, natal, macacos), que só tocam quando você escolhe
esses temas.

---

## 1. Naturais da Amazônia — 41

| Grupo | Sons |
|---|---|
| Mata respirando | `floresta`, paisagens `manha`/`tarde`/`noite` |
| Água | `rio`, `chuva`, `igarape`, `cachoeira`, `mergulho`, `boto_sopro`, `remo` |
| Pássaros | `araponga`, `cricrio`, `uirapuru`, `bemtevi`, `passaros`, `arara`, `garcas`, `tuiuiu`, `coruja` |
| Bichos d'água e de terra | `botoVermelho`, `botoS`, `tucuxi`, `jacare`, `capivara`, `ariranhaS`, `macaco`, `guariba` |
| Insetos | `cigarras`, `grilos`, `inseto_noite` |
| Tempo | `trovao`, `vento` |
| Madeira e casco | `madeira_estala`, `rangido`, `raspa` |
| Gente e porto | `porto` (vozes, palmas, assobios), `torcida` |
| Fogo | `fogo` |
| Toques do jogo (naturais) | `clique` (batida na madeira do casco), `batida` (casco + água), `estrela` (recolher prêmio), `derrota` |

### Dois que eram artificiais e viraram naturais nesta rodada

**`estrela`** era uma campainha de três notas (1046/1318/1568 Hz com sino) — som de videogame.
Agora é o **"ploc" de uma fruta caindo na água** mais três notas curtas de **uirapuru**.

**`derrota`** no tema original era uma melodia triste de serra. Agora é o **motor engasgando
e morrendo**, a água continuando e um **guariba longe** — o barco parou, a mata não.

---

## 2. Embarcações — 3 (refeitos do zero)

### `motor` — motor de centro, rabeta e diesel de gaiola

Antes era uma batida sintética de 10,5 Hz com um serra grave por baixo, que é exatamente o que
soa artificial. Agora o som é construído **ciclo por ciclo**, como um diesel de verdade:

- **explosão de cada cilindro**, com o tom caindo rápido no ataque (o "soco");
- **escape** — sopro filtrado logo atrás de cada explosão;
- **injetor/biela** — estalo metálico curtíssimo, a cada dois ciclos;
- **casco de madeira** respondendo a cada quatro ciclos;
- **giro que passeia** (±1,2% em ciclo longo) e **jitter de tempo e de força** em cada ciclo —
  é isso que separa motor de zumbido;
- **hélice batendo a água** e **água passando no casco** por baixo de tudo.

Três variantes: `barco` (44 Hz de explosão, corpo de madeira), `lancha` (72 Hz, rabeta de dois
tempos, mais seca e estridente) e `navio` (33 Hz, diesel lento da gaiola, mais grave e mais
largo). O motor de 3 s emenda em laço sem estalo.

### `apito` — a buzina

Pesquisa: as buzinas de ar de dois trompetes usadas em embarcação têm **fundamental em
315 Hz e 375 Hz** (Marinco FullBlast 12 V: 375 ± 15 Hz e 315 ± 15 Hz, 121 dB a 1 m) — e é o
**batimento lento entre as duas notas** que dá aquele som de porto. As de trompete único da
Buell ficam em 246, 311, 392 e 493 Hz ([Marinco](https://www.boemarine.com/mar-10106-marinco-12v-chrome-plated-dual-trumpet-air-horn.html),
[Buell](https://shop.sailboatowners.com/prod.php?1132), [limites de frequência por classe de
embarcação](https://www.cloudspress.com/marine-boat-horns-explained-how-to-choose-type-sound-level-and-power/)).

Como ficou:

- **barco regional**: dois trompetes de ar em **315 Hz + 375 Hz**, com harmônicos, sopro de ar
  passando pelos bocais, uma queda mínima de pressão no fim da nota e eco sobre a água;
- **navio/gaiola**: **246 Hz + 311 Hz**, mais grave, mais longo, com cauda maior;
- **lancha**: buzina elétrica aguda em **440 Hz + 490 Hz**, em dois toques curtos — o "bii-bii"
  de rabeta.

O gatilho continua exatamente igual (chegada, saída, embarcação que passa e apita); só o som
mudou.

### `voadeira` — a lancha que passa do outro lado

Era um putter de 9 Hz. Agora é o **mesmo diesel de ciclos** do barco, mas longe: passa com uma
curva de aproximação e afastamento, com **Doppler** leve (a nota cai ao se afastar) e sem os
agudos, que a água e o ar comem antes.

---

## 3. Modos de fantasia — 26 (ficaram, porque só tocam nesses temas)

`p_zumbi`, `b_zumbi`, `terror`, `zumbido`, `corvo` · `p_halloween`, `b_halloween`,
`fundo_halloween`, `lobo`, `bruxa`, `fantasma` · `p_macacos`, `b_macacos`, `fundo_macacos`,
`cavalos`, `guerra`, `sinalizador`, `cerco`, `captura` · `guizos`, `p_natal`, `b_natal`,
`hoho`, `natal_chegada`, `noitefeliz`, `natal_fundo`.

Nenhum deles toca no tema **Original** (a Amazônia de verdade). Se você quiser que esses modos
também fiquem só com som natural, eu troco os pacotes por bichos e água — mas aí o modo zumbi
perde o clima de propósito, então preferi não decidir por você.

---

## 4. Apagados

**Nesta rodada:** os 11 instrumentos do carimbó que sobravam sem uso — `curimbo_mar`,
`curimbo_rep`, `curimbo_vir`, `maraca`, `milheiro`, `reco_reco`, `reco_curto`, `banjo_do`,
`banjo_sol`, `flauta_do`, `flauta_sol` — mais as funções de síntese deles (curimbó, maracá,
milheiro, reco-reco, banjo, flauta) e o **gerador `carimbo()` inteiro**, que estava morto
desde a rodada passada (~120 linhas). O banco caiu de 81 para **70** sons.

**Rodada anterior:** `surdo`, `marcacao`, `caixa`, `xeque-xeque` e o export `CARIMBO`.

---

## 5. Verificação

`teste-sons` gera **os 73** (70 + 3 paisagens) e mede nível, silêncio, NaN e tempo:

- nenhum som com NaN, nenhum estourado, nenhum mudo;
- mais pesados: `noitefeliz` 348 ms, `paisagem:manha` 334 ms, `motor` 267 ms — todos os
  pesados continuam **fora** do caminho crítico do carregamento (o motor é pré-carregado na
  barra de "Afinando os sons", a paisagem no "Chamando os bichos da mata").

Frequência dominante medida por cruzamento de zero, para conferir a afinação das buzinas:

| Som | Duração | pico | dominante medida |
|---|---|---|---|
| `apito` barco | 1,95 s | 0,86 | ~330 Hz (2º harmônico da dupla 315/375) |
| `apito` navio | 2,80 s | 0,86 | ~280 Hz (246/311) |
| `apito` lancha | 1,30 s | 0,80 | ~465 Hz (440/490) |
| `motor` barco | 2,9 s | 0,90 | ~70 Hz |
| `motor` lancha | 2,7 s | 0,90 | ~140 Hz |
| `motor` navio | 3,3 s | 0,90 | ~54 Hz |
