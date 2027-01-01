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

## 📱 Android

- `versionCode` **55** · `versionName` **1.0** (normal e Premium).
- Nenhuma permissão nova. Continua funcionando **sem internet** (o único acesso externo é o link da página de compra do Premium, só na versão normal).
