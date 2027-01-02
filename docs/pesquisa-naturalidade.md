# Rio Bravo Amazônico — rumo ao "mais fluido e mais bonito"

Notas da rodada de 1º de janeiro de 2027. Reúne **(1)** o que mudou agora, **(2)** o que a
Amazônia real ensina sobre a aparência e o som do jogo, **(3)** os métodos de desenvolvimento
que a indústria usa para chegar nessa sensação com orçamento de celular e **(4)** as decisões
que preciso que você tome para a próxima rodada.

---

## 1. O que mudou nesta rodada

### 1.1 Som: fora a banda antiga, ficou só a mata

| Antes | Agora |
|---|---|
| Toque de percussão durante a viagem (surdo, marcação, caixa, xeque-xeque), ~116 semicolcheias por ciclo | Silêncio de percussão. A viagem é só a paisagem da hora do dia |
| Carimbó sintetizado no menu (`CARIMBO.menu`) e na chegada ao porto (`CARIMBO.festa`) | O menu já é a mesma mata da viagem; a chegada é a gente do porto (vozes) + paisagem |
| 84 sons no banco | 80 sons — saíram as 4 peças da banda e o construtor do carimbó |

Detalhe que vale a pena: **a passagem do menu para o jogo não corta mais o som em nenhum
ponto**. Antes eram duas trilhas diferentes (carimbó → paisagem); agora é um único colchão
sonoro que já está tocando quando o barco sai do trapiche.

Os sons que sobraram são todos da natureza: paisagem (manhã/tarde/noite), bichos por tema
(araponga, uirapuru, bem-te-vi, sapos, guariba, boto, tucuxi, jacarés, cigarras), rio, chuva,
motor, remo, madeira que estala, trovão, mergulho.

### 1.2 Mata: nada mais aparece atrasado

O problema era o ralo: fora do modo turbo o jogo desenhava a mata distante como cartões
pintados, e esses cartões só entravam depois que o barco já tinha passado do trecho.

Agora **turbo é o único modo com cartões e ralo**. Alta, média e leve desenham a mata inteira,
desde o primeiro quadro, dentro da névoa — não há como ver o trecho "nascer".

Medição pela sonda `teste.mata()` (jsdom, só o que está na frente da câmera):

| Modo | Nível | Névoa | Árvores | Triângulos | Cartões | Pop? |
|---|---|---|---|---|---|---|
| turbo | — | 106 m | 545 | 51.196 | 0 (impostor ligado) | — |
| alta | 2 | 217 m | 1.531 | 150.196 | 0 | não |
| média | 1 | 176 m | 828 | 78.112 | 0 | não |
| leve | 0 | 138 m | 408 | 40.224 | 0 | não |
| auto | cai em leve | 138 m | 408 | 40.064 | 0 | não |

O custo honesto disso: no leve e no médio o jogo desenha **mais** triângulos do que antes
(antes eram 16.556 + 96 de cartão no leve). Em troca, não existe mais o atraso que você viu.

Bateria completa verde: `teste-headless`, `teste-sons`, `teste-layout`, `teste-saves`,
`teste-falhas`, `auditar`, `validar-html`.

---

## 2. O que a Amazônia real ensina

### 2.1 A água não é uma cor, são duas

O rio da região de Parintins é o **Amazonas/Solimões**: água barrenta, "café com leite", que
carrega sedimento dos Andes. Perto de Manaus ela encontra o **rio Negro**, que é quase preto —
não por sujeira, mas por folha e planta dissolvida — e os dois correm lado a lado por
quilômetros sem se misturar, porque diferem em temperatura (28 °C x 22 °C), velocidade e
densidade ([NASA](https://earthobservatory.nasa.gov/images/79111/meeting-of-the-waters),
[ESA](https://www.esa.int/ESA_Multimedia/Images/2019/09/Meeting_of_waters),
[Wikipedia](https://en.wikipedia.org/wiki/Meeting_of_Waters)).

O jogo já acerta isso sem alarde: cada cidade tem sua própria tinta de água no código
(`agua:0x5a3b16` em Parintins, `0x14171c` em Maués, `0x0c3550` em Nhamundá). Só que essa
tinta é quase imperceptível jogando, porque a água é uma superfície lisa com normais animadas.

**Onde isso pode virar beleza de verdade:** o encontro das águas é o cartão-postal mais
reconhecível da região, e é *fácil* de fazer — uma faixa de água com cor diferente descendo
pelo meio do rio, com uma borda de espuma irregular. Não custa geometria, custa uma textura.

### 2.2 A luz e a hora do dia

No equador o sol nasce e se põe rápido, quase sem crepúsculo longo, e a luz do meio-dia é
alta e dura. É por isso que a mata ribeirinha é mais **escura por baixo** do que parece: o
dossel come a luz antes que ela chegue ao chão. O jogo já tem manhã/tarde/noite na névoa e no
sol; o que falta em naturalidade é o **contraste vertical** — hoje a mata é iluminada de cima
para baixo de forma uniforme.

### 2.3 O som de uma floresta é feito de camadas, não de um arquivo

A literatura de áudio para jogos é unânime: uma floresta convincente tem **um colchão quieto
e sem eventos reconhecíveis**, mais **eventos sorteados** por cima, e esses eventos devem
**mudar com a hora do dia** — pássaros e macacos de dia, sapos, grilos e corujas de noite, com
o volume geral **mais baixo à noite** ([Cotorano](https://bgm.cotorano.com/blog/forest-ambience-games/),
[SfxMaker](https://sfxmaker.org/blog/how-to-build-generative-ambient-soundscape-system-open-world-games.html)).
Um chamado fácil de reconhecer no colchão é notado a cada repetição; no evento sorteado, ele
passa a ser "a vida do lugar".

O momento em que o jogo mais erra hoje é justamente a repetição: as paisagens têm 11,8 s e
tocam em laço. A instrução é que **eventos avulsos** (não o laço) carreguem a variação.

### 2.4 Distância

A camada que quase todo mundo esquece é a de **distância**: o que está longe do campo de visão
mas dentro do mundo — uma cachoeira a 200 m, o motor de outra voadeira, uma festa no porto
seguinte. No jogo existem sons de bicho e de motor, mas eles entram sem atenuação por
distância, então tudo soa "colado no ouvido".

---

## 3. Métodos de desenvolvimento que servem para nós

### 3.1 Água (o maior ganho visual por esforço)

| Técnica | Custo no celular | Vale a pena? |
|---|---|---|
| Reflection pass (segunda câmera espelhada) | Alto — é um render extra por quadro | **Não** no aparelho alvo |
| Normal map rolando em 1–2 camadas | Quase zero | Já fazemos |
| Espuma na borda (depth texture + ruído) | Baixo/médio | **Sim** — é o que mais "vende" margem de rio |
| Cor por profundidade / degradê na margem | Baixo | **Sim** |
| Ripples em screen-space (CheapWater) | Baixo (< 0,1 ms por centenas de ripples) | **Sim**, para o rastro do barco |

Fontes: [guia de água do three.js](https://threejsresources.com/guides/water),
[CheapWater](https://github.com/mqnc/cheapwater),
[ripples em screen-space com câmera móvel](https://discourse.threejs.org/t/screen-space-water-ripples-with-world-space-player-movement-in-three-js/87814).
A regra prática de shader de água em móvel: **no máximo 4 amostras de textura** e uma camada
de normal só ([skills.sh/water-fluid-shaders](https://www.skills.sh/adevra/unity-shader-agent-skills/water-fluid-shaders)).

### 3.2 O barco e a câmera (a "sensação de navegar")

Três consensos da indústria, todos baratos:

1. **Nada de câmera presa ao barco.** A câmera tem que ter atraso próprio (spring arm /
   camera lag) e **não herdar o roll** — câmera que copia cada balanço do casco dá enjoo
   ([Unreal/boat breakdown](https://store.algosyntax.com/blog/how-to-make-a-boat-game-in-unreal-engine)).
2. **O barco nunca fica imóvel.** Um barco parado que não respira parece bug; o balanço tem
   que ser pequeno e **nunca perfeitamente periódico**.
3. **O barco desliza, não gira no lugar.** Curva com deriva lateral, e a força do leme cresce
   com a velocidade.

O detalhe mais valioso para "fluido": a câmera deve **estabilizar um pouco mais devagar que o
barco** — o corpo para, a visão leva meio segundo para alcançar. É o que separa "controlar um
objeto" de "estar dentro dele".

### 3.3 Mata e desempenho (o que já aprendemos na prática)

- Impostor só onde compensa; nós passamos a usá-lo **só no turbo**, e isso resolveu o atraso.
- Pixel ratio abaixo de 1 é o maior ganho isolado em GPU de celular (tile-based): reduzir de
  1.0 para 0.75 corta ~44% do custo de preenchimento.
- A maior conta que sobrou é o **barco: 84.108 triângulos, sempre perto da câmera**. Ele é o
  próximo alvo de fusão de geometria — mais do que a mata.

---

## 4. Propostas para a próxima rodada (em ordem de ganho por esforço)

1. **Espuma e degradê na margem do rio.** É o que mais muda a leitura de "rio de verdade".
   Custo: baixo (uma textura de ruído + uma faixa de vértices). Sem risco de queda de fps.
2. **Rastro do barco (esteira) em screen-space.** CheapWater custa < 0,1 ms. Hoje o barco
   anda sobre uma água que não reage a ele.
3. **Encontro das águas como acidente geográfico de verdade** numa das seis pernas, com a
   faixa escura do Negro ao lado da água barrenta.
4. **Camada de eventos avulsos no som**, com sorteio, cooldown e atenuação por distância —
   a mata deixa de ter 11,8 s de laço audível e passa a ter vida.
5. **Câmera com atraso próprio e estabilização mais lenta que o casco**, mais o balanço
   contínuo do barco pequeno e irregular.
6. **Fusão da geometria do barco** (84k triângulos → provavelmente menos da metade).

---

## 5. O que preciso que você decida

Estão no questionário abaixo, resumidos:

1. Qual dessas seis propostas vem primeiro?
2. A água deve puxar para o barrento "café com leite" ou você prefere o tom atual?
3. O som da chegada ao porto (vozes gravadas de torcida) fica, ou troco por palmas e vozes
   sintetizadas como o resto?
4. Quer que eu meça o desempenho no seu aparelho antes de investir em visual, ou sigo direto
   nas propostas 1–2?
