/* Perfil de CPU: abre o jogo (build de debug, sem minificar), joga alguns
   segundos e deixa o Node registrar o perfil.
   Uso:  node --cpu-prof --cpu-prof-dir=/tmp/prof ferramentas/perfil.js /tmp/debug.html */
const fs = require('fs'), path = require('path');
const raiz = path.dirname(__dirname);
const ARQ = process.argv[2] || path.join(raiz, 'rio-bravo-amazonico-v1.0.html');
const {JSDOM, VirtualConsole} = require(path.join(raiz, '.cache/harness/node_modules/jsdom'));
const {criarGL, criar2D} = require('./fake-gl');
const espera = ms => new Promise(r => setTimeout(r, ms));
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
const w = dom.window, d = w.document;
(async () => {
  let t = 0; while (t < 60000) { const b = d.getElementById('jogar'); if (b && !b.hidden) break; await espera(200); t += 200; }
  const c = d.getElementById('jogar'); if (c) c.click();
  await espera(500);
  for (const id of ['pularPro', 'segue']) { const e = d.getElementById(id); if (e && !e.hidden) { e.click(); await espera(300); } }
  const g = d.getElementById('g'); if (g) g.click();
  const cv = d.querySelector('canvas');
  const t0 = Date.now();
  while (Date.now() - t0 < 7000) {           /* 7 s de jogo de verdade */
    try { cv.dispatchEvent(new w.PointerEvent('pointerdown', {bubbles: true, clientX: 200, clientY: 400, pointerId: 1})); } catch (e) {}
    await espera(180);
  }
  console.log('perfil: estado', w.teste && w.teste.state, '· gráfico', JSON.stringify((w.teste.grafico && w.teste.grafico()) || {}));
  w.close(); process.exit(0);
})();
