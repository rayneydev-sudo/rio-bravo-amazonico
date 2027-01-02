/* Testa o que acontece quando o aparelho/navegador falha:
   A) sem áudio (AudioContext jogando erro)  -> o menu TEM que abrir
   B) sem WebGL (gráficos 3D bloqueados)     -> a abertura TEM que explicar + oferecer "tentar de novo"
   C) fontes que nunca carregam              -> o jogo TEM que abrir mesmo assim
   Uso: node ferramentas/teste-falhas.js [arquivo.html] */
const fs = require('fs'), path = require('path');
const raiz = path.dirname(__dirname);
const ARQ = process.argv[2] || path.join(raiz, 'rio-bravo-amazonico-v1.0.html');
const {JSDOM, VirtualConsole} = require(path.join(raiz, '.cache/harness/node_modules/jsdom'));
const {criarGL, criar2D} = require('./fake-gl');
const html = fs.readFileSync(ARQ, 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
let falhas = 0;
const ok = (cond, txt) => { console.log((cond ? '  ✓ ' : '  ✗ ') + txt); if (!cond) falhas++; };

function montar({semAudio = false, semGL = false, semFontes = false} = {}) {
  const vc = new VirtualConsole();
  return new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'https://x.local/',
    beforeParse(w) {
      w.HTMLCanvasElement.prototype.getContext = function (t) {
        if (/webgl|experimental-webgl/.test(t)) { if (semGL) return null; return this.__gl || (this.__gl = criarGL(this)); }
        return this.__2d || (this.__2d = criar2D(this));
      };
      if (semFontes) Object.defineProperty(w.document, 'fonts', {value: {load: () => new Promise(() => {})}, configurable: true}); // nunca resolve
      if (semAudio) {
        const quebra = function () { throw new DOMException('áudio bloqueado (teste)', 'NotSupportedError'); };
        w.AudioContext = quebra; w.webkitAudioContext = quebra;
      } else {
        w.AudioContext = class { constructor(){this.currentTime=0;this.sampleRate=22050;this.state='running';this.destination={connect(){}}}
          createGain(){return {connect:d=>d,disconnect(){},gain:{value:1,setValueAtTime(){},setTargetAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}}}
          createAnalyser(){return {fftSize:1024,frequencyBinCount:512,connect:d=>d,disconnect(){},getFloatTimeDomainData(a){a.fill(0)}}}
          createDynamicsCompressor(){return {connect:d=>d,disconnect(){},threshold:{value:0},knee:{value:0},ratio:{value:0},attack:{value:0},release:{value:0}}}
          createBufferSource(){return {connect:d=>d,disconnect(){},start(){},stop(){},buffer:null,loop:false,playbackRate:{value:1,setValueAtTime(){},setTargetAtTime(){}}}}
          createOscillator(){return {connect:d=>d,disconnect(){},start(){},stop(){},type:'sine',frequency:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}}}}
          createBiquadFilter(){return {connect:d=>d,disconnect(){},type:'lowpass',frequency:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}},Q:{value:1}}}
          createBuffer(c,n,s){const d=new Float32Array(n);return {length:n,duration:n/s,sampleRate:s,numberOfChannels:c,getChannelData:()=>d}}
          resume(){return Promise.resolve()} suspend(){return Promise.resolve()} close(){return Promise.resolve()} addEventListener(){} };
      }
      const SP = w.SVGElement.prototype;
      SP.getTotalLength = () => 1000;
      SP.getPointAtLength = l => ({x: l / 10, y: l / 10});
      SP.getBBox = () => ({x: 0, y: 0, width: 100, height: 100});
      w.navigator.vibrate = () => true;
    }});
}
(async () => {
  console.log('A) aparelho SEM ÁUDIO (AudioContext lança erro)');
  {
    const dom = montar({semAudio: true}), w = dom.window, doc = w.document;
    let t = 0; while (t < 40000) { const b = doc.getElementById('jogar'); if (b && !b.hidden) break; await espera(250); t += 250; }
    const bt = doc.getElementById('jogar');
    ok(!!bt && !bt.hidden, 'a tela de abertura liberou o botão Jogar (' + (t / 1000).toFixed(1) + 's)');
    if (bt) bt.click();
    await espera(1200);
    const menu = doc.getElementById('menu');
    ok(!!menu && !menu.hidden, 'o MENU abriu mesmo sem áudio');
    ok(doc.getElementById('carregando') === null || doc.getElementById('carregando').classList.contains('foi'), 'a tela de abertura saiu da frente');
    console.log('   áudio:', JSON.stringify((w.teste && w.teste.audio && w.teste.audio()) || {}));
    console.log('   tela de abertura: classe="' + (doc.getElementById('carregando') || {}).className + '" texto="' + ((doc.querySelector('#carregando span') || {}).textContent || '').slice(0, 60) + '"');
    console.log('   erros internos:', JSON.stringify((w.__erros || []).slice(0, 3)));
    w.close();
  }

  console.log('B) aparelho SEM WEBGL (3D bloqueado)');
  {
    const dom = montar({semGL: true}), w = dom.window, doc = w.document;
    await espera(6000);
    const span = doc.querySelector('#carregando span');
    const retry = doc.getElementById('tentarDeNovo');
    const texto = span ? span.textContent : '';
    ok(/gráficos 3D|não foi possível|Não foi possível/i.test(texto), 'a abertura explica o problema em vez de girar: "' + texto.slice(0, 70) + '…"');
    ok(!!retry, 'aparece o botão "Tentar de novo"');
    ok((w.__erros || []).length > 0, 'o erro fica registrado para diagnóstico: ' + String((w.__erros || [])[0] || '').slice(0, 60));
    w.close();
  }

  console.log('C) FONTES que nunca carregam');
  {
    const dom = montar({semFontes: true}), w = dom.window, doc = w.document;
    let t = 0; while (t < 20000) { const b = doc.getElementById('jogar'); if (b && !b.hidden) break; await espera(250); t += 250; }
    const bt = doc.getElementById('jogar');
    ok(!!bt && !bt.hidden, 'o jogo abriu sem esperar as fontes para sempre (' + (t / 1000).toFixed(1) + 's)');
    if (bt) { bt.click(); await espera(1000); }
    ok(!!doc.getElementById('menu') && !doc.getElementById('menu').hidden, 'o MENU abriu com fontes travadas');
    w.close();
  }

  console.log(falhas ? `\n✗ ${falhas} cenário(s) com problema` : '\n✓ os três cenários de falha se recuperam: o menu sempre aparece');
  process.exit(falhas ? 1 : 0);
})();
