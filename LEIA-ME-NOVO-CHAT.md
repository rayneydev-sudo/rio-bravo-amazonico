# Rio Bravo Amazônico v1.0 — pacote para novo chat

Este pacote exporta **somente a versão 1.0** do projeto (a versão finalizada no
começo do desenvolvimento, da pasta de repositório `github/rio-bravo-amazonico/`),
para continuar o trabalho nela em uma nova conversa.

> Não confundir com o projeto atual (vc101/3.4.0, HTMLs `-realista`/`-premium`):
> este pacote é apenas a v1.0 antiga.

## O que tem aqui

```
apks/    RioBravoAmazonico.apk                 APK da v1.0, gerado do projeto dela
projeto/ rio-bravo-amazonico-v1.0.html         jogo finalizado da v1.0 (arquivo único, ~2,5 MB)
         src/                                  código-fonte da época (jogo.js, montar.py, temas, sons, fontes...)
         android/                              projeto Android da época (manifest, Java, recursos, construir.sh)
         README.md / ATUALIZACAO-1.5.md / LICENSE / TERCEIROS.md / .gitignore
         docs/ artes/                          imagens do repositório
LEMBRETE-etapas-2.0.md                         histórico completo (a seção da correção da 1.0 está no fim)
```

## Ajuste já feito nesta v1.0

- Arquivo renomeado para `rio-bravo-amazonico-v1.0.html` e título interno
  "Rio Bravo Amazônico v1.0".
- Referências ao nome antigo atualizadas no `README.md`, no `android/construir.sh`
  e na saída do `src/montar.py` desta pasta. O conteúdo do jogo não foi alterado.
- APK gerado a partir deste projeto: pacote `br.riobravo.jogo`, versionCode 54 /
  versionName 1.5 (versão interna registrada na época da finalização).

## Como reconstruir HTML e APK

Na pasta `projeto/`:

```sh
python3 src/montar.py   # gera rio-bravo-amazonico-v1.0.html (requer Python 3 + Node/esbuild)
```

```sh
SDK_BT=<build-tools> ANDROID_JAR=<android.jar> CHAVE=<sua-chave.jks> SENHA_ARQ=<arquivo-da-senha> \
  sh android/construir.sh   # gera entrega/RioBravoAmazonico.apk
```

A chave `.jks` e a senha **não** estão neste pacote (de propósito) — aponte as
variáveis para a chave do usuário.

## Como jogar

Abra `projeto/rio-bravo-amazonico-v1.0.html` no navegador (não precisa de servidor),
ou instale `apks/RioBravoAmazonico.apk` no Android.
