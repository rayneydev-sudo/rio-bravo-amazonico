/* Tela de abertura — agora à prova de falhas.
   Antes: qualquer erro (ou WebGL bloqueado/aparelho sem 3D) deixava o jogo
   "girando para sempre" e o menu nunca aparecia. Agora ela explica o motivo,
   mostra o detalhe técnico e oferece "Tentar de novo"; há também um relógio de
   segurança para o caso de o aparelho só ser muito lento. */
window.__erros = [];
function dica(t) { var s = document.querySelector('#carregando span'); if (s) s.innerHTML = t; }
function botaoRetry() {
  var c = document.getElementById('carregando');
  if (!c || document.getElementById('tentarDeNovo')) return;
  var b = document.createElement('button');
  b.id = 'tentarDeNovo'; b.type = 'button'; b.textContent = '↻ Tentar de novo';
  b.style.cssText = 'margin:16px auto 0;padding:12px 24px;border-radius:14px;border:0;font:700 16px system-ui,sans-serif;' +
    'background:linear-gradient(180deg,#ffe27a,#ffb43a);color:#241503;box-shadow:0 8px 20px #000a;cursor:pointer';
  b.onclick = function () { try { location.reload(); } catch (e) {} };
  c.appendChild(b);
}
function falhou(e) {
  window.__erros.push(String((e && (e.stack || e.message)) || e || 'erro'));
  var c = document.getElementById('carregando');
  if (!c || window.__jaFalhou) return;
  window.__jaFalhou = 1;
  var r = document.getElementById('rioCarga'); if (r) r.style.display = 'none';
  dica('Não foi possível abrir o jogo aqui.<br>Este navegador ou aparelho não liberou os gráficos 3D.<br>' +
    'Abra no Chrome atualizado, no Firefox ou instale o APK.');
  botaoRetry();
  var d = String((e && (e.stack || e.message)) || e || '').split('\n')[0].slice(0, 150);
  if (d && !document.getElementById('detalheErro')) {
    var x = document.createElement('small');
    x.id = 'detalheErro';
    x.style.cssText = 'display:block;margin-top:12px;opacity:.6;font-size:10px;line-height:1.35';
    x.textContent = d; c.appendChild(x);
  }
}
/* o laço do jogo avisa aqui quando recupera de um erro sem travar */
window.erroJogo = function (e) {
  window.__erros.push(String((e && (e.stack || e.message)) || e));
  var c = document.getElementById('carregando');
  if (c && !c.classList.contains('foi')) falhou(e);
};
addEventListener('error', function (ev) { falhou(ev && (ev.error || ev.message)); });
addEventListener('unhandledrejection', function (ev) { window.__erros.push('promessa: ' + String(ev && ev.reason)); });
setTimeout(function () {
  var c = document.querySelector('#carregando span');
  if (c && /Preparando/.test(c.textContent)) c.textContent = 'Ainda preparando… em aparelhos mais simples demora um pouco.';
}, 9000);
setTimeout(function () {
  var j = document.getElementById('jogar'), c = document.getElementById('carregando');
  if (!c || (j && !j.hidden) || window.__jaFalhou) return; /* não apaga a explicação de um erro */
  dica('Está demorando mais que o normal.<br>Se o botão Jogar não aparecer, toque em tentar de novo.');
  botaoRetry();
}, 25000);
window.__vai = 0;
/* as letras precisam estar prontas antes de desenhar as placas — mas se a
   fonte travar (WebView antiga), o jogo abre assim mesmo depois de 2,5 s */
function vai() { if (window.__vai) return; window.__vai = 1; setTimeout(function () {
/*__BUNDLE__*/
}, 60); }
try {
  Promise.all(['Lilita One', 'Creepster', 'Eater', 'Rye', 'Berkshire Swash', 'Fredoka'].map(function (f) {
    return document.fonts.load("20px '" + f + "'");
  })).then(vai, vai);
  setTimeout(vai, 2500);
} catch (e) { vai(); }
