# 🚢 Rio Bravo Amazônico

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
| Navegador | Baixe `rio-bravo-amazonico-realista.html` e abra o arquivo |

**Controles:** arraste o dedo para guiar o barco e use a alavanca para controlar a velocidade. No computador, use as setas ou as teclas A e D.

## 🛠️ Como compilar

Requisitos: Python 3 e Node.js.

```sh
npm install --prefix .cache/b three@0.188 esbuild@0.28
python3 src/montar.py
```

O resultado é o arquivo `rio-bravo-amazonico-realista.html`, com tudo dentro.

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

## 🧰 Tecnologias

JavaScript, [Three.js](https://threejs.org), Web Audio, esbuild, Python e Java (WebView).

## 👤 Autor

**Rayney da Silva Nascimento**

## 📄 Licença e créditos

© 2026 Rayney da Silva Nascimento. Todos os direitos reservados (ver [LICENSE](LICENSE)).

- Imagens de carregamento e ícones gerados com inteligência artificial.
- Sons sintetizados pelo próprio jogo. "Jingle Bells" (J. Pierpont, 1857) e "Noite Feliz" (F. Gruber, 1818) são melodias em domínio público.
- Bibliotecas e letras de terceiros: ver [TERCEIROS.md](TERCEIROS.md).
