/* Testa todo o banco de sons sem abrir o jogo.
   Uso:  node ferramentas/teste-sons.mjs
   Confere, para cada som: é Float32Array, não tem NaN/Inf, não está mudo,
   não estoura e não demora demais para gerar (isso pesa na tela de carregamento). */
import {SONS, SR, AMBIENTE, PAISAGEM, CARIMBO} from '../src/sons.js';

const erros = []; let ok = 0, tabela = [];
const argsDe = {derrota: ['zumbi'], motor: ['barco'], apito: ['lancha']};

function checa(nome, fn, args = []) {
  const t0 = performance.now();
  let b;
  try { b = fn(...args); } catch (e) { erros.push(`${nome}: lançou erro -> ${e.message}`); return; }
  const ms = performance.now() - t0;
  if (!(b instanceof Float32Array)) { erros.push(`${nome}: não é Float32Array`); return; }
  let pico = 0, ruins = 0;
  for (let i = 0; i < b.length; i++) { const v = b[i]; if (!Number.isFinite(v)) ruins++; else if (Math.abs(v) > pico) pico = Math.abs(v); }
  const dur = b.length / SR;
  if (ruins) erros.push(`${nome}: ${ruins} amostras inválidas`);
  if (pico < 0.02) erros.push(`${nome}: praticamente mudo (pico ${pico.toFixed(4)})`);
  if (pico > 1.001) erros.push(`${nome}: estourando (pico ${pico.toFixed(3)})`);
  if (ms > 900) erros.push(`${nome}: lento demais (${ms.toFixed(0)} ms)`);
  ok++; tabela.push({nome, dur: +dur.toFixed(2), pico: +pico.toFixed(2), ms: Math.round(ms)});
}

for (const [k, fn] of Object.entries(SONS)) checa(k, fn, argsDe[k] || []);
for (const [k, fn] of Object.entries(PAISAGEM)) checa('paisagem:' + k, fn);
for (const [k, fn] of Object.entries(CARIMBO)) checa('carimbo:' + k, fn);
for (const [tema, lista] of Object.entries(AMBIENTE))
  for (const n of lista) if (!SONS[n]) erros.push(`AMBIENTE.${tema}: som inexistente "${n}"`);

console.log(`Sons testados: ${ok}`);
console.log('Mais pesados (ms):', tabela.slice().sort((a, b) => b.ms - a.ms).slice(0, 6).map(o => `${o.nome}=${o.ms}`).join(' · '));
console.log('Mais longos (s):', tabela.slice().sort((a, b) => b.dur - a.dur).slice(0, 6).map(o => `${o.nome}=${o.dur}`).join(' · '));
if (erros.length) { console.log('ERROS:\n - ' + erros.join('\n - ')); process.exit(1); }
console.log('✓ todos os sons OK (sem NaN, sem estouro, sem silêncio, carregamento rápido)');
