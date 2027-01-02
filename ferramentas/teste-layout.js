/* Teste de LAYOUT: o jsdom não desenha, mas calcula a cascata do CSS.
   Foi assim que se descobriu o bug do "só aparece o barco": o #menu e o HUD
   estavam em position:relative (por causa de uma regra de z-index) e caíam
   para baixo do <canvas> 3D, fora da tela.

   Uso: node ferramentas/teste-layout.js [arquivo.html] */
const fs = require('fs'), path = require('path');
const raiz = path.dirname(__dirname);
const ARQ = process.argv[2] || path.join(raiz, 'rio-bravo-amazonico-v1.0.html');
const {JSDOM, VirtualConsole} = require(path.join(raiz, '.cache/harness/node_modules/jsdom'));
const {criarGL, criar2D} = require('./fake-gl');
const espera = ms => new Promise(r => setTimeout(r, ms));

/* o que cada elemento precisa ser para a interface caber na tela */
const ESPERADO = {
  menu: 'fixed', fim: 'fixed', pausado: 'fixed', tchau: 'fixed', prologo: 'fixed',
  hud: 'fixed', acel: 'fixed', analogico: 'fixed', som: 'fixed', btPausa: 'fixed',
  aviso: 'fixed', grade: 'fixed', carregando: 'fixed', equilibrador: 'fixed',
  equil: 'relative', falas: 'relative',
};
let falhas = 0;
const dom = new JSDOM(fs.readFileSync(ARQ, 'utf8'), {runScripts: 'dangerously', pretendToBeVisual: true,
  virtualConsole: new VirtualConsole(), url: 'https://x.local/',
  beforeParse(w) {
    w.HTMLCanvasElement.prototype.getContext = function (t) {
      if (/webgl|experimental-webgl/.test(t)) return this.__gl || (this.__gl = criarGL(this));
      return this.__2d || (this.__2d = criar2D(this));
    };
    const SP = w.SVGElement.prototype;
    SP.getTotalLength = () => 1000; SP.getPointAtLength = l => ({x: l / 10, y: l / 10});
    w.navigator.vibrate = () => true;
    w.AudioContext = w.webkitAudioContext = class {
      constructor() { this.currentTime = 0; this.sampleRate = 22050; this.state = 'running'; this.destination = {connect() {}}; }
      createGain() { return {connect: d => d, disconnect() {}, gain: {value: 1, setValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}}}; }
      createAnalyser() { return {connect: d => d, disconnect() {}, fftSize: 1024, frequencyBinCount: 512, getFloatTimeDomainData(a) { a.fill(0); }}; }
      createDynamicsCompressor() { return {connect: d => d, disconnect() {}, threshold: {value: 0}, knee: {value: 0}, ratio: {value: 0}, attack: {value: 0}, release: {value: 0}}; }
      createBufferSource() { return {connect: d => d, disconnect() {}, start() {}, stop() {}, buffer: null, loop: false, playbackRate: {value: 1, setValueAtTime() {}, setTargetAtTime() {}}}; }
      createOscillator() { return {connect: d => d, disconnect() {}, start() {}, stop() {}, type: 'sine', frequency: {value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}}}; }
      createBiquadFilter() { return {connect: d => d, disconnect() {}, type: 'lowpass', frequency: {value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}}, Q: {value: 1}}; }
      createBuffer(c, n, s) { const d = new Float32Array(n); return {length: n, duration: n / s, sampleRate: s, numberOfChannels: c, getChannelData: () => d}; }
      resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); } addEventListener() {}
    };
  }});
const w = dom.window, doc = w.document;
const pos = el => { try { return w.getComputedStyle(el).position; } catch (e) { return '?'; } };
const z = el => { try { return parseInt(w.getComputedStyle(el).zIndex, 10); } catch (e) { return NaN; } };

(async () => {
  const tela = doc.getElementById('carregando');
  let t = 0; while (t < 40000) { const b = doc.getElementById('jogar'); if (b && !b.hidden) break; await espera(250); t += 250; }
  const cv = doc.querySelector('canvas');
  console.log('canvas 3D:', cv ? pos(cv) + ' / z=' + z(cv) : 'AUSENTE');
  if (!cv || pos(cv) !== 'fixed') { console.log('  ✗ o canvas 3D precisa ficar fixo no fundo, senão empurra a interface'); falhas++; }
  if (cv && z(cv) > 0) { console.log('  ✗ o canvas 3D precisa z-index 0 (ficar atrás de tudo)'); falhas++; }

  for (const [id, esperado] of Object.entries(ESPERADO)) {
    const el = doc.getElementById(id);
    if (!el) { if (id !== 'equilibrador') { console.log(`  ✗ #${id} não existe`); falhas++; } continue; }
    const p = pos(el);
    const ok = p === esperado;
    console.log(`  ${ok ? '✓' : '✗'} #${id.padEnd(12)} position=${p} (esperado ${esperado}) · z=${z(el)}`);
    if (!ok) falhas++;
  }
  console.log('tela de abertura:', !!tela, '· botão Jogar livre em', (t / 1000).toFixed(1) + 's');
  console.log(falhas ? `\n✗ ${falhas} problema(s) de layout` : '\n✓ layout ok: interface fixa na tela, cena 3D no fundo');
  w.close(); process.exit(falhas ? 1 : 0);
})();
