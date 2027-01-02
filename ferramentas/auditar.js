/* Auditoria: clica em TUDO no jogo e reporta qualquer erro.
   Uso: node ferramentas/auditar.js [arquivo.html]
   Captura window.onerror, unhandledrejection e erros de rAF/callbacks. */
const fs = require('fs'), path = require('path');
const raiz = path.dirname(__dirname);
const ARQ = process.argv[2] || path.join(raiz, 'rio-bravo-amazonico-v1.0.html');
const {JSDOM, VirtualConsole} = require(path.join(raiz, '.cache/harness/node_modules/jsdom'));

const {criarGL, criar2D} = require('./fake-gl');

const html = fs.readFileSync(ARQ, 'utf8');
const erros = [];
const vc = new VirtualConsole();
/* limitação do jsdom (não do jogo): abrir outra página / reload */
const IGNORAR = /navigation to another Document|Not implemented/i;
vc.on('jsdomError', e => { const m = String(e.stack || e.message || e); if (!IGNORAR.test(m)) erros.push('jsdomError: ' + m); });
vc.on('error', (...a) => erros.push('console.error: ' + a.join(' ').slice(0, 200)));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'https://x.local/',
  beforeParse(w) {
    global.__W = w;
    w.HTMLCanvasElement.prototype.getContext = function (t) {
      if (/webgl|experimental-webgl/.test(t)) return this.__gl || (this.__gl = criarGL(this));
      return this.__2d || (this.__2d = criar2D(this));
      return this.__2d;
    };
    const SP = w.SVGElement.prototype; SP.getTotalLength = () => 800; SP.getPointAtLength = l => ({x: l / 8, y: l / 8});
    w.onerror = (m, s, l, c, e) => { erros.push('window.onerror: ' + (e && e.stack ? e.stack.split('\n').slice(0,2).join(' | ') : m) + ' @' + l + ':' + c); };
    w.addEventListener('unhandledrejection', e => erros.push('promise: ' + e.reason));
    const AC = class { constructor(){this.currentTime=0;this.sampleRate=22050;this.state='running';this.destination={connect(){}}}
      createGain(){return {connect:d=>d,disconnect(){},gain:{value:1,setValueAtTime(){},setTargetAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}}}
      createAnalyser(){return {fftSize:1024,frequencyBinCount:512,connect:d=>d,disconnect(){},getFloatTimeDomainData(a){a.fill(0)}}}
      createDynamicsCompressor(){return {connect:d=>d,disconnect(){},threshold:{value:0},knee:{value:0},ratio:{value:0},attack:{value:0},release:{value:0}}}
      createBufferSource(){return {connect:d=>d,disconnect(){},start(){},stop(){},buffer:null,loop:false,playbackRate:{value:1,setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}}}
      createOscillator(){return {connect:d=>d,disconnect(){},start(){},stop(){},type:'sine',frequency:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}}}
      createBiquadFilter(){return {connect:d=>d,disconnect(){},type:'lowpass',frequency:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}},Q:{value:1}}}
      createBuffer(c,n,s){const d=new Float32Array(n);return {length:n,duration:n/s,sampleRate:s,numberOfChannels:c,getChannelData:()=>d,copyToChannel(){}}}
      resume(){return Promise.resolve()} suspend(){return Promise.resolve()} close(){return Promise.resolve()} addEventListener(){} };
    w.AudioContext = AC; w.webkitAudioContext = AC;
    w.navigator.vibrate = () => true;
    try {
      w.localStorage.setItem('parintins-progresso', JSON.stringify({
        total: 900, estrelas: [3, 3, 3, 3, 3, 3],
        marcas: { tucuxi: true, boto: true, temporal: [0, 1, 2, 3, 4, 5] },
        boisFase: {}, temasZerados: ['original'], ultimo: 0, coletadas: 400, visitados: [0, 1, 2, 3, 4, 5]
      }));
      w.localStorage.setItem('parintins-visitados', JSON.stringify([0, 1, 2, 3, 4, 5]));
    } catch (e) {}
  } });
const w = dom.window, doc = w.document;
const espera = ms => new Promise(r => setTimeout(r, ms));
const clicar = (el, rotulo) => { if (!el) return erros.push('elemento ausente: ' + rotulo);
  try { el.click(); } catch (e) { erros.push('clique em ' + rotulo + ': ' + e.message); } };

(async () => {
  const T = () => w.teste || {};
  const est = () => (T().state || T().getState || '?');
  const clique = async (id, rotulo) => {
    const el = doc.getElementById(id);
    if (!el) { erros.push('elemento ausente: #' + id); return false; }
    if (el.hidden) return false;
    try { el.click(); } catch (e) { erros.push('clique #' + id + ': ' + e.message); return false; }
    await espera(220); return true;
  };
  const cliques = async (sel, rotulo) => {
    const bs = [...doc.querySelectorAll(sel)]; let n = 0;
    for (const b of bs) { try { b.click(); n++; } catch (e) { erros.push('clique ' + rotulo + ': ' + e.message); } await espera(160); }
    return n;
  };
  let t = 0; while (t < 60000) { const b = doc.getElementById('jogar'); if (b && !b.hidden) break; await espera(250); t += 250; }
  const pronto = !!(doc.getElementById('jogar') && !doc.getElementById('jogar').hidden);
  console.log('1) tela de abertura liberou:', pronto, 'em', (t / 1000).toFixed(1) + 's');
  if (!pronto) { erros.push('TRAVOU NA TELA DE ABERTURA (botão Jogar nunca apareceu)'); }

  console.log('2) entrando no menu…');
  await clique('jogar', 'jogar');
  await espera(900);
  const carregando = doc.getElementById('carregando');
  console.log('   tela de abertura saiu:', !carregando || carregando.classList.contains('foi'));
  if (carregando && !carregando.classList.contains('foi')) erros.push('a tela de abertura não saiu depois de clicar em Jogar');
  await clique('pularPro', 'pularPro');
  await clique('segue', 'segue');
  await espera(400);
  const visivel = id => { const e = doc.getElementById(id); return !!e && !e.hidden; };
  console.log('   menu aberto? passo0/passo1 =', visivel('passo0'), '/', visivel('passo1'));

  console.log('3) mapa: fases, antes/depois, embarcar…');
  console.log('   fases clicadas:', await cliques('button[data-fase]', 'fase'));
  await clique('mapaDepois', 'mapaDepois'); await clique('mapaAntes', 'mapaAntes');
  await clique('embarcar', 'embarcar');
  await espera(300);

  console.log('4) barcos, dificuldade, som…');
  console.log('   barcos/dif:', await cliques('[data-barco]', 'barco'), '/', await cliques('[data-dif]', 'dif'));
  await clique('somMenu', 'somMenu'); await clique('verPro', 'verPro'); await clique('voltar', 'voltar');

  console.log('5) temas: abre a lista e troca TODOS (reconstrói a cena)…');
  const vt = doc.getElementById('verTemas');
  if (vt && !vt.hidden) { vt.click(); await espera(500); }
  const temas = [...doc.querySelectorAll('#temas [data-tema]')].map(b => b.dataset.tema);
  console.log('   temas disponíveis:', temas.join(', ') || 'NENHUM (lista não montou)');
  if (!temas.length) erros.push('lista de temas não montou (passo 4 vazio)');
  for (const k of temas) {
    const b = doc.querySelector('#temas [data-tema="' + k + '"]');
    if (!b) continue;
    try { b.click(); } catch (e) { erros.push('clique tema ' + k + ': ' + e.message); }
    await espera(1400);
    console.log('   tema', k, '->', est(), '· audio:', JSON.stringify((T().audio && T().audio()) || {}));
  }
  await clique('voltar3', 'voltar3');
  await clique('voltar2', 'voltar2');

  console.log('6) ajustes: qualidade, sensibilidade, virar…');
  if (doc.getElementById('verAjustes') && !doc.getElementById('verAjustes').hidden) { doc.getElementById('verAjustes').click(); await espera(300); }
  console.log('   q/s/v:', await cliques('[data-q]', 'qualidade'), '/', await cliques('[data-s]', 'sensibilidade'), '/', await cliques('[data-v]', 'virar'));
  await clique('voltar5', 'voltar5');

  console.log('7) conquistas, pro, placa, história…');
  await clique('verconq', 'verconq'); await clique('voltar', 'voltar');
  await clique('registrar', 'registrar'); await clique('placa', 'placa'); await clique('espiar', 'espiar');
  await clique('antes', 'antes'); await clique('depois', 'depois'); await clique('corda', 'corda');

  console.log('8) zarpa e joga alguns segundos…');
  await clique('g', 'g');
  await espera(1500);
  console.log('   estado:', est());
  const cv = doc.querySelector('canvas');
  for (let i = 0; i < 12; i++) {
    for (const tipo of ['pointerdown', 'pointermove', 'pointerup']) {
      try { cv.dispatchEvent(new w.PointerEvent(tipo, {bubbles: true, clientX: 60 + i * 20, clientY: 400, pointerId: 1})); } catch (e) { erros.push('toque ' + tipo + ': ' + e.message); }
    }
    await espera(120);
  }
  for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'p', 'Escape']) {
    for (const tp of ['keydown', 'keyup']) try { w.dispatchEvent(new w.KeyboardEvent(tp, {key: k, bubbles: true})); } catch (e) { erros.push('tecla ' + k + ': ' + e.message); }
  }
  const base = doc.getElementById('analogBase');
  if (base) { try { base.dispatchEvent(new w.PointerEvent('pointerdown', {bubbles: true, clientX: 60, clientY: 600, pointerId: 9})); base.dispatchEvent(new w.PointerEvent('pointermove', {bubbles: true, clientX: 90, clientY: 600, pointerId: 9})); } catch (e) { erros.push('leme: ' + e.message); } }

  console.log('9) pausa, diagnóstico, vitória, derrota, próxima fase…');
  await clique('btPausa', 'btPausa'); await espera(300);
  const pa = doc.getElementById('pausado');
  console.log('   pausa abriu:', !!pa && !pa.hidden);
  if (pa && !pa.hidden) { const c = pa.querySelector('button'); if (c) { c.click(); await espera(400); } }
  const tenta = (nome, fn) => { try { fn && fn(); } catch (e) { erros.push(nome + ': ' + e.message); } };
  tenta('perder', () => T().perder && T().perder()); await espera(700);
  await clique('repetir', 'repetir'); await espera(600);
  tenta('chegar', () => T().chegar && T().chegar()); await espera(1400);
  await clique('prox', 'prox'); await espera(800);
  await clique('de_novo', 'de_novo'); await espera(500);
  await clique('sair', 'sair'); await espera(400);
  await clique('paraMenu', 'paraMenu'); await espera(400);
  await clique('voltaPainel', 'voltaPainel'); await espera(400);
  await clique('sairJogo', 'sairJogo'); await espera(400);
  await clique('voltei', 'voltei'); await espera(400);

  console.log('10) troca de tema no menu e volta a jogar…');
  for (const k of (temas.length ? temas : [])) {
    const vt2 = doc.getElementById('verTemas');
    if (vt2 && !vt2.hidden) { vt2.click(); await espera(400); }
    const b = doc.querySelector('#temas [data-tema="' + k + '"]');
    if (b) { try { b.click(); } catch (e) { erros.push('tema2 ' + k + ': ' + e.message); } await espera(1200); }
    const v3 = doc.getElementById('voltar3'); if (v3 && !v3.hidden) { v3.click(); await espera(200); }
    const v2b = doc.getElementById('voltar2'); if (v2b && !v2b.hidden) { v2b.click(); await espera(200); }
    await clique('g', 'g'); await espera(900);
  }

  console.log('\n11) diagnóstico final:', JSON.stringify((T().desempenho && T().desempenho()) || {}), JSON.stringify((T().grafico && T().grafico()) || {}));
  const internos = (w.__erros || []).slice(0, 8).map(e => 'erro interno: ' + String(e).split('\n')[0]);
  internos.forEach(e => erros.push(e));
  const uniq = [...new Set(erros)];
  console.log('\n--- RESULTADO ---');
  if (!uniq.length) console.log('✓ nenhum erro em toda a varredura');
  else { console.log(`✗ ${uniq.length} problema(s):`); uniq.slice(0, 30).forEach(e => console.log('  •', e.slice(0, 240))); }
  process.exit(uniq.length ? 1 : 0);
})();
