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

/* ---------- WebGL falso: só o necessário para o three.js iniciar ---------- */
const C = {VERSION:0x1F02, SHADING_LANGUAGE_VERSION:0x8B8C, VENDOR:0x1F00, RENDERER:0x1F01,
  MAX_VIEWPORT_DIMS:0x0D3A, SCISSOR_BOX:0x0C10, VIEWPORT:0x0BA2, COLOR_CLEAR_VALUE:0x0C22,
  DEPTH_CLEAR_VALUE:0x0B73, STENCIL_CLEAR_VALUE:0x0B91, ALIASED_LINE_WIDTH_RANGE:0x846E,
  ALIASED_POINT_SIZE_RANGE:0x846D, UNPACK_ALIGNMENT:0x0CF5, PACK_ALIGNMENT:0x0D05,
  ACTIVE_UNIFORMS:0x8B86, ACTIVE_ATTRIBUTES:0x8B89, ACTIVE_UNIFORM_BLOCKS:0x8A36,
  MAX_TEXTURE_MAX_ANISOTROPY_EXT:0x84FF, COMPILE_STATUS:0x8B81};
const param = p => {
  switch (p) {
    case C.VERSION: return 'WebGL 2.0 (harness)';
    case C.SHADING_LANGUAGE_VERSION: return 'WebGL GLSL ES 3.00 (harness)';
    case C.VENDOR: case C.RENDERER: return 'HarnessGL';
    case C.MAX_VIEWPORT_DIMS: return new Int32Array([16384, 16384]);
    case C.SCISSOR_BOX: case C.VIEWPORT: return new Int32Array([0, 0, 1920, 1080]);
    case C.COLOR_CLEAR_VALUE: return new Float32Array([0, 0, 0, 1]);
    case C.DEPTH_CLEAR_VALUE: return 1; case C.STENCIL_CLEAR_VALUE: return 0;
    case C.ALIASED_LINE_WIDTH_RANGE: case C.ALIASED_POINT_SIZE_RANGE: return new Float32Array([1, 255]);
    case C.UNPACK_ALIGNMENT: case C.PACK_ALIGNMENT: return 4;
    case C.ACTIVE_UNIFORMS: case C.ACTIVE_ATTRIBUTES: case C.ACTIVE_UNIFORM_BLOCKS: return 0;
    default: return 4096;
  }
};
function criarGL(canvas) {
  const alvo = {canvas, drawingBufferWidth: 1280, drawingBufferHeight: 720,
    getParameter: param,
    getShaderPrecisionFormat: () => ({rangeMin: 127, rangeMax: 127, precision: 23}),
    getShaderParameter: () => true,
    getProgramParameter: (pr, p) => (p === C.ACTIVE_UNIFORMS || p === C.ACTIVE_ATTRIBUTES || p === C.ACTIVE_UNIFORM_BLOCKS) ? 0 : true,
    getShaderInfoLog: () => '', getProgramInfoLog: () => '', getError: () => 0,
    getExtension: n => /anisotropic|WEBGL_lose_context/.test(n) ? {MAX_TEXTURE_MAX_ANISOTROPY_EXT: C.MAX_TEXTURE_MAX_ANISOTROPY_EXT, loseContext() {}, restoreContext() {}} : null,
    getSupportedExtensions: () => ['EXT_texture_filter_anisotropic'],
    getUniformLocation: () => ({}), getAttribLocation: () => 0,
    createShader: () => ({}), createProgram: () => ({}), createBuffer: () => ({}),
    createTexture: () => ({}), createFramebuffer: () => ({}), createRenderbuffer: () => ({}),
    createVertexArray: () => ({}), createQuery: () => ({}), createSampler: () => ({}),
    checkFramebufferStatus: () => 0x8CD5, isContextLost: () => false,
    getContextAttributes: () => ({alpha: true, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance'}),
  };
  return new Proxy(alvo, {get(t, k) {
    if (k in t) return t[k];
    if (k in C) return C[k];
    if (typeof k === 'string' && /^[A-Z0-9_]+$/.test(k)) return 0;
    return () => undefined;
  }, has: () => true});
}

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
      if (/webgl|experimental-webgl/.test(tipo)) { if (!this.__gl) this.__gl = criarGL(this); return this.__gl; }
      if (!this.__2d) this.__2d = new Proxy({}, {get: (t, k) => {
        if (k === 'canvas') return this;
        if (k === 'createImageData') return (w, h) => ({data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)), width: w, height: h});
        if (k === 'getImageData') return (x, y, w, h) => ({data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)), width: w, height: h});
        if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => ({addColorStop() {}});
        if (k === 'measureText') return () => ({width: 10});
        return () => undefined;
      }, set: () => true});
      return this.__2d;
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
