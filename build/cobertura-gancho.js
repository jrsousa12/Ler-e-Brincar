// Gancho da cobertura (carregado por NODE_OPTIONS=-r só durante `node build/tudo.js` completo).
// Nos testes de navegador, liga a cobertura de JS do Chromium e grava, por teste, os trechos de js/ que rodaram.
// Nos testes só de Node, NODE_V8_COVERAGE (do próprio Node) já cobre; este gancho cuida só do navegador.
'use strict';
const fs = require('fs');
const path = require('path');
const Module = require('module');
const { cobertas } = require('./cobertura-v8.js');

const DIR = process.env.COBERTURA_DIR;
const RAIZ = path.join(__dirname, '..');
const TESTE = path.basename(process.argv[1] || 'desconhecido', '.js');
let n = 0;

function gravar(entradas) {
  const arqs = {};
  for (const e of entradas) {
    if (!e.url.startsWith('file://') || !e.source) continue;
    const rel = path.relative(RAIZ, decodeURIComponent(e.url.slice(7)));
    if (rel.startsWith('..')) continue;
    arqs[rel] = cobertas(e.source.length, e.functions || []);
  }
  if (Object.keys(arqs).length) fs.writeFileSync(path.join(DIR, `nav-${TESTE}-${process.pid}-${n++}.json`), JSON.stringify(arqs));
}

// Liga a cobertura numa página e devolve a função que grava (uma vez só).
function acompanhar(p) {
  let feito = false;
  p.coverage.startJSCoverage({ resetOnNavigation: false }).catch(() => {});
  p.__gravarCobertura = async () => {
    if (feito) return; feito = true;
    try { gravar(await p.coverage.stopJSCoverage()); } catch (e) { /* página já fechada */ }
  };
  const fecharPag = p.close.bind(p);
  p.close = async (...x) => { await p.__gravarCobertura(); return fecharPag(...x); };
  return p;
}

function ligar(chromium) {
  const abrir = chromium.launch.bind(chromium);
  chromium.launch = async (...a) => {
    const b = await abrir(...a);
    const paginas = [];
    const novaPag = b.newPage.bind(b), novoCtx = b.newContext.bind(b), fechar = b.close.bind(b);
    b.newPage = async (...x) => { const p = acompanhar(await novaPag(...x)); paginas.push(p); return p; };
    b.newContext = async (...x) => {
      const c = await novoCtx(...x), np = c.newPage.bind(c);
      c.newPage = async (...y) => { const p = acompanhar(await np(...y)); paginas.push(p); return p; };
      return c;
    };
    b.close = async (...x) => { for (const p of paginas) await p.__gravarCobertura(); return fechar(...x); };
    return b;
  };
}

if (DIR) {
  fs.mkdirSync(DIR, { recursive: true });
  const carregar = Module._load;
  Module._load = function (pedido, ...resto) {
    const m = carregar.call(this, pedido, ...resto);
    if (pedido === 'playwright' && m.chromium && !m.chromium.__cobertura) { m.chromium.__cobertura = true; ligar(m.chromium); }
    return m;
  };
}
