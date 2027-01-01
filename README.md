# 🚢 Rio Bravo Amazônico v1.0

**Versão 1.0** · Jogo 3D de navegação fluvial pelo Baixo Amazonas, feito para celular.

Assuma o leme, desvie de troncos, jacarés e outros barcos, recolha estrelas e leve sua embarcação de porto em porto, de Parintins a Boa Vista do Ramos.

![Menu do jogo em três temas](docs/menu.jpg)

## ✨ O que tem no jogo

- **6 cidades:** Parintins, Mocambo, Barreirinha, Maués, Nhamundá e Boa Vista do Ramos
- **3 embarcações:** lancha, barco e navio, cada uma com seu próprio comportamento
- **4 dificuldades:** Fácil, Médio, Difícil e Impossível (noite, temporal e risco de virar)
- **5 temas**, cada um com prólogo, final, sons e visual próprios:
  - 🌿 Rio Amazônico
  - 🧟 Noite dos Mortos-Vivos
  - 🎃 Halloween
  - 🦍 Reino dos Macacos
  - 🎄 Natal na Amazônia
- Holofote de proa nas paisagens escuras
- Conquistas, estrelas por fase e festa na chegada de cada porto
- Funciona **sem internet** e não coleta dados: o progresso fica só no aparelho

![Barcos à deriva, balsas dos macacos e holofote](docs/jogo.jpg)

## 🎮 Como jogar

| Onde | Como |
|---|---|
| Android 7.0 ou mais novo | Baixe o APK na aba **Releases** e instale |
| Navegador | Baixe `rio-bravo-amazonico-v1.0.html` e abra o arquivo |

**Controles:** arraste o dedo para guiar o barco, use a alavanca de velocidade e o **leme analógico** no canto da tela (ligável/desligável nos Ajustes). No computador, use as setas ou as teclas A e D.

## 🚀 O que tem na versão 1.0

- **Leme analógico** na tela (adeus, setinhas ◀ ▶), com sensibilidade ajustável
- **Mapa geográfico real** do Baixo Amazonas, com as 6 cidades em suas posições verdadeiras
- **Menu renovado** e **qualidade gráfica** em 4 níveis (Auto/Alta/Média/Leve) no menu e na pausa
- **Fauna amazônica realista** (capivaras, preguiças, ariranhas, garças, araras, botos e tucuxi) com variantes por tema
- **Sons por tema**: floresta, terror, Halloween, macacos e Natal; motores e animais mais realistas
- **Fumaça preta** do motor após esforço contínuo
- **Embarcação temática por tema**: O Sobrevivente 🧟, Navio Fantasma Verde 🎃, Destroço dos Macacos 🦍 e Barco-Presente do Natal 🎄 (desempenho de navio, 5 vidas; libera ao zerar o tema na versão gratuita)
- **Portos em ruínas** nos temas apocalípticos (Zumbi e Macacos): soldados, barricadas e silêncio em vez de festa
- **Menu cinematográfico** de vidro e madeira, com halo de sol, bruma sobre o rio e grau de cinema na imagem
- **Carimbó original no menu** (curimbó, maracá, milheiro, reco-reco, banjo e flauta) e **paisagem sonora amazônica por hora do dia** — araponga, cricrió, uirapuru, arara, guariba, sapos, grilos, boto-vermelho e tucuxi
- **Desempenho adaptativo**: mede a média e a cauda dos quadros e ajusta sombra, resolução e partículas sozinho
- **HUD e controles** no mesmo acabamento de vidro e madeira do menu, com leme em forma de roda e velocímetro digital
- **Rio com vida própria**: voadeira passando, tuiuiú, madeira estalando, insetos da noite, remo na água e o sopro do boto quando ele salta

Detalhes completos em [ATUALIZACAO-1.0.md](ATUALIZACAO-1.0.md).

![Menu da versão 1.0 com o mapa geográfico](docs/menu-v10.jpg)

## 💎 Versão Premium

Esta é a versão gratuita. A **versão Premium** custa **apenas R$ 5,00** e libera tudo desde o início: todos os temas completos, a Lancha e o modo Impossível.

👉 Conheça e adquira em [rio-bravo-amazonico-site.vercel.app](https://rio-bravo-amazonico-site.vercel.app/) — no jogo, o botão dourado **"Versão Premium apenas R$5,00"** no menu leva a essa página.

![Menu com o botão da versão Premium](docs/menu-premium.jpg)

## 🛠️ Como compilar

Requisitos: Python 3 e Node.js.

```sh
npm install --prefix .cache/b three@0.188 esbuild@0.28
python3 src/montar.py
```

O resultado é o arquivo `rio-bravo-amazonico-v1.0.html`, com tudo dentro.

Para gerar o APK também são necessários o Android SDK (build-tools e platform), um JDK, o `zip` e uma chave de assinatura sua:

```sh
SDK_BT=<build-tools> ANDROID_JAR=<android.jar> CHAVE=<chave.jks> SENHA_ARQ=<senha.txt> sh android/construir.sh
```

> Nunca envie a chave de assinatura nem a senha para o repositório.

## 📁 Organização

| Caminho | Conteúdo |
|---|---|
| `src/jogo.js` | Lógica principal do jogo |
| `src/temas.js`, `src/natal.js`, `src/apocalipse.js` | Temas, peças 3D e histórias |
| `src/lanterna.js` | Holofote de proa |
| `src/sons.js` | Sons e músicas sintetizados |
| `src/gente.js` | Personagens |
| `src/montar.py` | Monta o HTML único |
| `android/` | Aplicativo Android |

## 🧪 Testes

O repositório traz verificações que rodam sem navegador:

```sh
python3 ferramentas/validar-html.py      # HTML, CSS e sintaxe do JS
node ferramentas/teste-sons.mjs          # os 89 sons (NaN, silêncio, estouro, tempo)
node ferramentas/teste-headless.js --longo   # roda o jogo (jsdom + WebGL falso)
```

Detalhes em [ferramentas/LEIA-ME.md](ferramentas/LEIA-ME.md).

## 🧰 Tecnologias

JavaScript, [Three.js](https://threejs.org), Web Audio, esbuild, Python e Java (WebView).

## 👤 Autor

**Rayney da Silva Nascimento**

## 📄 Licença e créditos

© 2026 Rayney da Silva Nascimento. Todos os direitos reservados (ver [LICENSE](LICENSE)).

- Imagens de carregamento e ícones gerados com inteligência artificial.
- Sons sintetizados pelo próprio jogo. "Jingle Bells" (J. Pierpont, 1857) e "Noite Feliz" (F. Gruber, 1818) são melodias em domínio público.
- Bibliotecas e letras de terceiros: ver [TERCEIROS.md](TERCEIROS.md).
