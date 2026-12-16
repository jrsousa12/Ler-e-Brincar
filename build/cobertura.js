#!/usr/bin/env node
// Motor de cobertura: quais linhas e caminhos (os dois lados de cada "se") de js/ (app) e build/ (motores) os testes realmente executam.
// Uso: node build/cobertura.js              -> resumo por pasta e os piores arquivos
//      node build/cobertura.js --conferir   -> trava: falha se apareceu código sem teste (usado pelo tudo.js completo)
//      node build/cobertura.js --arquivo js/x.js -> mostra as linhas e os caminhos sem teste
//      node build/cobertura.js --fixar      -> grava a situação atual como base (só depois de conferir)
//      node build/cobertura.js --relatorio  -> escreve docs/COBERTURA.md
// Os dados vêm de `node build/tudo.js` (completo), que liga NODE_V8_COVERAGE e build/cobertura-gancho.js.
'use strict';
const fs = require('fs');
const path = require('path');
const { cobertas, unir } = require('./cobertura-v8.js');

const RAIZ = process.env.CONTEUDO_RAIZ || path.join(__dirname, '..');
const DIR = process.env.COBERTURA_DIR || path.join(RAIZ, 'build/previas/cobertura');
const BASE = path.join(RAIZ, 'build/fichas/cobertura.json');
const ETAPAS = path.join(RAIZ, 'build/fichas/etapas.json');

function listar(pasta) {
  const dir = path.join(RAIZ, pasta);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const rel = path.join(pasta, e.name);
    if (e.isDirectory()) return rel === 'build/previas' ? [] : listar(rel);
    return e.name.endsWith('.js') ? [rel] : [];
  });
}
// O que se mede: o app (js/) e os motores (build/, menos dados e moldes: pecas, fichas, modelos, pedidos, revisao, roteiros)
const medidos = () => [...listar('js'), ...listar('build').filter(f => !/^build\/(pecas|fichas|modelos|pedidos|revisao|roteiros)\//.test(f))].sort();

// Linha de código = tem texto que não é só comentário nem só fecha chaves
function linhasDeCodigo(texto) {
  const saida = []; let pos = 0, emBloco = false;
  texto.split('\n').forEach((l, i) => {
    const t = l.trim(), ini = pos + (l.length - l.trimStart().length);
    pos += l.length + 1;
    if (emBloco) { if (t.includes('*/')) emBloco = false; return; }
    if (t.startsWith('/*')) { if (!t.includes('*/')) emBloco = true; return; }
    if (!t || t.startsWith('//') || /^[)\]}\s;,]*$/.test(t) || t === "'use strict';") return;
    saida.push({ n: i + 1, ini });
  });
  return saida;
}

// Endereço do V8 -> caminho no projeto: file://..., caminho absoluto ou o nome dado no vm (filename: 'js/x.js')
function relativo(url) {
  if (url.startsWith('file://')) return path.relative(RAIZ, decodeURIComponent(url.slice(7)));
  if (path.isAbsolute(url)) return path.relative(RAIZ, url);
  return /^(js|build)\//.test(url) ? url : null;
}

// Lê todos os dados gravados: { arquivo: união dos trechos que rodaram }
function lerDados() {
  const por = {}; const vistos = { nav: 0, node: 0 };
  const add = (rel, r) => (por[rel] = por[rel] || []).push(r);
  if (!fs.existsSync(DIR)) return { por, vistos };
  for (const f of fs.readdirSync(DIR).filter(x => x.startsWith('nav-'))) {
    vistos.nav++;
    for (const [rel, r] of Object.entries(JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')))) add(rel, r);
  }
  const v8 = path.join(DIR, 'v8');
  for (const f of fs.existsSync(v8) ? fs.readdirSync(v8) : []) {
    vistos.node++;
    for (const s of JSON.parse(fs.readFileSync(path.join(v8, f), 'utf8')).result || []) {
      const rel = relativo(s.url);
      const abs = rel && path.join(RAIZ, rel);
      if (!rel || rel.startsWith('..') || !fs.existsSync(abs)) continue;
      add(rel, cobertas(fs.readFileSync(abs, 'utf8').length, s.functions));
    }
  }
  return { por: Object.fromEntries(Object.entries(por).map(([k, v]) => [k, unir(v)])), vistos };
}

// Caminhos sem teste: trechos que nunca rodaram, mesmo no meio de uma linha que rodou
// (o lado de um "se" que nunca aconteceu, o "|| padrão" nunca usado, o "catch" que nunca pegou erro).
// Trecho só de espaço, comentário ou pontuação não conta.
function caminhos(texto, rod) {
  const buracos = []; let pos = 0;
  for (const [i, f] of rod) { if (i > pos) buracos.push([pos, i]); pos = Math.max(pos, f); }
  if (pos < texto.length) buracos.push([pos, texto.length]);
  return buracos.filter(([a, b]) => /[\w$'"`]/.test(texto.slice(a, b).replace(/\/\*[\s\S]*?(\*\/|$)|\/\/.*$/gm, '')))
    .map(([a, b]) => ({ n: texto.slice(0, a).split('\n').length, trecho: texto.slice(a, b).replace(/\s+/g, ' ').trim().slice(0, 70) }));
}

function medir() {
  const { por, vistos } = lerDados();
  const arqs = {};
  for (const rel of medidos()) {
    const texto = fs.readFileSync(path.join(RAIZ, rel), 'utf8');
    const cod = linhasDeCodigo(texto);
    const rod = por[rel] || [];
    const sem = cod.filter(l => !rod.some(([i, f]) => l.ini >= i && l.ini < f));
    const cam = caminhos(texto, rod);
    arqs[rel] = { linhas: cod.length, sem: sem.length, semLinhas: sem.map(l => l.n), caminhos: cam.length, semCaminhos: cam };
  }
  return { arqs, vistos };
}

const pct = a => (a.linhas ? Math.round(100 * (a.linhas - a.sem) / a.linhas) : 100);
const lerBase = () => (fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : { novo_max_pct_sem: 10, tolerancia_linhas: 2, arquivos: {} });
module.exports = { relativo, lerDados, medir, medidos, linhasDeCodigo, caminhos, pct, lerBase, BASE, ETAPAS, RAIZ };

if (require.main === module) require('./cobertura-cli.js').principal(process.argv.slice(2), module.exports);
