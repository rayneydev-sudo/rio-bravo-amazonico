/* Roda o jogo de verdade sem navegador: jsdom + WebGL falso + AudioContext falso.
   Serve para caçar erro de execução (o que a validação estática não pega).

   Uso:
     npm install --prefix .cache/harness jsdom
     node ferramentas/teste-headless.js [arquivo.html] [--longo]
*/
const fs = require('fs'), path = require('path');
const raiz = path.dirname(__dirname);
const ARQ = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(raiz, 'rio-bravo-amazonico-v1.0.html');
const LONGO = process.argv.includes('--longo');
let JSDOM;
try { ({JSDOM, VirtualConsole} = require(path.join(raiz, '.cache/harness/node_modules/jsdom'))); }
catch (e) { console.error('Falta o jsdom: npm install --prefix .cache/harness jsdom'); process.exit(2); }

const {criarGL, criar2D} = require('./fake-gl'); /* WebGL e 2D falsos (compartilhados) */

const html = fs.readFileSync(ARQ, 'utf8');
const erros = [], avisos = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => erros.push('jsdomError: ' + (e.message || e)));
vc.on('error', (...a) => erros.push('console.error: ' + a.join(' ')));
vc.on('warn', (...a) => avisos.push('warn: ' + a.join(' ')));

const dom = new JSDOM(html, {
  runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  url: 'https://exemplo.local/',
  beforeParse(w) {
    w.HTMLCanvasElement.prototype.getContext = function (tipo) {
      if (/webgl|experimental-webgl/.test(tipo)) return this.__gl || (this.__gl = criarGL(this));
      return this.__2d || (this.__2d = criar2D(this));
    };
    const SP = w.SVGElement.prototype;
    SP.getTotalLength = () => 1000;
    SP.getPointAtLength = l => ({x: l / 10, y: l / 10});
    SP.getBBox = () => ({x: 0, y: 0, width: 100, height: 100});
    if (w.SVGGeometryElement) w.SVGGeometryElement.prototype.getTotalLength = SP.getTotalLength;
    let acs = 0;
    class FakeAC {
      constructor() { this.currentTime = 0; this.sampleRate = 22050; this.state = 'running'; this.destination = {connect() {}, disconnect() {}}; acs++; }
      createGain() { return {connect: d => d, disconnect() {}, gain: {value: 1, setValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}}}; }
      createAnalyser() { return {fftSize: 1024, frequencyBinCount: 512, connect: d => d, disconnect() {}, getFloatTimeDomainData(a) { a.fill(0); }}; }
      createDynamicsCompressor() { return {connect: d => d, disconnect() {}, threshold: {value: 0}, knee: {value: 0}, ratio: {value: 0}, attack: {value: 0}, release: {value: 0}}; }
      createBufferSource() { return {connect: d => d, disconnect() {}, start() {}, stop() {}, buffer: null, loop: false, playbackRate: {value: 1, setValueAtTime() {}, setTargetAtTime() {}}}; }
      createOscillator() { return {connect: d => d, disconnect() {}, start() {}, stop() {}, type: 'sine', frequency: {value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}}}; }
      createBiquadFilter() { return {connect: d => d, disconnect() {}, type: 'lowpass', frequency: {value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}}, Q: {value: 1}}; }
      createBuffer(ch, size, sr) { const d = new Float32Array(size); return {length: size, duration: size / sr, sampleRate: sr, numberOfChannels: ch, getChannelData: () => d, copyToChannel() {}}; }
      resume() { this.state = 'running'; return Promise.resolve(); }
      suspend() { this.state = 'suspended'; return Promise.resolve(); }
      close() { return Promise.resolve(); }
      addEventListener() {}
    }
    w.AudioContext = FakeAC; w.webkitAudioContext = FakeAC;
    w.__acs = () => acs;
    w.navigator.vibrate = () => true;
  },
});

const w = dom.window;
const espera = ms => new Promise(r => setTimeout(r, ms));
const diag = (nome, fn) => { try { return fn(); } catch (e) { erros.push(nome + ': ' + e.message); } };

(async () => {
  // espera a tela de carregamento liberar o botão (até 90 s)
  let t = 0;
  while (t < 90000) {
    const b = w.document.getElementById('jogar');
    if (b && !b.hidden) break;
    await espera(500); t += 500;
  }
  const bt = w.document.getElementById('jogar');
  console.log('carregou:', !!bt && !bt.hidden, '· em', (t / 1000).toFixed(1) + 's');
  w.document.dispatchEvent(new w.PointerEvent('pointerdown', {bubbles: true}));
  await espera(400);
  console.log('AudioContext criado:', w.__acs());
  const teste = w.teste || {};
  console.log('gráfico:', JSON.stringify(diag('teste.grafico', () => teste.grafico && teste.grafico())));
  console.log('desempenho:', JSON.stringify(diag('teste.desempenho', () => teste.desempenho && teste.desempenho())));
  console.log('áudio:', JSON.stringify(diag('teste.audio', () => teste.audio && teste.audio())));

  if (bt) bt.click();
  await espera(1200);
  const zarpa = w.document.querySelector('.zarpar button') || w.document.getElementById('zarpar');
  if (zarpa) zarpa.click();
  await espera(2500);
  console.log('em viagem:', teste.state, '· motor:', JSON.stringify(diag('teste.motor', () => teste.motor)));
  console.log('áudio em viagem:', JSON.stringify(diag('teste.audio', () => teste.audio && teste.audio())));

  for (const q of ['leve', 'alta', 'media', 'auto']) {
    const b = w.document.querySelector('[data-q="' + q + '"]');
    if (b) { b.click(); await espera(400); }
    console.log('  qualidade', q, '->', JSON.stringify(diag('teste.desempenho', () => teste.desempenho && teste.desempenho())));
  }

  if (LONGO) {
    diag('chegar', () => teste.chegar());
    await espera(2000);
    console.log('vitória:', teste.state, '· áudio:', JSON.stringify(diag('teste.audio', () => teste.audio && teste.audio())));
    diag('perder', () => teste.perder());
    await espera(1000);
    console.log('derrota:', teste.state);
    const pm = w.document.getElementById('paraMenu');
    if (pm) { pm.click(); await espera(800); }
    console.log('menu:', teste.state, '· áudio:', JSON.stringify(diag('teste.audio', () => teste.audio && teste.audio())));
    const tb = w.document.getElementById('verTemas') || w.document.getElementById('btnTema');
    if (tb) { tb.click(); await espera(1200); console.log('troca de tema ok:', teste.state); }
  }

  console.log('\n--- RESULTADO ---');
  if (erros.length) { console.log('ERROS (' + erros.length + '):'); erros.slice(0, 20).forEach(e => console.log(' ✗', e)); }
  else console.log('✓ nenhum erro de execução capturado');
  if (avisos.length) console.log('(' + avisos.length + ' avisos de console ignorados)');
  process.exit(erros.length ? 1 : 0);
})();
