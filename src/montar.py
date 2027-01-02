# Gera um único HTML offline. Requer: npm i three esbuild (em .cache/b)
import subprocess, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# MONTAR_DEBUG=1 gera um build SEM minificar (nomes legíveis para o perfilador)
_debug = os.environ.get('MONTAR_DEBUG') == '1'
js = subprocess.check_output(
    [f'{root}/.cache/b/node_modules/.bin/esbuild', f'{root}/src/jogo.js', '--bundle',
     *([] if _debug else ['--minify']), '--format=iife', '--define:PREMIUM=false'],
    env={**os.environ, 'NODE_PATH': f'{root}/.cache/b/node_modules'}, text=True)
try:
    import base64 as _b64
    _bruxa='data:image/png;base64,'+_b64.b64encode(open(f'{root}/artes/bruxa.png','rb').read()).decode()
except Exception:
    _bruxa=''
js=js.replace('__BRUXA__',_bruxa)
html = '''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<title>Rio Bravo Amazônico v1.0</title>
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#123;font-family:system-ui,sans-serif;color:#fff;user-select:none}
canvas{display:block;touch-action:none}
#carregando{position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:26px 18px 12px;box-sizing:border-box;text-align:center;background:#1d0f0a center/cover;background-image:linear-gradient(#000b,#0000 18%),url(data:image/jpeg;base64,__FOTO_original__);transition:opacity .6s}
#carregando.foi{opacity:0;pointer-events:none}#carregando>b{font-size:30px;color:#ffd23f;text-shadow:0 2px 8px #000}#carregando span{font-size:15px;font-weight:bold}#carregando small{font-size:10px;opacity:.8}
.base{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;max-width:340px;background:#000a;border-radius:16px;padding:14px;box-sizing:border-box}
#carregando i{display:block;width:100%;height:10px;border-radius:5px;background:#fff3;overflow:hidden}#carregando i b{display:block;height:100%;width:3%;background:#ffd23f;transition:width .3s}
#jogar{font-size:19px;width:100%;margin:0}
[hidden]{display:none!important}
.tela{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:16px;pointer-events:none}
.card{background:#061a14b8;backdrop-filter:blur(8px);border:1px solid #fff3;border-radius:20px;padding:18px 24px;max-width:320px;pointer-events:auto}
body.leve .card{backdrop-filter:none;background:#061a14e0}
h1{margin:0 0 6px;font-size:30px;color:#ffd23f}p{margin:6px 0;font-size:14px}
button{border:0;border-radius:12px;padding:14px 16px;margin:5px 3px;font:bold 15px system-ui;color:#fff;cursor:pointer;background:#267a4d}
#g{background:#d3222a}#c{background:#0f55c9}
#hud{position:fixed;top:8px;left:8px;right:8px;max-width:460px;margin:auto;background:#061a14b0;border-radius:14px;padding:10px 14px;pointer-events:none}
#hud div.l{display:flex;justify-content:space-between;font:bold 21px system-ui}
#pts{color:#ffd23f}#vidas{color:#ff6b70}
#trilho{position:relative;height:32px;margin-top:5px;border-radius:9px;overflow:hidden;background:linear-gradient(#2f7a36 0 6px,#9a6a3a 6px 26px,#1f5c2a 26px)}
.ondas{position:absolute;left:-28px;right:0;top:20px;height:6px;background:radial-gradient(circle at 7px 8px,transparent 6px,#f0d6a8aa 7px,transparent 8px) 0 0/28px 6px repeat-x;animation:passa 1.2s linear infinite}@keyframes passa{to{transform:translateX(28px)}}
#barra{position:absolute;left:0;top:17px;height:6px;width:0;border-radius:3px;background:linear-gradient(90deg,transparent,#fff9)}
#trilho em{position:absolute;right:4px;top:7px;font-style:normal;font-size:15px}#viajante{position:absolute;left:0;top:1px;width:38px}#viajante svg{display:block;animation:boia 1.3s ease-in-out infinite}.boi{fill:var(--boi,#d3222a)}
.rota{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:2px;font-size:11px}.rota span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rota span:last-child{text-align:right}.rota b{color:#ffd23f;font-size:13px}
body.leve .ondas{animation:none}
#menu,#fim{justify-content:flex-end}#menu .card{padding:10px 16px}#menu h1{font-size:24px}#menu p{margin:3px 0;font-size:12px}
.op{display:flex;gap:6px}.op button{flex:1;margin:0;padding:10px 4px;font-size:14px}
.op button[data-barco],.op button[data-dif]{background:#ffffff1f;border:2px solid transparent}
.op button.on{background:#267a4d;border-color:#ffd23f}.op button.trancado{opacity:.5}#menu .op button[data-dif=impossivel].on{background:#5b1630;border-color:#ff5c6c}
#equil{margin-top:8px;text-align:center}#onda{font:bold 14px system-ui;min-height:19px}#regua{position:relative;height:12px;border-radius:6px;margin-top:4px;background:linear-gradient(90deg,#e5383b,#f2b705 22%,#2f9e44 40%,#2f9e44 60%,#f2b705 78%,#e5383b)}
#ponteiro{position:absolute;top:-4px;width:6px;height:20px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 4px #000}#equil.perigo #onda{color:#ff6b6b}
#menu .card{width:100%;max-width:330px;box-sizing:border-box}#menu p.t{font-weight:bold;margin:7px 0 3px}#menu .tela,#menu{padding-bottom:10px}
#som{position:fixed;right:8px;top:108px;z-index:5;margin:0;padding:8px 10px;font-size:20px;background:#061a14b0}
.op.fases{display:grid;grid-template-columns:1fr 1fr}.op button[data-fase]{background:#ffffff1f;border:2px solid transparent;padding:6px 3px;font-size:12px}
.op button[data-fase].on{background:#267a4d;border-color:#ffd23f}button:disabled{opacity:.45}#extra{color:#ffd23f;font-weight:bold}
#menu .card{max-height:74vh;overflow:auto;padding:8px 14px}#menu h1{font-size:21px;margin:0}#menu p.t{margin:4px 0 2px}#menu .op button{padding:7px 3px;font-size:13px}#menu p{margin:2px 0}
.lista{display:flex;flex-direction:column;gap:6px}.lista button{margin:0;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;background:#ffffff1f;border:2px solid transparent}
.lista button.on{border-color:#ffd23f;background:#267a4d}.lista small{font-weight:normal;font-size:11px;opacity:.85;text-align:right}
#menu .card{max-height:88vh}#destino{color:#ffd23f;font-weight:bold;font-size:16px}#voltar{background:#ffffff1f;padding:7px 14px;font-size:13px}
#aviso{position:fixed;left:12px;right:12px;top:160px;margin:auto;max-width:340px;z-index:6;background:#ffd23f;color:#072c20;font-weight:bold;text-align:center;border-radius:12px;padding:10px;pointer-events:none}
#acel{position:fixed;right:8px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:5;width:78px;padding:8px 0;border-radius:18px;background:#061a14a8;display:flex;flex-direction:column;align-items:center;gap:18px;touch-action:none;cursor:pointer}
#velBarra{width:58px;height:8px;border-radius:4px;background:#ffffff2b;overflow:hidden;margin-top:-10px}#velFill{display:block;height:100%;width:0;background:#7dff8a}
#marcha{font-size:11px;color:#ffd23f}#kmh{font:bold 13px system-ui}#trilha{position:relative;width:14px;height:min(180px,30vh);border-radius:7px;background:linear-gradient(0deg,#d3222a 0 20%,#8a9a94 20% 30%,#2f9e44 30% 72%,#f2b705 72%)}
#risco{position:absolute;left:-12px;right:-12px;bottom:60%;height:2px;background:#fffa}#manete{position:absolute;left:50%;width:54px;height:24px;margin:0 0 -12px -27px;border-radius:8px;background:#fff;border:3px solid #ffd23f;box-sizing:border-box;box-shadow:0 2px 6px #000a}
#analogico{position:fixed;left:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:5;width:124px;text-align:center;pointer-events:none}#analogico[hidden]{display:none}#analogBase{position:relative;width:116px;height:116px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 50% 35%,#ffffff26,#061a14b8 68%);border:2px solid #ffd23f59;box-shadow:inset 0 2px 10px #000a,0 4px 14px #0009;pointer-events:auto;touch-action:none;cursor:grab}#analogBase::before{content:'';position:absolute;left:14px;right:14px;top:50%;height:3px;margin-top:-2px;border-radius:2px;background:#ffffff33}#analogBase::after{content:'';position:absolute;inset:9px;border-radius:50%;border:1px dashed #ffd23f38}#analogManete{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe98a,#d9a40f 55%,#8a5a00);border:2px solid #ffffff38;box-shadow:0 3px 8px #000b;pointer-events:none}#analogico>span{display:block;margin-top:3px;font-size:10px;font-weight:bold;letter-spacing:3px;color:#ffd9a0;text-shadow:0 1px 3px #000}
#btPausa{position:fixed;left:8px;top:108px;z-index:5;margin:0;width:44px;height:42px;padding:0;display:flex;align-items:center;justify-content:center;gap:6px;background:#061a14b0}#btPausa[hidden]{display:none}#btPausa i{width:6px;height:18px;border-radius:2px;background:#fff}
#pausado{z-index:8;background:#0008;pointer-events:auto}#paraMenu{background:#ffffff1f}#pausado .card{max-height:92vh;overflow:auto}#pausado .confTitulo{font-weight:bold;color:#ffd9a0;font-size:13px;margin:10px 0 4px}#pausado .op.config button{font-size:12px;padding:9px 3px;background:#ffffff1f;border:2px solid transparent;margin:0}#pausado .op.config button.on{background:#267a4d;border-color:#ffd23f}
#rioCarga{position:relative;width:100%;height:62px;border-radius:12px;overflow:hidden;background:linear-gradient(#1f5c2e 0 16px,#8a5a30 16px 40%,#5e3a1c);box-shadow:inset 0 -9px 0 #1f5c2e}
.agua{position:absolute;left:-40px;right:0;top:34px;height:9px;background:radial-gradient(circle at 10px 12px,transparent 9px,#d9b98a88 10px 11px,transparent 12px) 0 0/40px 10px repeat-x;animation:onda 1.4s linear infinite}.agua.b{top:44px;animation-duration:2.3s;opacity:.6}
@keyframes onda{to{transform:translateX(40px)}}@keyframes boia{50%{margin-top:3px;rotate:1.5deg}}
#navio{position:absolute;left:2px;top:6px;width:calc(100% - 92px);transition:transform .45s linear;will-change:transform}#navio svg{display:block;animation:boia 1.3s ease-in-out infinite}
.chegada{position:absolute;right:8px;top:14px;font-style:normal;font-size:24px}
#menu{gap:8px}#menu.cadastro{justify-content:flex-start;padding-top:58px}
#menu .card{max-height:calc(100% - 66px);max-width:340px;position:relative;background:radial-gradient(circle at 12px 12px,#ffe2ae 0 2px,#8a5a20 3px 4px,transparent 5px),radial-gradient(circle at calc(100% - 12px) 12px,#ffe2ae 0 2px,#8a5a20 3px 4px,transparent 5px),radial-gradient(circle at 12px calc(100% - 12px),#ffe2ae 0 2px,#8a5a20 3px 4px,transparent 5px),radial-gradient(circle at calc(100% - 12px) calc(100% - 12px),#ffe2ae 0 2px,#8a5a20 3px 4px,transparent 5px),repeating-linear-gradient(93deg,#00000014 0 2px,transparent 2px 7px),repeating-linear-gradient(0deg,#2e1a0c 0 34px,#3b2313 34px 35px,#2a180c 35px 69px),linear-gradient(#3b2313ee,#24150cf2);border:2px solid #e0aa5e;border-radius:22px;box-shadow:inset 0 1px 0 #ffe2ae66,inset 0 -12px 24px #0008,0 0 0 3px #5a3518,0 14px 34px #000c}
#menu.cadastro .card{max-height:94%}
#passo5 .confTitulo{font-weight:bold;color:#ffd9a0;font-size:13px;margin:10px 0 4px}#passo5 .op.config button{font-size:12px;padding:9px 3px;background:#ffffff1f;border:2px solid transparent;margin:0}#passo5 .op.config button.on{background:#267a4d;border-color:#ffd23f}.descConf{font-size:11px;opacity:.88;margin:4px 2px 8px;line-height:1.35}#perfilAtual{color:#ffd23f}.confAcao{width:100%;margin:2px 0 8px;background:#ffffff1f}.confAcao.on{background:#267a4d;border-color:#ffd23f}
@keyframes entraPasso{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}#passo0.entra,#passo1.entra,#passo2.entra,#passo3.entra,#passo4.entra,#passo5.entra{animation:entraPasso .28s ease-out}
#menu h1{font-family:Georgia,serif;text-shadow:0 2px 0 #000,0 0 6px #00000088;animation:tituloVivo 3.2s ease-in-out infinite}@keyframes tituloVivo{50%{text-shadow:0 2px 0 #000,0 0 16px #ffd23faa}}.autor{font-size:11px;opacity:.8}
#placa{pointer-events:auto;margin:0;flex:none;display:flex;align-items:center;gap:10px;padding:6px 16px;background:linear-gradient(#a5101a,#7d0a12);border:3px solid #ffd23f;border-radius:30px 8px 30px 8px;box-shadow:0 4px 12px #0009;transform-origin:50% -10px;animation:balancoPlaca 4.5s ease-in-out infinite alternate}@keyframes balancoPlaca{from{transform:rotate(-.7deg)}to{transform:rotate(.9deg)}}#placa b{font-size:15px;letter-spacing:1px}#placa small{font-weight:normal;font-size:11px}#placa i{font-style:normal;color:#ffd23f}
#passo0 label{display:block;text-align:left;font-size:12px;margin:8px 2px 3px;color:#ffd9a0}
#passo0 input{width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:2px solid #c8903f;background:#fff8e8;color:#2a1808;font:bold 16px system-ui;user-select:text;-webkit-user-select:text}
.proa{margin:10px auto 2px;width:96%;height:58px;background:linear-gradient(#f4f1e8 0 62%,#d3222a 62% 76%,#23262a 76%);clip-path:polygon(0 0,100% 0,82% 100%,0 100%);display:flex;align-items:flex-start;justify-content:flex-end;padding:8px 42px 0 8px;box-sizing:border-box}
.proa span{color:#a5101a;font:italic 900 17px system-ui;white-space:nowrap;overflow:hidden}
#erroCad{color:#ff9a9a;min-height:17px;margin:2px}#registrar{width:100%;background:#c8781c;font-size:17px}
#total{color:#ffd23f;font-weight:bold;margin:2px}
#mapa{display:block;width:100%;max-height:34vh;background:radial-gradient(#3f7a34,#1d4a24);border-radius:14px;border:2px solid #c8903f;touch-action:manipulation}
#rioM,.leito,.brilho{fill:none;stroke-linecap:round}#rioM{stroke:#c9a268;stroke-width:30}.leito{stroke:#7a5128;stroke-width:22}.brilho{stroke:#e8cfa0;stroke-width:2;stroke-dasharray:6 14;opacity:.7;animation:corre 2.4s linear infinite}
.trilhoFeito{fill:none;stroke:#ffd23f;stroke-width:7;stroke-linecap:round;opacity:.9}
.rioAmazonas{fill:none;stroke:#2f7fa8;stroke-width:27;stroke-linecap:round;opacity:.92}.rioBrilho{fill:none;stroke:#9fd8f2;stroke-width:3;stroke-linecap:round;opacity:.55}.rioTrib{fill:none;stroke:#2f7fa8;stroke-linecap:round;opacity:.9}.rotaJogo{fill:none;stroke:#ffffff;stroke-width:2;stroke-dasharray:3 7;opacity:.4}.rioNome{fill:#dff3ff;font:bold 12px system-ui;paint-order:stroke;stroke:#0b2c3f;stroke-width:3px;opacity:.95}.rioNome.pequeno{font-size:9px}.ilhaNome{fill:#ffe9b8;font-size:9px;font-style:italic;text-anchor:middle;paint-order:stroke;stroke:#2a1808;stroke-width:3px;opacity:.85}.orienta text{fill:#eaf7ff;font:bold 10px system-ui;paint-order:stroke;stroke:#0b2c3f;stroke-width:3px;opacity:.9}.bussola circle{fill:#061a14b8;stroke:#ffd23f;stroke-width:1.5}.bussola text{fill:#ffd23f;font:bold 10px system-ui;text-anchor:middle}
@keyframes corre{to{stroke-dashoffset:-40}}.mato{font-size:17px}
.ondinhas{fill:none;stroke:#ffffff;stroke-width:1;stroke-linecap:round;stroke-dasharray:2 16;opacity:.45;animation:corre2 3.5s linear infinite}@keyframes corre2{to{stroke-dashoffset:72}}
.mato text{animation:boiaMato 3.2s ease-in-out infinite}@keyframes boiaMato{50%{transform:translateY(-1.6px)}}
[data-fase].on .halo{animation:pulsoMapa 2.4s ease-in-out infinite}
body.leve #placa,body.leve #menu h1,body.leve .mato text,body.leve .ondinhas{animation:none}
[data-fase]{cursor:pointer}.toque{fill:transparent}.halo{fill:none;stroke:#ffd23f;stroke-width:2;opacity:0;pointer-events:none}[data-fase].prox .halo{opacity:.95;animation:pulsoMapa 1.5s ease-in-out infinite}[data-fase].on .halo{opacity:.7}@keyframes pulsoMapa{50%{opacity:.3}}[data-fase]:focus{outline:none}[data-fase]:focus .bola{stroke:#fff;stroke-width:5}.bola{fill:#267a4d;stroke:#fff;stroke-width:3}[data-fase].feito .bola{fill:#c8781c}[data-fase].trancado .bola{fill:#555}[data-fase].on .bola{stroke:#ffd23f;stroke-width:5}
[data-fase] text{fill:#fff;text-anchor:middle;font:bold 13px system-ui}[data-fase] .nm{font-size:12px;paint-order:stroke;stroke:#0b1f10;stroke-width:4px}[data-fase].on .nm{fill:#ffd23f}
.mapaNav{display:flex;gap:6px;margin-top:6px}.mapaNav button{flex:1;margin:0;padding:8px 6px;font-size:13px;background:#ffffff1f}.mapaNav button:disabled{opacity:.35}
.bilhete{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;padding:7px 10px;background:#fff3d6;color:#3b2313;border-radius:10px;text-align:left;border-left:6px dashed #c8903f}.bilhete b{display:block;font-size:15px}.bilhete small{font-size:11px}.bilhete .es{color:#c8781c;font-size:15px}.bilhete button{margin:0;flex:none;padding:11px 12px}
#fichaBarco{margin:6px 0 2px;padding:7px 10px;background:#00000040;border:1px solid #ffd23f38;border-radius:12px;text-align:left;box-shadow:inset 0 1px 6px #0009}.fbLinha{display:flex;align-items:center;gap:8px;margin:4px 0;font-size:12px}.fbLinha span{flex:0 0 102px;color:#ffd9a0}.fbLinha i{flex:1;height:9px;border-radius:5px;background:#ffffff22;overflow:hidden}.fbLinha b{display:block;height:100%;width:50%;background:linear-gradient(90deg,#d9a40f,#ffe98a);transition:width .35s ease}.fbLinha em{flex:0 0 76px;font-style:normal;text-align:right;color:#fff}
.timao{display:flex;align-items:center;justify-content:center;gap:14px;margin:2px 0}.timao button{margin:0;padding:10px 14px;background:#ffffff1f}
#roda{width:min(108px,15vh);aspect-ratio:1;touch-action:none;cursor:grab}#roda svg{display:block;width:100%;height:100%;transition:transform .15s}
.dica{font-size:11px!important;color:#ffd9a0}.op.tempo em{display:block;font-style:normal;font-size:19px}.op.zarpar button{padding:11px 3px!important;font-size:15px!important;border:2px solid #ffd23f}
.btn-premium{display:flex;align-items:center;gap:10px;width:100%;margin:8px 0 0;padding:7px 12px;border-radius:12px;border:2px solid #ffe27a;background:linear-gradient(90deg,#8a5a00,#d9a40f 55%,#8a5a00);color:#fff;font-size:16px;font-weight:bold;text-shadow:0 1px 2px #0009;cursor:pointer}.btn-premium img{width:44px;height:44px;border-radius:10px;object-fit:cover;flex:0 0 auto}.btn-premium span{flex:1;text-align:center}
.rodape{display:flex;gap:6px;justify-content:center}.rodape button{flex:1 1 0;min-width:0;margin:6px 0 0;padding:10px 4px;font-size:12px;white-space:nowrap;background:#ffffff1f}.rodape #verconq{font-size:10.5px;white-space:normal;line-height:1.15;padding-left:2px;padding-right:2px;flex:1.3 1 0}#sairJogo{border:2px solid #d3565a}#sairJogo.certeza{background:#d3222a}
#tchau{z-index:15;background:#12100cf2;pointer-events:auto}
.es{color:#ffd23f;font-size:18px;letter-spacing:2px}#total{color:#ffd23f;font-weight:bold;font-size:15px}#verconq,#voltar2{margin-top:8px;padding:8px 14px;font-size:14px;background:#ffffff1f}
#conqs{display:flex;flex-direction:column;gap:6px;text-align:left}.c{display:flex;gap:10px;align-items:center;background:#ffffff14;border-radius:10px;padding:8px;opacity:.6}.c.ok{opacity:1;background:#267a4d}.c span{font-size:22px}.c small{display:block;font-size:11px}
#fim .card{max-height:80vh;overflow:auto;padding:12px 16px}#fim h1{font-size:23px}#fim button{padding:10px 12px;font-size:14px}
.lista button{padding:6px 12px!important}
.seis{display:flex;gap:9px;margin-top:2px}.seis i{font-style:normal;font-size:19px;line-height:1;text-align:center;opacity:.55}.seis i.on{color:#ffd23f;opacity:1}.seis u{display:block;text-decoration:none;font-size:9px;color:#fff}
.c.ok{background:#1d5f3c!important}.c.cheia{border:2px solid #ffd23f}.c{opacity:.8!important}.c.ok{opacity:1!important}#menu .c{padding:5px 8px}
#fogos,#voltaPainel{display:none}
#fim:not(.vit) .so-vit{display:none}
#fim.vit{pointer-events:auto;padding:10px}#fim.vit #fogos{display:block;position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
#fim.vit .card{position:relative;z-index:3;box-sizing:border-box;width:100%;max-width:340px;max-height:calc(100% - 42px);margin-top:42px;padding:20px 12px 6px;background:linear-gradient(#3b2313f2,#24150cf5);border:4px solid #c8903f;border-radius:22px;box-shadow:0 0 0 3px #5a3518,0 8px 28px #000a;animation:atraca .6s cubic-bezier(.2,1.4,.5,1)}
@keyframes atraca{from{transform:translateY(70%);opacity:0}}
.faixa{position:absolute;left:50%;top:4px;transform:translateX(-50%);margin:0;white-space:nowrap;font:900 11px system-ui;letter-spacing:2px;color:#ffd23f}
#fim.vit #tit{margin:0 0 5px;padding:3px 8px;font:bold 19px Georgia,serif;background:linear-gradient(#a5101a,#7d0a12);border:3px solid #ffd23f;border-radius:30px 8px 30px 8px;text-shadow:0 2px 0 #000}
.boias{display:flex;justify-content:center;gap:16px}#fim .boia{width:44px;height:44px;margin:0;padding:0;border-radius:50%;background:radial-gradient(circle,#1c4f6e 0 52%,transparent 54%),conic-gradient(#888 0 45deg,#bbb 0 135deg,#888 0 225deg,#bbb 0 315deg,#888 0);box-shadow:0 3px 6px #000a}
.boia i{font-style:normal;font-size:23px;line-height:1;color:#ffffff80}#fim .boia.ganha{background:radial-gradient(circle,#1c4f6e 0 52%,transparent 54%),conic-gradient(#d3222a 0 45deg,#fff 0 135deg,#d3222a 0 225deg,#fff 0 315deg,#d3222a 0);animation:pula .5s cubic-bezier(.2,1.8,.4,1)}.boia.ganha i{color:#ffd23f}
@keyframes pula{from{transform:scale(.2) rotate(-120deg)}}#fim .boia.balanca{animation:balanca .5s}@keyframes balanca{25%{transform:rotate(-18deg)}60%{transform:rotate(14deg)}}
#dicaBoia,#dicaSelo{margin:3px 0 5px;font-size:11px;color:#ffd9a0;min-height:14px}
#diario{background:#fff3d6;color:#3b2313;border-radius:10px;border-left:6px dashed #c8903f;padding:5px 10px;text-align:left}#diario small{display:block;font-size:10px;opacity:.75}
.ln{display:flex;justify-content:space-between;gap:8px;font-size:12px;line-height:1.35;opacity:0;transform:translateX(-14px);transition:.22s}.ln.v{opacity:1;transform:none}
.ln.soma{border-top:2px dashed #c8903f;margin-top:2px;font-size:16px;font-weight:bold}.ln.acum{font-size:11px}.ln.recorde span:after{content:' 🏆 recorde!';color:#b3101a;font-size:11px}
#carimbos{display:flex;gap:3px;margin-top:6px}#carimbos i{flex:1;min-width:0;font-style:normal;opacity:.5}#carimbos b{display:flex;align-items:center;justify-content:center;margin:auto;width:34px;height:34px;border-radius:50%;border:2px dashed #ffd9a0;font-size:15px;box-sizing:border-box}#carimbos u{display:block;text-decoration:none;font-size:8px;overflow:hidden;white-space:nowrap}
#carimbos .ok{opacity:1}#carimbos .ok b{background:#fff3d6;border:3px double #b3101a;color:#b3101a;transform:rotate(-12deg)}#carimbos .vez{opacity:1;cursor:pointer}#carimbos .vez b{border-color:#ffd23f;animation:chama .8s infinite alternate}#carimbos .novo b{animation:carimba .4s cubic-bezier(.3,1.6,.5,1)}
@keyframes chama{to{transform:scale(1.15);box-shadow:0 0 12px #ffd23f}}@keyframes carimba{from{transform:scale(3) rotate(30deg);opacity:0}}
#fim.vit #extra{margin:3px 0;padding:3px 8px;font-size:10px;line-height:1.3;flex:none;background:#ffffff14;border-radius:8px}body:has(#fim.vit:not([hidden])) #som{top:6px}#fim.vit #extra:empty{display:none}
.festa{display:flex;gap:6px}#fim .festa button{flex:1;margin:2px 0;padding:8px 4px;font-size:13px;background:#ffffff1f}#fim #corda{background:#8a4f22}#corda.puxa{animation:puxa .45s}@keyframes puxa{35%{transform:translateY(8px)}70%{transform:translateY(-3px)}}
#fim.vit #prox{display:block;width:100%;margin:3px 0;padding:9px;background:#c8781c;border:2px solid #ffd23f;font-size:16px}#fim.vit #prox[hidden]{display:none}#fim.vit #repetir,#fim.vit #de_novo{width:calc(50% - 10px);margin:2px;padding:8px}
#fim.vit.espia .card{display:none}#fim.vit.espia #voltaPainel{display:block;position:relative;z-index:3}
#temaNome{margin:2px;font-weight:bold}#temaNome:empty{display:none}
#verTemas{width:100%;margin:6px 0 0;padding:9px;font-size:15px;background:linear-gradient(90deg,#2f5a1c,#5a1f86,#8a5a14);border:2px solid #ffd23f}#verTemas.trancado{background:#ffffff14;border-color:#777;opacity:.85}#verTemas small{font-weight:normal;font-size:11px}
#avisoTema{font-size:11px!important;color:#ffd9a0;margin:4px 0 0!important}
#temas{display:flex;flex-direction:column;gap:6px}#temas .tema{display:flex;align-items:center;gap:8px;text-align:left;margin:0;padding:6px 8px;border:2px solid #ffffff30;background:linear-gradient(90deg,#1d5f3c,#0b2a1c)}
#temas span{font-size:28px}#temas div{flex:1}#temas b{display:block;font-size:14px}#temas small{display:block;font-weight:normal;font-size:11px;opacity:.85}#temas em{font-style:normal;font-size:11px;white-space:nowrap}#temas .on{border-color:#ffd23f;box-shadow:0 0 8px #ffd23f88}
#temas .t-natal{background:linear-gradient(90deg,#a01420,#0f4a28)}#temas .t-zumbi{background:linear-gradient(90deg,#3c5424,#0c140a)}#temas .t-halloween{background:linear-gradient(90deg,#b85408,#2c0c48)}#temas .t-macacos{background:linear-gradient(90deg,#8a6418,#1c3410)}
body.tema-zumbi #menu .card,body.tema-zumbi #fim.vit .card{background:linear-gradient(#1c2a16f2,#0a100af5);border-color:#7d9a4a;box-shadow:0 0 0 3px #2c3a1a,0 0 22px #7dff5a55}
body.tema-halloween #menu .card,body.tema-halloween #fim.vit .card{background:linear-gradient(#34104cf2,#14061ef5);border-color:#f07a10;box-shadow:0 0 0 3px #4a1c6a,0 0 22px #ff8a1e66}
body.tema-macacos #menu .card,body.tema-macacos #fim.vit .card{background:linear-gradient(#4a3a18f2,#1e220cf5);border-color:#d8b04a;box-shadow:0 0 0 3px #3c5018,0 0 22px #ffc21e55}
body.tema-zumbi #placa,body.tema-zumbi #fim.vit #tit{background:linear-gradient(#3f6a1c,#1c300c);border-color:#b8ff7a}
body.tema-halloween #placa,body.tema-halloween #fim.vit #tit{background:linear-gradient(#e86a0a,#8a3000);border-color:#2c0c48}
body.tema-macacos #placa,body.tema-macacos #fim.vit #tit{background:linear-gradient(#8a5a18,#4a2c08);border-color:#ffd27a}
body.tema-zumbi #trilho{background:#1c2a12!important}body.tema-halloween #trilho{background:#2c0c48!important}body.tema-macacos #trilho{background:#4a4a14!important}
#carregando.f-natal{background-image:linear-gradient(#000b,#0000 18%),url(data:image/jpeg;base64,__FOTO_natal__)}
body.tema-natal #menu .card,body.tema-natal #fim.vit .card{background:linear-gradient(#6a0f18f2,#10301ef5);border-color:#ffd23f;box-shadow:0 0 0 3px #1d6b34,0 0 24px #ffd23f66}
body.tema-natal #placa,body.tema-natal #fim.vit #tit{background:linear-gradient(#1d7a3c,#0d4222);border-color:#ffd23f}body.tema-natal #trilho{background:#10301e!important}
body.tema-natal #prologo{background:radial-gradient(#6a0f18f0,#0c0610fa)}body.tema-natal{--titulo:'Berkshire Swash'}body.tema-natal #relato{border-left-color:#ffd23f}
#carregando.f-zumbi{background-image:linear-gradient(#000b,#0000 18%),url(data:image/jpeg;base64,__FOTO_zumbi__)}#carregando.f-halloween{background-image:linear-gradient(#000b,#0000 18%),url(data:image/jpeg;base64,__FOTO_halloween__)}#carregando.f-macacos{background-image:linear-gradient(#000b,#0000 18%),url(data:image/jpeg;base64,__FOTO_macacos__)}
#linhaT{display:flex;gap:6px;align-items:stretch}#linhaT #verTemas{flex:1;width:auto}#linhaT #verPro{flex:0 0 auto;margin:6px 0 0;padding:6px 12px;font-size:13px;background:#ffffff1f}
#prologo{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;justify-content:center;gap:16px;padding:24px;box-sizing:border-box;text-align:center;background:radial-gradient(#3a2408f0,#050302fa);pointer-events:auto}#prologo[hidden]{display:none}
#relato{margin:2px 0 6px!important;padding:5px 9px;font:italic 12px/1.3 Georgia,serif;color:#ffe9c0;background:#000a;border-left:3px solid #ff5a3a;border-radius:6px;text-align:left}
#prologo{justify-content:safe center;overflow-y:auto}body.tema-original #prologo{background:radial-gradient(#0d3a2cf0,#030b12fa)}body.tema-zumbi #prologo{background:radial-gradient(#1d3010f0,#030602fa)}body.tema-halloween #prologo{background:radial-gradient(#3a0c48f0,#0a0210fa)}
#falas p{margin:6px 0;font:italic 16px Georgia,serif;color:#ffe0a0;animation:fala 1.2s both}#falas p:last-child{color:#fff}@keyframes fala{from{opacity:0;transform:translateY(12px)}}
#pularPro{align-self:center;background:#8a4a14;border:2px solid #ffd27a}
/* letras */
__FONTES__
:root{--titulo:'Lilita One'}body{--titulo:'Lilita One'}body.tema-zumbi{--titulo:'Eater'}body.tema-halloween{--titulo:'Creepster'}body.tema-natal{--titulo:'Berkshire Swash'}body.tema-macacos{--titulo:'Rye'}
body,body button,body input,body p,body small,#mapa text{font-family:Fredoka,system-ui,sans-serif!important}
body h1,body h1 small,#placa b,.faixa,#carregando>b,#menu p.t,#embarcar,#jogar,#prox,#segue,#registrar,.zarpar button,#portoNome,#pts,#pct,#marcha,#soma,.proa span,#temas b,#temaNome,#aviso,#verTemas,#mapa .n{font-family:var(--titulo),Fredoka,sans-serif!important;font-weight:400!important;letter-spacing:.5px}
body h1{letter-spacing:1px}body.tema-zumbi h1,body.tema-zumbi #menu h1{font-size:22px!important}body.tema-zumbi #placa b,body.tema-zumbi #portoNome,body.tema-zumbi #temaNome,body.tema-zumbi #prox,body.tema-zumbi #embarcar{font-size:14px!important}body.tema-macacos h1,body.tema-macacos #menu h1{font-size:20px!important}body.tema-halloween #menu h1{font-size:28px!important}
body.tema-zumbi #menu .card,body.tema-zumbi #menu .card button{line-height:1.12}body.tema-zumbi #menu h1{font-size:19px!important;margin:2px 0!important}body.tema-zumbi #temaNome{font-size:11px!important;margin:1px 0!important}body.tema-zumbi #verTemas{padding-top:8px;padding-bottom:8px}body.tema-zumbi #bilhete{padding-top:5px;padding-bottom:5px}
#falas p{font-family:var(--titulo),Georgia,serif!important;font-style:normal!important}body.tema-macacos #falas p{font-size:15px}
</style>
<style id="cine-v11">
/* ==========================================================================
   RIO BRAVO AMAZÔNICO 1.0 — camada cinematográfica (v1.1)
   Fim de tarde dourado, vidro fumê, madeira e corda. Só estilo: nada aqui
   mexe na estrutura da tela nem no tamanho dos textos de cada tema.
   ========================================================================== */
:root{
  --ouro:#ffd23f;--ouro2:#ffb03a;--ouro3:#fff2c4;
  --verde:#0b2b22;--verde2:#123f31;--agua:#1c5f6b;
  --texto:#f6f1e2;--texto2:#cfe3d8;
  --sombra:0 22px 70px rgba(0,0,0,.62);
  --vidro:linear-gradient(180deg,rgba(12,34,28,.86),rgba(4,14,12,.92));
  --borda:1px solid rgba(255,210,140,.26);
  --rc:22px;
}
body.tema-zumbi{--ouro:#d6e86a;--ouro2:#a8c94a;--verde:#101a10;--verde2:#1c2a18}
body.tema-halloween{--ouro:#ffb84d;--ouro2:#ff8a2b;--verde:#1a1024;--verde2:#2a1738}
body.tema-macacos{--ouro:#ffd98a;--ouro2:#e0a94a;--verde:#14231a;--verde2:#22351f}
body.tema-natal{--ouro:#ffe08a;--ouro2:#ff5f5f;--verde:#0d2018;--verde2:#123a2a}

/* ---------- a foto do rio ganha um respiro de cinema ---------- */
body{background:#0a1512;color:var(--texto)}
#carregando{background-color:#0a1512}
#carregando>b{letter-spacing:1.5px;text-shadow:0 3px 0 rgba(0,0,0,.45),0 0 34px rgba(255,190,90,.45);animation:cineSobe .9s cubic-bezier(.2,.8,.2,1) both}
#carregando span{letter-spacing:.3px;text-shadow:0 2px 10px rgba(0,0,0,.8)}
#carregando .base{box-shadow:var(--sombra),inset 0 1px 0 rgba(255,255,255,.14);border:1px solid rgba(255,214,140,.22)}
#carregando i{box-shadow:inset 0 1px 3px rgba(0,0,0,.6)}
#carregando i b{background:linear-gradient(90deg,var(--ouro2),var(--ouro),var(--ouro3));box-shadow:0 0 14px rgba(255,190,80,.7)}
#carregando::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:0;
  background:radial-gradient(120% 90% at 50% 0%,rgba(255,180,90,.18),transparent 55%),radial-gradient(100% 80% at 50% 100%,rgba(0,0,0,.55),transparent 60%)}
@keyframes cineSobe{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}

/* ---------- vidro fumê: placas, cartões e bilhetes ---------- */
.card,#menu .card,#pausado .card,#fim .card,#placa,.bilhete,.base,#temas .tema,.lista button,.mapaNav button{
  background:var(--vidro);border:var(--borda);border-radius:var(--rc);
  box-shadow:var(--sombra),inset 0 1px 0 rgba(255,255,255,.13),inset 0 -1px 0 rgba(0,0,0,.5);
  backdrop-filter:blur(12px) saturate(1.14);-webkit-backdrop-filter:blur(12px) saturate(1.14)}
#menu .card,#pausado .card,#fim .card{position:relative;overflow:hidden}
#menu .card::after,#pausado .card::after,#fim .card::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(115deg,rgba(255,255,255,.1),transparent 32%,transparent 68%,rgba(255,190,90,.08));opacity:.9}
#menu .card::before,#pausado .card::before,#fim .card::before{content:"";position:absolute;left:12%;right:12%;top:0;height:1px;
  background:linear-gradient(90deg,transparent,rgba(255,214,140,.75),transparent)}

/* ---------- títulos ---------- */
#menu h1,#fim h1,h1{color:var(--ouro);text-shadow:0 2px 0 rgba(0,0,0,.5),0 0 30px rgba(255,180,80,.38)}
#menu h1{letter-spacing:1.2px;
  background:linear-gradient(100deg,var(--ouro) 0%,var(--ouro3) 28%,var(--ouro) 46%,var(--ouro2) 72%,var(--ouro) 100%);
  background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 rgba(0,0,0,.5)) drop-shadow(0 0 22px rgba(255,180,80,.35));
  animation:cineBrilho 9s linear infinite;text-shadow:none}
@keyframes cineBrilho{from{background-position:0% 50%}to{background-position:250% 50%}}
body.leve #menu h1{animation:none;color:var(--ouro);-webkit-text-fill-color:currentColor;background:none}
#menu p.t,.confTitulo,#pausado .confTitulo{color:var(--ouro3);letter-spacing:.6px;text-shadow:0 2px 8px rgba(0,0,0,.7)}
#menu p,#pausado p{color:var(--texto2)}
#menu .autor,.card .autor{color:rgba(207,227,216,.72);letter-spacing:.4px}

/* ---------- botões: madeira e ouro, com profundidade ---------- */
body button{position:relative;border:1px solid rgba(0,0,0,.45)!important;border-radius:14px;
  background:linear-gradient(180deg,#2f8f5b,#1d6a42 58%,#155335);color:#fff;font-weight:700;
  text-shadow:0 1px 0 rgba(0,0,0,.45);box-shadow:0 3px 0 #0e3a24,0 8px 18px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.25);
  transition:transform .12s ease,box-shadow .12s ease,filter .18s ease;min-height:44px}
body button:active{transform:translateY(2px);box-shadow:0 1px 0 #0e3a24,0 4px 10px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.2)}
body button:hover{filter:brightness(1.07)}
body button:focus-visible{outline:2px solid var(--ouro);outline-offset:2px}
#jogar,#embarcar,.zarpar button,.bilhete button,#prox,#segue,#repetir,#de_novo,#registrar{
  background:linear-gradient(180deg,#ffd95a,#ffb32e 55%,#e1891a)!important;color:#231502!important;
  text-shadow:0 1px 0 rgba(255,255,255,.35)!important;border-color:rgba(120,70,0,.55)!important;
  box-shadow:0 3px 0 #a5600d,0 10px 22px rgba(255,150,30,.28),inset 0 1px 0 rgba(255,255,255,.6)!important}
#jogar{font-size:20px;letter-spacing:.6px}
#verTemas,#verconq,#verAjustes,#sairJogo,.rodape button{background:linear-gradient(180deg,#1d5a6b,#123f4d 60%,#0d303a)!important;
  box-shadow:0 3px 0 #08222a,0 8px 16px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.2)!important}
#som,#btPausa{border-radius:12px!important;background:rgba(6,20,16,.7)!important;border:1px solid rgba(255,214,140,.32)!important;
  box-shadow:0 6px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12)!important}
.op button,.op.config button,.timao button{background:linear-gradient(180deg,rgba(28,80,62,.95),rgba(14,48,38,.95))!important;
  box-shadow:0 2px 0 rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.14)!important;border:1px solid rgba(255,255,255,.08)!important}
.op button.on,.op.config button.on{background:linear-gradient(180deg,#ffe27a,#ffb43a 60%,#e08f14)!important;color:#241503!important;
  text-shadow:0 1px 0 rgba(255,255,255,.4)!important;box-shadow:0 2px 0 #96590a,0 0 22px rgba(255,180,60,.45),inset 0 1px 0 rgba(255,255,255,.55)!important}
.op button.trancado{filter:grayscale(.7) brightness(.75)}

/* ---------- a placa de madeira do comandante ---------- */
#placa{background:
  repeating-linear-gradient(92deg,rgba(255,255,255,.035) 0 2px,transparent 2px 9px),
  linear-gradient(180deg,#8a5a2f,#6d4322 55%,#4b2c14)!important;
  border:1px solid rgba(255,214,140,.4)!important;border-radius:16px!important;
  box-shadow:0 14px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,225,170,.3),inset 0 -2px 6px rgba(0,0,0,.5)!important}
#placa b{color:var(--ouro3);text-shadow:0 2px 0 rgba(0,0,0,.55)}
#placa i{color:var(--ouro)}

/* ---------- mapa do Baixo Amazonas ---------- */
#mapa{border-radius:18px;background:radial-gradient(120% 100% at 50% 0%,rgba(12,40,48,.55),rgba(4,14,16,.6));
  box-shadow:inset 0 0 60px rgba(0,0,0,.55),0 10px 30px rgba(0,0,0,.4);border:1px solid rgba(255,214,140,.16);padding:2px}
#mapa .rioAmazonas{filter:drop-shadow(0 0 6px rgba(120,220,255,.55))}
#mapa text{filter:drop-shadow(0 1px 2px rgba(0,0,0,.9))}
#mapa [data-fase] .bola{filter:drop-shadow(0 2px 4px rgba(0,0,0,.7))}
#mapa [data-fase].prox .bola{stroke:var(--ouro);stroke-width:4}
.mapaNav button{font-size:12px;padding:10px 12px;background:linear-gradient(180deg,rgba(18,60,72,.95),rgba(9,34,42,.95))!important}

/* ---------- seleção de tema / embarcação ---------- */
#temas .tema{transition:transform .16s ease,box-shadow .16s ease,border-color .16s ease}
#temas .tema.on{transform:translateY(-2px);border-color:rgba(255,214,140,.85)!important;
  box-shadow:0 16px 34px rgba(0,0,0,.55),0 0 0 1px rgba(255,214,140,.5),0 0 28px rgba(255,180,60,.3)!important}

/* ---------- passos do menu entram com suavidade ---------- */
#passo0:not([hidden]),#passo1:not([hidden]),#passo2:not([hidden]),#passo3:not([hidden]),#passo4:not([hidden]),#passo5:not([hidden]){
  animation:cinePasso .34s cubic-bezier(.2,.8,.2,1) both}
@keyframes cinePasso{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

/* ---------- grau cinematográfico sobre a cena 3D ---------- */
#grade{position:fixed;inset:0;pointer-events:none;z-index:1;
  background:
    radial-gradient(118% 90% at 50% 46%,rgba(0,0,0,0) 44%,rgba(4,10,10,.30) 80%,rgba(2,6,7,.52) 100%),
    linear-gradient(180deg,rgba(255,186,104,.11),rgba(255,150,60,0) 17%),
    linear-gradient(0deg,rgba(8,30,28,.24),rgba(8,30,28,0) 19%)}
#grade::after{content:"";position:absolute;inset:0;opacity:.5;
  background:radial-gradient(72% 46% at 50% 6%,rgba(255,204,140,.20),rgba(255,204,140,0) 72%)}
body.leve #grade{background:radial-gradient(120% 90% at 50% 46%,transparent 52%,rgba(3,8,8,.4) 100%)}
body.leve #grade::after{display:none}

/* a interface fica sempre acima do grau */
.tela,#hud,#som,#btPausa,#analogico,#acel,#aviso,#pausado,#fim,#prologo,#menu,#equil,#falas{position:relative;z-index:3}
#aviso,#prologo,#pausado,#fim{z-index:6}

/* ---------- telemóvel: mais respiro nos toques ---------- */
@media (max-width:480px){
  .card,#menu .card{padding:16px 15px!important;border-radius:20px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
  #menu .card::after{display:none}
  body button{min-height:46px}
  .op button,.op.config button{padding:12px 10px}
  #menu .card{max-width:94vw}
  .bilhete{gap:8px}
}
/* ---------- respeitar quem pediu menos animação ---------- */
@media (prefers-reduced-motion:reduce){
  #passo0:not([hidden]),#passo1:not([hidden]),#passo2:not([hidden]),#passo3:not([hidden]),#passo4:not([hidden]),#passo5:not([hidden]),#carregando>b{animation:none}
  body button{transition:none}
  #temas .tema.on{transform:none}
}
body.leve .card,body.leve #menu .card,body.leve .bilhete,body.leve #placa{backdrop-filter:none;-webkit-backdrop-filter:none}
</style>

<style id="cine-v11-ui">
/* ==========================================================================
   INTERFACE DE JOGO (v1.1) — o HUD, os controles, a chegada e a história
   no mesmo vidro-e-ouro do menu. Só estilo: nenhuma medida que o JS controla
   (transform do manete, da boia e do barquinho) é tocada aqui.
   ========================================================================== */
/* ---------- HUD do topo ---------- */
#hud{background:linear-gradient(180deg,rgba(10,32,26,.82),rgba(4,14,12,.9));border:1px solid rgba(255,214,140,.22);
  border-radius:18px;padding:11px 15px 13px;box-shadow:0 14px 34px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12);
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#hud::before{content:"";position:absolute;left:14%;right:14%;top:0;height:1px;border-radius:1px;
  background:linear-gradient(90deg,transparent,rgba(255,214,140,.7),transparent)}
#hud div.l{font-variant-numeric:tabular-nums;letter-spacing:.4px}
#pts{background:linear-gradient(180deg,#fff2c4,#ffd23f 55%,#f0a72a);-webkit-background-clip:text;background-clip:text;
  color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 0 rgba(0,0,0,.55))}
#vidas{color:#ff8b8b;text-shadow:0 1px 0 rgba(0,0,0,.6),0 0 16px rgba(255,80,80,.35)}
#trilho{border-radius:11px;box-shadow:inset 0 2px 8px rgba(0,0,0,.65),0 1px 0 rgba(255,255,255,.1);border:1px solid rgba(0,0,0,.4)}
#barra{background:linear-gradient(90deg,rgba(255,255,255,0),#ffe9a8 70%,#fff);box-shadow:0 0 12px rgba(255,225,150,.8)}
#viajante svg{filter:drop-shadow(0 2px 4px rgba(0,0,0,.7))}
.rota{font-variant-numeric:tabular-nums;color:#e9f3ec}
.rota b{color:var(--ouro3);text-shadow:0 1px 0 rgba(0,0,0,.6)}

/* ---------- leme analógico: cara de roda de madeira ---------- */
#analogBase{background:
  radial-gradient(circle at 50% 32%,rgba(255,255,255,.16),rgba(6,20,16,.9) 70%),
  repeating-conic-gradient(from 0deg,rgba(255,214,140,.06) 0deg 12deg,transparent 12deg 30deg);
  border:2px solid rgba(255,214,140,.5);
  box-shadow:inset 0 3px 14px rgba(0,0,0,.7),0 0 0 4px rgba(0,0,0,.32),0 8px 22px rgba(0,0,0,.5),0 0 26px rgba(255,180,60,.14)}
#analogBase::before{background:linear-gradient(90deg,rgba(255,214,140,.1),rgba(255,214,140,.55),rgba(255,214,140,.1));height:2px}
#analogBase::after{border-color:rgba(255,214,140,.28)}
#analogManete{background:radial-gradient(circle at 42% 32%,#fff6d8,#ffcf4d 46%,#c9821a 100%);
  border:2px solid rgba(120,70,0,.55);box-shadow:0 3px 10px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.8),0 0 18px rgba(255,190,70,.45)}
#analogico span{color:var(--ouro3);letter-spacing:2px;text-shadow:0 1px 3px rgba(0,0,0,.8)}

/* ---------- acelerador ---------- */
#acel{background:linear-gradient(180deg,rgba(10,32,26,.86),rgba(4,14,12,.92));border:1px solid rgba(255,214,140,.24);
  border-radius:20px;box-shadow:0 14px 30px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12)}
#trilha{box-shadow:inset 0 2px 8px rgba(0,0,0,.7);border:1px solid rgba(0,0,0,.45)}
#manete{background:linear-gradient(180deg,#fffdf4,#e9dfc6);border:2px solid #ffd23f;
  box-shadow:0 3px 8px rgba(0,0,0,.65),inset 0 1px 0 #fff,0 0 14px rgba(255,190,70,.4)}
#velBarra{background:rgba(255,255,255,.14);box-shadow:inset 0 1px 3px rgba(0,0,0,.6)}
#velFill{background:linear-gradient(90deg,#5ce07a,#b6ff6a);box-shadow:0 0 10px rgba(140,255,120,.7)}
#marcha{color:var(--ouro3);letter-spacing:1px;text-shadow:0 1px 2px rgba(0,0,0,.7)}
#kmh{font-variant-numeric:tabular-nums;color:#eaf7ee;text-shadow:0 1px 2px rgba(0,0,0,.7)}

/* ---------- recado do rio (toast) ---------- */
#aviso{background:linear-gradient(180deg,#ffe083,#ffc23c 55%,#e79a1c);color:#241502;
  border:1px solid rgba(120,70,0,.5);border-radius:14px;padding:11px 14px;letter-spacing:.3px;
  box-shadow:0 12px 26px rgba(0,0,0,.5),0 0 26px rgba(255,180,60,.28),inset 0 1px 0 rgba(255,255,255,.6);
  text-shadow:0 1px 0 rgba(255,255,255,.35)}

/* ---------- história: prólogo, final e falas ---------- */
#prologo,#falas{background:linear-gradient(180deg,rgba(8,26,22,.92),rgba(3,12,10,.96));
  border:1px solid rgba(255,214,140,.26);border-radius:22px;
  box-shadow:0 26px 70px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
#falas p{color:#f3ecda;line-height:1.45;text-shadow:0 1px 2px rgba(0,0,0,.7)}
#falas p:first-of-type::first-letter{font-size:1.9em;line-height:.9;color:var(--ouro);padding-right:2px}
#prologo button,#falas button{background:linear-gradient(180deg,#ffd95a,#ffb32e 55%,#e1891a)!important;color:#231502!important;
  text-shadow:0 1px 0 rgba(255,255,255,.35)!important;border-color:rgba(120,70,0,.55)!important;
  box-shadow:0 3px 0 #a5600d,0 10px 22px rgba(255,150,30,.28),inset 0 1px 0 rgba(255,255,255,.6)!important}

/* ---------- chegada: festa de porto ---------- */
#fim .card{background:linear-gradient(180deg,rgba(10,30,24,.9),rgba(4,14,12,.95))}
#fim.vit .card{box-shadow:0 26px 70px rgba(0,0,0,.66),0 0 0 1px rgba(255,214,140,.5),0 0 60px rgba(255,170,50,.28),inset 0 1px 0 rgba(255,255,255,.16)}
#fim h1,#fim.vit #tit{color:var(--ouro3);text-shadow:0 3px 0 rgba(0,0,0,.5),0 0 32px rgba(255,180,70,.5)}
#fim .boia{background:linear-gradient(180deg,#ffe27a,#ffb43a 60%,#e08f14)!important;color:#241503!important;
  border:1px solid rgba(120,70,0,.5)!important;box-shadow:0 8px 20px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.6)!important}
#fim .boia.ganha{box-shadow:0 0 0 2px rgba(255,240,180,.8),0 0 26px rgba(255,200,80,.6),inset 0 1px 0 rgba(255,255,255,.7)!important}
#fim:not(.vit) h1,#fim:not(.vit) #tit{color:#ffb0a0;text-shadow:0 3px 0 rgba(0,0,0,.5),0 0 26px rgba(255,80,60,.4)}

/* ---------- equilíbrio (Impossível) ---------- */
#equil{background:linear-gradient(180deg,rgba(10,32,26,.86),rgba(4,14,12,.92));
  border:1px solid rgba(255,214,140,.3);border-radius:14px;box-shadow:0 12px 26px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.14)}

/* ---------- conquistas / listas ---------- */
.lista button{background:linear-gradient(180deg,rgba(20,58,46,.95),rgba(9,30,24,.95))!important}
.lista button.on{background:linear-gradient(180deg,#ffe27a,#ffb43a 60%,#e08f14)!important;color:#241503!important;
  text-shadow:0 1px 0 rgba(255,255,255,.4)!important}
#conqs .card,#carimbos .card{backdrop-filter:blur(10px)}

/* ---------- telas pequenas: HUD mais enxuto e controles maiores ---------- */
@media (max-width:480px){
  #hud{padding:9px 12px 11px;border-radius:16px}
  #analogBase{width:120px;height:120px}
  #acel{width:74px}
  #aviso{top:150px;font-size:14px}
}
body.leve #hud,body.leve #acel,body.leve #prologo,body.leve #falas{backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:0 10px 22px rgba(0,0,0,.5)}
body.leve #pts{filter:none}
/* navegador antigo sem recorte de texto: o título ficaria INVISÍVEL (transparente).
   Aqui ele volta a ser dourado sólido — foi um dos motivos de "menu não apareceu". */
@supports not ((background-clip:text) or (-webkit-background-clip:text)){
  #menu h1,#pts{color:var(--ouro3)!important;-webkit-text-fill-color:var(--ouro3)!important;background:none!important}
}
/* BUG: as telas usam .tela{pointer-events:none} e só os .card devolvem o toque.
   Botões que ficam FORA do cartão (▲ Voltar ao painel, placa do comandante)
   herdavam "none" e não respondiam ao toque — no fim de fase isso travava o jogo. */
#fim button,#menu button,#pausado button,#tchau button,#voltaPainel,#placa{pointer-events:auto}
/* ==========================================================================
   BUG DO "SÓ APARECE O BARCO": uma regra antiga de z-index
   (.tela,#hud,...,#menu,...{position:relative}) anulava o position:fixed das
   telas porque #menu tem especificidade de ID. Com isso o MENU e o HUD saíam
   do lugar fixo e iam para o fluxo do documento — e o <canvas> 3D, que é o
   primeiro elemento do body e ocupa a tela inteira, empurrava tudo para baixo
   da dobra (com body{overflow:hidden}, sem nem poder rolar).
   Aqui cada camada volta ao lugar, na última folha de estilo (vence a cascata).
   ========================================================================== */
body>canvas{position:fixed;inset:0;z-index:0}                 /* cena 3D: sempre no fundo */
#menu,#fim,#pausado,#tchau,#prologo{position:fixed;inset:0}   /* telas inteiras */
#hud,#som,#btPausa,#acel,#analogico,#aviso{position:fixed}    /* HUD e controles */
#equil,#falas{position:relative}                              /* vivem dentro de outra camada */
</style>
</head><body><script>try{var t=localStorage.getItem('parintins-tema');if(/^(original|zumbi|halloween|macacos|natal)$/.test(t))document.body.classList.add('tema-'+t)}catch(e){}</script>
<div id="grade" aria-hidden="true"></div>
<div id="hud" hidden><div class="l"><span id="pts"></span><span id="vidas"></span></div><div id="trilho"><div class="ondas"></div><div id="barra"></div><em>⚓</em><div id="viajante"><svg viewBox="0 0 60 42" width="38"><path d="M4 30h52l-7 10H11z" fill="#fff"/><path class="boi" d="M5 33h49l-2 3H8z"/><path d="M13 20h32v10H13z" fill="#f4f1e8"/><path class="boi" d="M11 18h36v3H11zM24 3h5v7h-5z"/><path d="M19 11h20v7H19z" fill="#fff"/><path class="boi" d="M17 9h24v3H17z"/><path d="M16 23h4v4h-4zM24 23h4v4h-4zM32 23h4v4h-4zM22 13h3v3h-3zM29 13h3v3h-3z" fill="#1c3a52"/></svg></div></div><div class="rota"><span id="de"></span><b id="pct">0%</b><span id="para"></span></div><div id="equil" hidden><div id="onda"></div><div id="regua"><i id="ponteiro"></i></div></div></div>
<button id="som"></button>
<div id="aviso" hidden></div>
<button id="btPausa" hidden aria-label="Pausar"><i></i><i></i></button>
<div id="pausado" class="tela" hidden><div class="card"><h1>⏸ Pausado</h1><p>O rio está esperando você.</p><p class="confTitulo">Qualidade gráfica</p><div class="op config" id="qualidade"><button data-q="auto">Auto</button><button data-q="alta">Alta</button><button data-q="media">Média</button><button data-q="leve">Leve</button></div><p class="descConf descQualidade"></p><p class="confTitulo">Modo turbo</p><div class="op config"><button data-turbo="1">Ligado</button><button data-turbo="0">Desligado</button></div><p class="descConf">Liga de uma vez os truques de desempenho: árvore distante vira cartão pintado, névoa mais curta, sombra leve e reflexo da água mais espaçado. A qualidade escolhida acima continua valendo perto de você.</p><p class="confTitulo">Sensibilidade do leme</p><div class="op config" id="sensibilidade"><button data-s="suave">Suave</button><button data-s="normal">Normal</button><button data-s="rapida">Rápida</button></div><p class="confTitulo">Analógico na tela</p><div class="op config"><button data-v="1">Ligado</button><button data-v="0">Desligado</button></div><button id="segue">▶ Continuar</button> <button id="paraMenu">☰ Menu</button></div></div>
<div id="analogico" hidden><div id="analogBase" tabindex="0" role="slider" aria-label="Analógico do leme" aria-valuemin="-1" aria-valuemax="1" aria-valuenow="0"><i id="analogManete"></i></div><span>LEME</span></div>
<div id="acel" hidden><b id="marcha"></b><div id="trilha"><i id="risco"></i><i id="manete"></i></div><div id="velBarra" aria-hidden="true"><i id="velFill"></i></div><span id="kmh"></span></div>
<div id="menu" class="tela">
<button id="placa" hidden><b id="placaNome"></b><small id="placaDono"></small><i>✎</i></button>
<div class="card"><h1>Rio Bravo Amazônico</h1><div class="autor">Criado por Rayney da Silva Nascimento · versão&nbsp;1.0</div>
<div id="passo0" hidden><p class="t">📜 Registro da embarcação</p>
<label for="inDono">Nome do comandante (dono)</label><input id="inDono" maxlength="20" autocomplete="off" placeholder="Seu nome">
<label for="inBarco">Nome da embarcação</label><input id="inBarco" maxlength="18" autocomplete="off" placeholder="Ex.: Pérola do Rio">
<div class="proa"><span id="prevNome"></span></div><p id="erroCad"></p><button id="registrar">⚓ Registrar e navegar</button></div>
<div id="passo1"><p id="temaNome"></p><p id="total"></p>
<svg id="mapa" viewBox="0 0 320 300" role="img" aria-label="Mapa do Baixo Amazonas com os municípios do jogo">
<path id="rotaJogo" d="M281 116L142 69L198 150L39 268L286 27L71 185" fill="none" stroke="none"/>
<g class="riosGeo">
 <path class="rioAmazonas" d="M-6 134C70 116 130 142 200 128S296 116 326 126"/>
 <path class="rioBrilho" d="M-6 134C70 116 130 142 200 128S296 116 326 126"/>
 <path class="rioTrib" stroke-width="13" d="M208 130C182 150 148 166 104 179S36 198 -6 208"/>
 <path class="rioTrib" stroke-width="10" d="M82 180C68 214 52 240 39 268C32 282 30 292 28 306"/>
 <path class="rioTrib" stroke-width="8" d="M236 -6C258 16 276 24 286 36C294 62 288 94 283 120"/>
</g>
<use href="#rotaJogo" class="rotaJogo"/><use href="#rotaJogo" id="trilhoFeito" class="trilhoFeito"/><use href="#rotaJogo" class="ondinhas"/>
<g class="nomesGeo">
 <text class="rioNome" x="116" y="103" transform="rotate(-3 116 103)">RIO AMAZONAS</text>
 <text class="rioNome pequeno" x="100" y="158" transform="rotate(-12 100 158)">Paraná do Ramos</text>
 <text class="rioNome pequeno" x="64" y="234">Rio Maués-Açu</text>
 <text class="rioNome pequeno" x="232" y="28" transform="rotate(57 232 28)">Rio Nhamundá</text>
 <text class="ilhaNome" x="205" y="132">Ilha Tupinambarana</text>
</g>
<g class="orienta"><text x="6" y="94">◀ Manaus</text><text x="314" y="94" text-anchor="end">Pará · oceano ▶</text></g>
<g class="mato"><text x="26" y="56">🌳</text><text x="88" y="36">🌴</text><text x="168" y="244">🌳</text><text x="236" y="252">🌴</text><text x="300" y="202">🌳</text><text x="182" y="126">🐬</text><text x="58" y="146">🐊</text><text x="262" y="176">🌴</text></g>
<g data-fase="0"></g><g data-fase="1"></g><g data-fase="2"></g><g data-fase="3"></g><g data-fase="4"></g><g data-fase="5"></g>
<g id="barquinho"><g transform="translate(-19 -15) scale(.64)"><path d="M4 30h52l-7 10H11z" fill="#fff"/><path d="M5 33h49l-2 3H8z" fill="#d3222a"/><path d="M13 20h32v10H13z" fill="#f4f1e8"/><path d="M11 18h36v3H11z" fill="#d3222a"/><path d="M19 11h20v7H19z" fill="#fff"/><path d="M17 9h24v3H17z" fill="#0f55c9"/><path d="M24 3h5v7h-5z" fill="#d3222a"/><g fill="#1c3a52"><path d="M16 23h4v4h-4zM24 23h4v4h-4zM32 23h4v4h-4zM22 13h3v3h-3zM29 13h3v3h-3z"/></g></g></g>
<g class="bussola"><circle cx="294" cy="270" r="16"/><text x="294" y="266">↑</text><text x="294" y="279">N</text></g>
</svg>
<div class="mapaNav"><button id="mapaAntes" aria-label="Porto anterior">◀ Porto anterior</button><button id="mapaDepois" aria-label="Próximo porto">Próximo porto ▶</button></div>
<div class="bilhete"><div><b id="portoNome"></b><small id="portoInfo"></small></div><button id="embarcar">Embarcar ▶</button></div>
<div id="linhaT"><button id="verTemas"></button><button id="verPro">📜 Prólogo</button></div><p id="avisoTema" hidden></p>
__BTN_PREMIUM__<div class="rodape"><button id="verconq"></button><button id="verAjustes">⚙ Ajustes</button><button id="sairJogo">🚪 Sair do jogo</button></div></div>
<div id="passo4" hidden><p class="t">🎭 Temas</p><div id="temas"></div><button id="voltar3">◀ Voltar ao mapa</button></div>
<div id="passo3" hidden><p class="t">📖 Diário de bordo</p><div id="conqs"></div><button id="voltar2">◀ Voltar ao mapa</button></div>
<div id="passo5" hidden><p class="t">⚙ Ajustes</p><p class="confTitulo">Qualidade gráfica <span id="perfilAtual"></span></p><div class="op config" id="qualidadeMenu"><button data-q="auto">Auto</button><button data-q="alta">Alta</button><button data-q="media">Média</button><button data-q="leve">Leve</button></div><p class="descConf descQualidade"></p><p class="confTitulo">Modo turbo</p><div class="op config"><button data-turbo="1">Ligado</button><button data-turbo="0">Desligado</button></div><p class="descConf">Liga de uma vez os truques de desempenho: árvore distante vira cartão pintado, névoa mais curta, sombra leve e reflexo da água mais espaçado. A qualidade escolhida acima continua valendo perto de você.</p><p class="confTitulo">Sensibilidade do leme</p><div class="op config"><button data-s="suave">Suave</button><button data-s="normal">Normal</button><button data-s="rapida">Rápida</button></div><p class="confTitulo">Analógico na tela</p><div class="op config"><button data-v="1">Ligado</button><button data-v="0">Desligado</button></div><p class="confTitulo">Som</p><button id="somMenu" class="confAcao">🔊 Som ligado</button><button id="voltar5">◀ Voltar ao mapa</button></div>
<div id="passo2" hidden><p id="destino"></p>
<div class="timao"><button id="antes" aria-label="Embarcação anterior">◀</button><div id="roda"><svg viewBox="0 0 120 120"><g transform="rotate(0 60 60)"><path d="M57 14h6v34h-6z" fill="#a8672f"/><rect x="55" y="1" width="10" height="17" rx="5" fill="#c98a47"/></g><g transform="rotate(45 60 60)"><path d="M57 14h6v34h-6z" fill="#a8672f"/><rect x="55" y="1" width="10" height="17" rx="5" fill="#c98a47"/></g><g transform="rotate(90 60 60)"><path d="M57 14h6v34h-6z" fill="#a8672f"/><rect x="55" y="1" width="10" height="17" rx="5" fill="#c98a47"/></g><g transform="rotate(135 60 60)"><path d="M57 14h6v34h-6z" fill="#a8672f"/><rect x="55" y="1" width="10" height="17" rx="5" fill="#c98a47"/></g><g transform="rotate(180 60 60)"><path d="M57 14h6v34h-6z" fill="#a8672f"/><rect x="55" y="1" width="10" height="17" rx="5" fill="#c98a47"/></g><g transform="rotate(225 60 60)"><path d="M57 14h6v34h-6z" fill="#a8672f"/><rect x="55" y="1" width="10" height="17" rx="5" fill="#c98a47"/></g><g transform="rotate(270 60 60)"><path d="M57 14h6v34h-6z" fill="#a8672f"/><rect x="55" y="1" width="10" height="17" rx="5" fill="#c98a47"/></g><g transform="rotate(315 60 60)"><path d="M57 14h6v34h-6z" fill="#a8672f"/><rect x="55" y="1" width="10" height="17" rx="5" fill="#c98a47"/></g><circle cx="60" cy="60" r="40" fill="none" stroke="#8a4f22" stroke-width="11"/><circle cx="60" cy="60" r="40" fill="none" stroke="#e0b060" stroke-width="2"/><circle cx="60" cy="60" r="15" fill="#e0b060" stroke="#8a4f22" stroke-width="4"/></svg></div><button id="depois" aria-label="Próxima embarcação">▶</button></div>
<p class="dica">Gire o leme: <b id="leme"></b></p>
<div class="op"><button data-barco="lancha">Lancha</button><button data-barco="barco">Barco</button><button data-barco="navio">Navio</button><button data-barco="tema" id="btnTema" hidden>🚢 Tema</button></div>
<div id="fichaBarco"><div class="fbLinha"><span>🚀 Velocidade</span><i><b id="fbVel"></b></i><em id="fbVelTxt"></em></div><div class="fbLinha"><span>🧭 Giro</span><i><b id="fbGiro"></b></i><em id="fbGiroTxt"></em></div><div class="fbLinha"><span>🛡 Casco/vidas</span><i><b id="fbCasco"></b></i><em id="fbCascoTxt"></em></div></div>
<p class="t">Como está o rio?</p><div class="op tempo"><button data-dif="facil"><em>☀️</em>Fácil ×1</button><button data-dif="medio"><em>⛅</em>Médio ×1,5</button><button data-dif="dificil"><em>⛈️</em>Difícil ×2,5</button></div><div class="op" style="margin-top:5px"><button data-dif="impossivel">Impossível</button></div>
<p id="info"></p><p class="t">Zarpar com qual boi?</p><div class="op zarpar"><button id="g">♥ Garantido</button><button id="c">★ Caprichoso</button></div>
<p id="rec"></p><button id="voltar">◀ Voltar ao mapa</button></div>
</div></div>
<div id="fim" class="tela" hidden><canvas id="fogos"></canvas><button id="voltaPainel">▲ Voltar ao painel</button><div class="card"><p class="faixa so-vit">⚓ FASE CONCLUÍDA ⚓</p><h1 id="tit"></h1><div class="so-vit"><div class="boias"><button class="boia" aria-label="Estrela 1"><i>☆</i></button><button class="boia" aria-label="Estrela 2"><i>☆</i></button><button class="boia" aria-label="Estrela 3"><i>☆</i></button></div><p id="dicaBoia"></p></div><div id="res"></div><div class="so-vit"><div id="carimbos"></div><p id="dicaSelo"></p></div><p id="extra"></p><div class="festa so-vit"><button id="corda">📯 Puxar o apito</button><button id="espiar">👀 Ver a festa</button></div><button id="prox">Próxima fase ▶</button> <button id="repetir">Jogar de novo</button> <button id="de_novo">Menu</button> <button id="sair" hidden>☰ Menu</button></div></div>
<div id="prologo" hidden><div id="falas"></div><button id="pularPro">Pular ▶</button></div>
<div id="tchau" class="tela" hidden><div class="card"><h1>⚓</h1><p id="tchauNome"></p><p>Você já pode fechar esta janela.</p><button id="voltei">◀ Voltar ao jogo</button></div></div>
<div id="carregando"><b>Rio Bravo Amazônico</b><div class="base"><div id="rioCarga"><div class="agua"></div><div class="agua b"></div><em class="chegada">⚓</em><div id="navio" style="transform:translateX(3%)"><svg viewBox="0 0 60 42" width="62"><path d="M4 30h52l-7 10H11z" fill="#fff"/><path d="M5 33h49l-2 3H8z" fill="#d3222a"/><path d="M13 20h32v10H13z" fill="#f4f1e8"/><path d="M11 18h36v3H11z" fill="#d3222a"/><path d="M19 11h20v7H19z" fill="#fff"/><path d="M17 9h24v3H17z" fill="#0f55c9"/><path d="M24 3h5v7h-5z" fill="#d3222a"/><g fill="#1c3a52"><path d="M16 23h4v4h-4zM24 23h4v4h-4zM32 23h4v4h-4zM22 13h3v3h-3zM29 13h3v3h-3z"/></g></svg></div></div><span>Preparando o rio…</span><button id="jogar" hidden>▶ Toque para jogar</button><small>Arte criada com inteligência artificial · build __BUILD__</small></div></div>
<script>try{var t=localStorage.getItem("parintins-tema");if(t)document.getElementById("carregando").classList.add("f-"+t)}catch(e){}</script>
<script>/* dá tempo de desenhar a tela de abertura antes de montar a floresta */
/* se algo falhar, a tela de abertura explica em vez de girar para sempre */
function falhou(){var c=document.getElementById("carregando");if(!c)return;c.querySelector("#rioCarga").style.display="none";c.querySelector("span").innerHTML="Não foi possível abrir o jogo aqui.<br>Este visualizador ou aparelho não liberou os gráficos 3D.<br>Abra o arquivo no Chrome ou instale o APK."}
addEventListener("error",falhou);setTimeout(function(){var c=document.querySelector("#carregando span");if(c&&c.textContent==="Preparando o rio…")c.textContent="Ainda preparando… em alguns aparelhos demora um pouco."},9000);
function vai(){setTimeout(function(){''' + js.replace('</script', '<\\/script') + '},60)} /* as letras precisam estar prontas antes de desenhar as placas */ try{Promise.all(["Lilita One","Creepster","Eater","Rye","Berkshire Swash","Fredoka"].map(function(f){return document.fonts.load("20px \'"+f+"\'")})).then(vai,vai)}catch(e){vai()}</script></body></html>'
import base64
fontes = ''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f'{root}/src/fontes/{a}-latin-{p}-normal.woff2','rb').read()).decode()}) format('woff2')}}" for n,a,p,w in [('Lilita One','lilita-one',400,400),('Creepster','creepster',400,400),('Eater','eater',400,400),('Rye','rye',400,400),('Berkshire Swash','berkshire-swash',400,400),('Fredoka','fredoka',500,'100 599'),('Fredoka','fredoka',700,'600 900')])
html = html.replace('__FONTES__', '/* Fontes sob SIL Open Font License 1.1 (https://scripts.sil.org/OFL): Lilita One (c) 2011 Juan Montoreano; Creepster (c) 2011 Font Diner, Inc; Eater (c) 2011 Vernon Adams; Rye (c) 2012 Sorkin Type Co; Berkshire Swash (c) 2012 Brian J. Bonislawsky (Astigmatic); Fredoka (c) 2016 The Fredoka Project Authors */' + fontes)
_img = base64.b64encode(open(f'{root}/src/premium.jpg', 'rb').read()).decode()
html = html.replace('__BTN_PREMIUM__', f'<button id="btnPremium" class="btn-premium"><img src="data:image/jpeg;base64,{_img}" alt="Ícone do app Rio Bravo Premium"><span>Versão Premium apenas R$5,00</span></button>')
for t in ['original','zumbi','halloween','macacos','natal']:
    html = html.replace(f'__FOTO_{t}__', base64.b64encode(open(f'{root}/src/carregamento-{t}.jpg', 'rb').read()).decode())
# ---- tela de abertura à prova de falhas: troca o bloco antigo pelo novo ----
_ab = open(f'{root}/src/abertura.js', encoding='utf-8').read().replace(
    '/*__BUNDLE__*/', js.replace('</script', '<\\/script'))
_i = html.index('<script>/* dá tempo de desenhar')
_j = html.index('</script></body></html>', _i) + len('</script>')
html = html[:_i] + '<script>' + _ab + '</script>' + html[_j:]
# marca da build: aparece na tela de abertura, para conferir se o navegador
# está entregando a versão nova ou uma cópia guardada em cache
import datetime, subprocess as _sp
try:
    _hash = _sp.check_output(['git', '-C', root, 'rev-parse', '--short', 'HEAD'], text=True).strip()
except Exception:
    _hash = '???'
html = html.replace('__BUILD__', datetime.datetime.now().strftime('%d/%m %H:%M') + ' · ' + _hash)
open(f'{root}/rio-bravo-amazonico-v1.0.html', 'w').write(html)
print(len(html) // 1024, 'KB')
