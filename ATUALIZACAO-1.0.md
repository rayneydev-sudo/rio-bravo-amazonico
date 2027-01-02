# 🚀 Versão 1.0 — o que ela trouxe (versionCode 54)

Resumo de tudo o que entrou na **versão 1.0** do Rio Bravo Amazônico — a primeira versão finalizada do jogo, distribuída como `versionCode 54` e publicada em `rio-bravo-amazonico-v1.0.html`.

## 🎮 Controles e jogabilidade

- **Leme analógico na tela:** as setas ◀ ▶ foram substituídas por um joystick analógico proporcional (deslocamento de ±30 px, zona morta de 0,12, retorno automático ao centro). Pode ser ligado/desligado nos Ajustes.
- A resposta de direção da embarcação agora é **persistida e proporcional** à inclinação do leme, com sensibilidade ajustável (Suave / Normal / Rápida).
- **Física de velocidade por embarcação:** lancha é a mais rápida, navio o mais lento e o barco fica no meio. Velocidades de cruzeiro/max.: lancha 27/37 km/h, barco 22/28 km/h, navio 18/22 km/h. A barra de velocidade e a ficha da embarcação (casco, giro e velocidade) mostram o comportamento de cada uma.
- **Fumaça preta do motor:** barco, navio e embarcação temática soltam fumaça preta após esforço contínuo do motor (modelo de calor), com intensidade proporcional à carga.

## 🗺️ Menu e mapa

- **Menu renovado** com visual mais trabalhado (placa animada, cartões e transições).
- **Mapa geográfico real do Baixo Amazonas:** a rota e as 6 cidades (Parintins, Mocambo, Barreirinha, Boa Vista do Ramos, Maués e Nhamundá) aparecem em suas posições reais, com rio principal, afluentes, ilhas nomeadas, bússola e a próxima fase destacada.
- Correção do botão **Conquistas**, cujo texto estourava a bolha.

## 🎨 Gráficos e desempenho

- **Qualidade gráfica em 4 níveis** (Auto, Alta, Média, Leve), acessível tanto no menu quanto na pausa, com salvamento automático:
  - **Leve:** prioriza a fluidez em aparelhos mais fracos (visual mais simples).
  - **Média:** intermediária (resolução, água, sombras, matas e ambiente 3D reforçados).
  - **Alta:** aprimoramento pesado em direção ao hiper-realismo (pixels até o DPR do aparelho, água 1024, sombras 2048, mais matas e fog mais distante).
  - **Auto:** escolhe o perfil conforme a fluidez medida em tempo real.

## 🐆 Fauna e sons realistas

- Fauna refeita com animais amazônicos reais: capivaras, preguiças, macacos, ariranhas, garças, tuiuiús, araras, **botos e um tucuxi** com comportamento próprio — e variantes combinando com cada tema (botos com gorro no Natal, olhos vermelhos no Zumbi, olhos laranja no Halloween, pelos dourados no Reino dos Macacos).
- **Trilha de fundo por tema:** floresta (Rio Amazônico), terror (Noite dos Mortos-Vivos), terror suave (Halloween), macacos e Natal.
- Sons de animais e dos motores refeitos de forma mais realista (lancha estridente, barco regional e navio diesel pesado).

## 🚢 Embarcações temáticas (uma por tema)

Cada tema (exceto o Rio Amazônico) ganhou uma embarcação própria, com desempenho de navio, 5 vidas e giro mais lento. Na versão normal, é liberada ao **zerar o tema** (6 fases); no Premium, vem desbloqueada:

- 🧟 **"O Sobrevivente"** (Noite dos Mortos-Vivos) — barco de resgate com soldados atirando de dentro do convés (clarões de tiro).
- 🎃 **"Navio Fantasma Verde"** (Halloween) — navio fantasma translúcido com névoa verde; no céu, a bruxa voa em frente à lua.
- 🦍 **"Destroço dos Macacos"** (Reino dos Macacos) — barco de madeira remendado, com cobertura de lona e torre de vigia.
- 🎄 **"Barco-Presente do Natal"** (Natal na Amazônia) — barco em forma de presente.

## 🏚️ Portos apocalípticos (Zumbi e Macacos)

- Nos temas **Noite dos Mortos-Vivos** e **Reino dos Macacos**, os portos viraram **ruínas de guerra**: chão queimado, muros quebrados, igreja destruída, barricadas de sacos de areia, sem fogos nem festa.
  - **Zumbi:** soldados de resistência atiram na horda de mortos-vivos que avança; mensagem de chegada: *"Você e os sobreviventes conseguiram chegar em um local seguro. Façam silêncio e lutem pelas suas vidas."*
  - **Macacos:** torres de vigia e patrulhas com lanças; humanos escondidos.
- Sem sons de comemoração nesses temas (botão de silêncio, sem fogos de artifício).

## 🎬 Revisão de acabamento: menu, som e desempenho

- **Menu cinematográfico:** cartões de vidro fumê com moldura dourada, placa de madeira do comandante, botões com profundidade (ouro para as ações principais, verde-rio para as secundárias), título com brilho que passeia, passos que entram suavemente e alvos de toque maiores no celular.
- **Cinema na cena 3D:** halo de sol (vira luar de noite), luz de preenchimento quente nas sombras, três véus de bruma derivando sobre o rio e um grau cinematográfico de vinheta sobre a imagem. Tudo some sozinho no perfil Leve.
- **Carimbó original no menu:** curimbó grave na marcação, dois tambores de repique/virada, maracá, milheiro, reco-reco, banjo (corda pinçada) e flauta de bambu — composição própria, sintetizada no jogo, sem gravação de terceiros. Na vitória toca o carimbó de festa.
- **Paisagem sonora da mata por hora do dia:** manhã, tarde e noite com araponga, cricrió, uirapuru, arara, guariba, sapos, grilos, cigarras, igarapé, jacaré, boto-vermelho (cliques de ecolocalização) e tucuxi (assobios). A cama muda conforme a noite avança na viagem.
- **Desempenho adaptativo de verdade:** o jogo mede a média **e a cauda (p95)** dos quadros, com histerese e 4 s de espera antes de mudar de degrau; a sombra do sol passa a ser refeita em cadência (todo quadro na Alta, 1 em 2 na Média, 1 em 3 no Leve); as partículas (respingos e esteiras) diminuem junto com o perfil; a mata só é reordenada 1 em cada 3 quadros no Leve e o laço principal não cria lixo para o coletor.
- **Diagnóstico novo:** `teste.desempenho()` (média, cauda, perfil de sombra, partículas) e `teste.audio()` (carimbó, festa, paisagem em curso).

## 🚨 O bug do "só aparece o barco, sem menu" (corrigido)

**Sintoma:** depois de atualizar, o jogo abria com o barco velejando na cena 3D
e **nenhum menu** — na tela toda, sem poder rolar.

**Causa:** uma regra antiga de z-index

```css
.tela,#hud,#som,...,#menu,...{position:relative;z-index:3}
```

sobrescrevia o `position:fixed` das telas (porque `#menu` tem especificidade de
ID e ganha de `.tela`). Com isso o menu, o HUD e os controles saíam do lugar fixo
e entravam no fluxo do documento. O `<canvas>` do 3D é o **primeiro** elemento do
`<body>` e ocupa a tela inteira, então empurrava toda a interface para **baixo da
dobra** — e como o `body` tem `overflow:hidden`, não dava nem para rolar. Só o
barco aparecia.

**Correção (na última folha de estilo, vencendo a cascata):**

```css
body>canvas{position:fixed;inset:0;z-index:0}                 /* cena 3D no fundo */
#menu,#fim,#pausado,#tchau,#prologo{position:fixed;inset:0}   /* telas inteiras */
#hud,#som,#btPausa,#acel,#analogico,#aviso{position:fixed}    /* HUD e controles */
#equil,#falas{position:relative}                              /* vivem dentro de outra camada */
```

**Teste novo que pega isso para sempre:** `node ferramentas/teste-layout.js`
confere, pela cascata do CSS, que cada camada está `fixed` e que o canvas é
`fixed / z-index: 0`.

**Se ainda aparecer a versão antiga:** recarregue com cache limpo
(no Chrome: menu ⋮ → "*Recarregar*" segurando, ou Configurações → Limpar dados).

## 🐞 Caça aos bugs (revisão completa do jogo)

Revisão feita com um espião automático que percorre **todas as telas e botões**
(simulador de navegador com WebGL e áudio falsos) e com checagem estática do
código. O que foi encontrado e corrigido:

| # | Bug | Efeito no jogo | Correção |
|---|---|---|---|
| 1 | `ReferenceError: olha is not defined` na câmera de saída do porto | **o jogo travava para sempre** ao zarpar de um porto diferente (por exemplo, na 2ª fase) | vetor reaproveitado `OLHA_SAIDA`/`olhaS` (e sem alocar por quadro) |
| 2 | um erro em qualquer quadro matava o laço de animação | a tela congelava e nada mais respondia | o laço agora é protegido: o erro é registrado e o jogo continua |
| 3 | `AudioContext` bloqueado no aparelho | a tela de abertura ficava presa e **o menu nunca aparecia** | áudio em modo de emergência (`quebrado: true` no diagnóstico) e o menu abre sempre |
| 4 | `document.fonts.load` que nunca responde (WebView antiga) | jogo parado em "Preparando o rio…" | o jogo abre sozinho depois de 2,5 s |
| 5 | WebGL bloqueado / aparelho sem 3D | abertura girando para sempre, sem explicação | mensagem clara + **"↻ Tentar de novo"** + detalhe técnico |
| 6 | `#voltaPainel` e a placa do comandante herdavam `pointer-events: none` | botões não respondiam ao toque (travava no fim de fase) | `pointer-events: auto` nos botões fora dos cartões |
| 7 | título do menu com `background-clip: text` | em navegador antigo o título ficava **invisível** | fallback dourado sólido via `@supports` |
| 8 | história quebrada ao tocar em Jogar | menu não abria | se a história falhar, o menu abre direto |

Também foi feita uma varredura de: IDs citados no código e ausentes no HTML
(nenhum), IDs duplicados (nenhum), `localStorage` sem proteção (todos protegidos),
CSS×HTML (nenhum seletor órfão), variáveis não declaradas (só o item 1) e
vazamento de objetos na viagem.

## 🖥️ Revisão da interface de jogo

- **HUD** em vidro com fio dourado, pontos em degradê, vidas com brilho vermelho e barra de progresso luminosa.
- **Leme analógico** com cara de roda de madeira (aro dourado, raios, manete em relevo) e **acelerador** em vidro com manete de metal e velocímetro tabular.
- **Recado do rio** (toast) em placa dourada, **história** em pergaminho de vidro com capitular dourada, **chegada** com moldura de festa e boias douradas, e medidor de equilíbrio do modo Impossível no mesmo acabamento.

## 🌊 O rio com vida própria

- **Seis sons novos**: tuiuiú, voadeira passando longe (com o tom caindo ao se afastar), madeira estalando no casco, insetos da noite (em loop), boto respirando na superfície e remo entrando na água.
- **Eventos**: de vez em quando uma voadeira cruza o rio durante a viagem, e cada salto de boto vem com o sopro na superfície.
- Os temas de terror e o Natal ganharam camadas de bicho e de casco (insetos, guariba, arara, madeira) em vez de só os sons do tema.

## 🧰 Ferramentas de teste no repositório

- `ferramentas/validar-html.py`, `ferramentas/teste-sons.mjs` e `ferramentas/teste-headless.js` (jsdom + WebGL falso): validam HTML/CSS/JS, os 89 sons e a execução real do jogo sem precisar de navegador. Instruções em `ferramentas/LEIA-ME.md`.

## 🔧 Check-up final da 1.0

Antes do lançamento, o jogo passou por revisão completa (5 temas, menu, ajustes, pausa, vitória/derrota, embarcações-base e temáticas, Premium x normal): **nenhum erro de execução encontrado** — sem erros no console, imagens quebradas ou travamentos. Estatísticas de renderização e memória conferidas em todos os temas; o `montar.py` público do repositório foi corrigido para gerar a versão gratuita corretamente (`PREMIUM=false` fixo, sem arquivo Premium).

## ⚡ Desempenho: o jogo liso em qualquer aparelho

O travamento tinha dono: o quadro custava **três cenas inteiras** (cena, sombra e o
reflexo da água) e passava de **1.000 desenhos por quadro** — muito acima do que um
celular fraco aguenta. O trabalho foi cortar isso sem tirar nada da tela.

- **A mata não faz mais trabalho por quadro.** As 540 árvores viraram **31 lotes
  instanciados** com as matrizes prontas em duas cópias; o quadro só soma um número
  (o deslocamento do rio) e cada lote descobre por busca binária quantas árvores
  ainda estão dentro da névoa. O laço que andava por 540 árvores a cada quadro
  saiu: **24 ms → 2 ms** nessa parte.
- **O reflexo da água não redesenha o mundo inteiro.** Ele agora pula bichos,
  obstáculos, fagulhas e o porto distante, e roda a cada 2 quadros (alta), 3 (média)
  ou 4 (leve). O rio continua espelhado — o passe mais caro do jogo deixou de custar
  uma cena inteira.
- **Barcos e obstáculos fundidos.** As ~32 peças soltas do casco (usadas nos
  recreios que sobem o rio e nos barcos atracados) viram **23 malhas**, uma por
  material: os vidros continuam soltos para não perder a ordem da transparência.
  Nenhum vértice se perdeu (147.414 antes e depois).
- **Bicho longe não é desenhado.** A regra `livre()` agora também corta o que já
  passou para trás ou está além da névoa, e os bichos da beira não entram na
  passada de sombra.
- **Resultado medido** (14 s de partida no perfilador, mesmo cenário):
  **desenhos por quadro 1.000 → ~150**, trabalho de CPU **-34%**, memória por
  quadro (coletor de lixo) **-43%**, `setProgram` **-64%**, `projectObject` **-68%**,
  `renderBufferDirect` **-53%**.

### 👁️ Os truques do olho (LOD, impostores, névoa e ralo)

Fui atrás dos métodos que os jogos usam para enganar a vista: só o que está perto é
bem trabalhado, o resto é sugestão. O que entrou nesta versão — sem mexer em um pixel
do desenho:

- **Névoa mais curta no aparelho fraco** (132 m no leve, 170 m no médio, 212 m na alta,
  onde o clima já cuida dela). O que a névoa cobre deixa de ser desenhado: é o
  "distance culling" clássico.
- **Ralo da mata distante**: no leve e no médio, uma árvore em cada três some depois
  dos 92 m — exatamente onde a névoa pesa e o olho não conta árvore. As matrizes
  continuam ordenadas por distância, então a conta da névoa segue igual e **não há
  nenhum desenho extra**.
- **Resultado medido** (mesmo cenário, mesma máquina, duas rodadas): triângulos por
  quadro **280.871 → 158.389 no médio (-44%)** e **239.747 → 204.775 no leve (-15%)**;
  na alta, nada mudou de propósito (aparelho forte mantém a mata inteira). CPU ficou
  **igual** — o ganho é de placa de vídeo, que é o que trava no celular.

### 🃏 Impostores: a árvore distante virou cartão pintado

O truque que os jogos usam para render um milhão de árvores: só a árvore perto é
de verdade; a de longe é uma figura. Aqui:

- **A partir de 90 m** (no leve e no médio) a árvore deixa de ser dezenas de cartões
  de copa e passa a ser **duas faces cruzadas** com a própria arte da copa pintada
  numa textura — **4 triângulos** no lugar de ~95. A silhueta e a cor são as mesmas;
  quem disfarça a troca é a névoa.
- **Uma geometria só** para todos os protótipos (o tamanho da árvore entra na matriz
  da instância) e **um lote por material**: no máximo 3 desenhos a mais por quadro.
- **A troca acompanha o rio**: as instâncias do cartão são reescritas só quando o
  conjunto muda (algumas vezes por segundo) — o resto do tempo o lote inteiro anda
  com um número, como a mata já fazia.
- **No turbo o cartão começa em 70 m.**

**Resultado medido na mata** (mesma sonda, contando só o que está na frente da
câmera): no médio **53.592 → 27.888 triângulos (−48%)**; no leve **26.868 → 16.652
(−38%)**. Custo de CPU: **neutro** (perfil de 7 s, 3 rodadas de cada lado: 8.990 ms
× 8.912 ms). A alta continua com a mata 3D inteira.

### 🚀 Modo turbo no menu

Botão novo nos ajustes (menu e pausa): liga de uma vez **impostores (a 70 m)**,
**névoa em 106 m**, **sombra leve** e **reflexo da água a cada 6 quadros** — sem
baixar a qualidade escolhida perto de você. Fica salvo no aparelho.

Ficaram mapeados, ainda no bolso: **LOD por protótipo** (versão simplificada da
mesma árvore) e **oclusão por chunks**.

Ferramenta nova no repositório: `ferramentas/perfil.js` (grava um perfil de CPU de
7 s de jogo) e as sondas `teste.cena()`, `teste.longe()` e `teste.pecas()`.

## 📱 Android

- `versionCode` **55** · `versionName` **1.0** (normal e Premium).
- Nenhuma permissão nova. Continua funcionando **sem internet** (o único acesso externo é o link da página de compra do Premium, só na versão normal).
