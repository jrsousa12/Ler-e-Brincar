// Motor de figuras da LP: põe `figura` (emoji) nas perguntas de "qual a escrita certa",
// para a criança saber qual palavra se quer. Figuras na ficha build/fichas/figuras-lp.json.
// Uso: node build/figuras-lp.js            (prévia: quantas ganham figura e palavras que faltam na ficha)
//      node build/figuras-lp.js --gravar   (grava só a linha de cada item; sobe a VERSAO do sw.js à parte)
// Regras (quais perguntas entram): build/figuras-lp-regras.js. Teste: testes/t_figuras_lp.js
'use strict';
const fs = require('fs');
const path = require('path');
const { todos } = require('./item');
const { ehEscrita, chave } = require('./figuras-lp-regras');
const escrever = require('./escrever');

const FICHA = path.join(__dirname, 'fichas', 'figuras-lp.json');

// Lê cada item de LP da sua linha (uma linha = um item)
function itensLP() {
  return todos().filter(r => r.nome === 'lp').map(r => {
    const texto = r.linhas[r.i].replace(/,\s*$/, '');
    return { ...r, item: Function('return (' + texto + ')')() };
  });
}

function principal(args) {
  const ficha = JSON.parse(fs.readFileSync(FICHA, 'utf8'));
  const novos = [], faltam = new Set();
  let jaTem = 0, semFigura = 0;
  for (const r of itensLP()) {
    if (!ehEscrita(r.item)) continue;
    const k = chave(r.item);
    if (!(k in ficha)) { faltam.add(k); continue; }
    if (!ficha[k]) { semFigura++; continue; }
    if (r.item.figura === ficha[k]) { jaTem++; continue; }
    novos.push({ r, figura: ficha[k] });
  }
  novos.slice(0, 8).forEach(n => console.log(`${n.r.item.id} ${n.figura}  ${n.r.item.opcoes.join(' / ')}`));
  console.log(`Escrita certa: ${novos.length} ganham figura, ${jaTem} já têm, ${semFigura} sem figura boa (ficha "").`);
  if (faltam.size) console.log(`Faltam na ficha (${faltam.size}): ${[...faltam].join(', ')}`);
  if (!args.includes('--gravar')) { console.log('Prévia. Para gravar: --gravar'); return 0; }
  const mexidos = new Map();   // arquivo → linhas (todos os itens do arquivo dividem a mesma lista)
  for (const { r, figura } of novos) {
    r.item.figura = figura;
    const fim = /,\s*$/.test(r.linhas[r.i]) ? ',' : '';
    r.linhas[r.i] = escrever(r.item) + fim;
    mexidos.set(r.arquivo, r.linhas);
  }
  mexidos.forEach((linhas, a) => fs.writeFileSync(a, linhas.join('\n')));
  console.log(`Gravado: figura em ${novos.length} item(ns). Agora: node build/validar.js`);
  return 0;
}

if (require.main === module) {
  try { process.exit(principal(process.argv.slice(2))); }
  catch (e) { console.log('ERRO: ' + e.message); process.exit(1); }
}
module.exports = { principal };
