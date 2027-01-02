/* Testa o jogo com "saves" de jogadores que já jogaram antes (localStorage cheio),
   inclusive formatos de versões antigas. Se o menu não aparecer, imprime o erro.

   Uso: node ferramentas/teste-saves.js [arquivo.html] */
const fs = require('fs'), path = require('path');
const raiz = path.dirname(__dirname);
const ARQ = process.argv[2] || path.join(raiz, 'rio-bravo-amazonico-v1.0.html');
const {JSDOM, VirtualConsole} = require(path.join(raiz, '.cache/harness/node_modules/jsdom'));
const {criarGL, criar2D} = require('./fake-gl');
const html = fs.readFileSync(ARQ, 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));

const CENARIOS = [
  ['jogador novo (nada salvo, vê a história)', {}, true],
  ['já viu o prólogo', {'parintins-prologo': '1'}],
  ['já viu o prólogo + nome do comandante',
    {'parintins-prologo': '1', 'parintins-jogador': JSON.stringify({dono: 'Rayney', barco: 'Boto Bravo'})}],
  ['save completo da 1.0',
    {'parintins-prologo': '1', 'parintins-jogador': JSON.stringify({dono: 'Rayney', barco: 'Boto Bravo'}),
     'parintins-progresso': JSON.stringify({total: 1200, estrelas: [2, 1, 0, 0, 0, 0],
       marcas: {tucuxi: [0], boto: [0, 1], temporal: [0]}, boisFase: {}, ultimo: 1}),
     'parintins-visitados': '[0,1]', 'parintins-tema': 'original', 'parintins-qualidade': 'media'}],
  ['save do meio da 1.0 (5 fases, todos os temas)',
    {'parintins-prologo': '1', 'parintins-final-original': '1',
     'parintins-jogador': JSON.stringify({dono: 'Ana', barco: 'Garantido'}),
     'parintins-progresso': JSON.stringify({total: 9000, estrelas: [3, 3, 3, 2, 1, 0],
       marcas: {tucaco: [0], tucuxi: [0, 1, 2], boto: [0], casco: [0, 1], volta: [0, 1], temporal: [0, 1, 2]},
       boisFase: {}, temasZerados: ['original'], ultimo: 4}),
     'parintins-visitados': '[0,1,2,3,4]', 'parintins-tema': 'natal'}],
  ['save ANTIGO (formato esquisito)',
    {'parintins-prologo': '1', 'parintins-jogador': JSON.stringify({dono: 'Velho', barco: 'Canoa'}),
     'parintins-progresso': JSON.stringify({total: 'muitos', estrelas: [3, 3], marcas: {tucuxi: 3, boto: 'sim'},
       boisFase: null, visitados: [0, 2], ultimo: 99})}],
  ['save corrompido (JSON inválido)',
    {'parintins-prologo': '1', 'parintins-jogador': '{quebrado', 'parintins-progresso': 'nada a ver',
     'parintins-visitados': 'lixo', 'parintins-tema': 'tema-que-nao-existe'}],
  ['save com visitados fora do intervalo',
    {'parintins-prologo': '1', 'parintins-progresso': JSON.stringify({total: 50, marcas: {}, ultimo: 7}),
     'parintins-visitados': '[0,99,-3]'}],
];

(async () => {
  let ruins = 0;
  for (const [nome, dados, historiaEsperada] of CENARIOS) {
    const erros = [], vc = new VirtualConsole();
    const IGNORAR = /navigation to another Document|Not implemented/i;
    vc.on('jsdomError', e => { const m = String(e.stack || e.message || e); if (!IGNORAR.test(m)) erros.push(m.split('\n')[0]); });
    const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'https://x.local/',
      beforeParse(w) {
        w.HTMLCanvasElement.prototype.getContext = function (t) {
          if (/webgl|experimental-webgl/.test(t)) return this.__gl || (this.__gl = criarGL(this));
          return this.__2d || (this.__2d = criar2D(this));
        };
        const SP = w.SVGElement.prototype;
        SP.getTotalLength = () => 1000; SP.getPointAtLength = l => ({x: l / 10, y: l / 10});
        w.navigator.vibrate = () => true;
        w.AudioContext = class { constructor(){this.currentTime=0;this.sampleRate=22050;this.state='running';this.destination={connect(){}}}
          createGain(){return {connect:d=>d,disconnect(){},gain:{value:1,setValueAtTime(){},setTargetAtTime(){},exponentialRampToValueAtTime(){}}}}
          createAnalyser(){return {connect:d=>d,disconnect(){},fftSize:1024,frequencyBinCount:512,getFloatTimeDomainData(a){a.fill(0)}}}
          createDynamicsCompressor(){return {connect:d=>d,disconnect(){},threshold:{value:0},knee:{value:0},ratio:{value:0},attack:{value:0},release:{value:0}}}
          createBufferSource(){return {connect:d=>d,disconnect(){},start(){},stop(){},buffer:null,loop:false,playbackRate:{value:1,setValueAtTime(){},setTargetAtTime(){}}}}
          createOscillator(){return {connect:d=>d,disconnect(){},start(){},stop(){},type:'sine',frequency:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}}}}
          createBiquadFilter(){return {connect:d=>d,disconnect(){},type:'lowpass',frequency:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}},Q:{value:1}}}
          createBuffer(c,n,s){const d=new Float32Array(n);return {length:n,duration:n/s,sampleRate:s,numberOfChannels:c,getChannelData:()=>d}}
          resume(){return Promise.resolve()} suspend(){return Promise.resolve()} close(){return Promise.resolve()} addEventListener(){} };
        w.webkitAudioContext = w.AudioContext;
        for (const [k, v] of Object.entries(dados)) { try { w.localStorage.setItem(k, v); } catch (e) {} }
      }});
    const w = dom.window, doc = w.document;
    let t = 0;
    while (t < 45000) { const b = doc.getElementById('jogar'); if (b && !b.hidden) break; await espera(250); t += 250; }
    const bt = doc.getElementById('jogar');
    if (bt && !bt.hidden) { bt.click(); await espera(2500); }
    // o jogador que já viu o prólogo não tem história: o menu precisa estar na tela
    const menu = doc.getElementById('menu'), pro = doc.getElementById('prologo');
    const menuOk = !!menu && !menu.hidden;
    const historiaOk = !pro || pro.hidden;
    const passos = ['passo0', 'passo1', 'passo2', 'passo3', 'passo4', 'passo5']
      .filter(p => { const e = doc.getElementById(p); return e && !e.hidden; });
    const internos = (w.__erros || []).slice(0, 2).map(s => String(s).split('\n')[0]);
    const tudo = [...new Set([...erros, ...internos])];
    const historiaCerta = historiaOk === !historiaEsperada; /* história só fica aberta para jogador novo */
    const falhou = !menuOk || !historiaCerta || tudo.length > 0;
    if (falhou) ruins++;
    console.log(`${falhou ? '✗' : '✓'} ${nome}`);
    console.log(`    menu na tela: ${menuOk ? 'sim' : 'NÃO'} · história ${historiaOk ? 'fechada' : 'aberta (esperado: ' + (historiaEsperada ? 'aberta' : 'fechada') + ')'} · passo visível: ${passos.join(',') || 'NENHUM'} · estado: ${(w.teste && w.teste.state) || '?'}`);
    if (tudo.length) tudo.forEach(e => console.log('    ⚠', e.slice(0, 200)));
    w.close();
  }
  console.log(ruins ? `\n✗ ${ruins} cenário(s) sem menu` : '\n✓ o menu aparece em todos os cenários de save');
  process.exit(ruins ? 1 : 0);
})();
