// Gancho da cobertura (carregado por NODE_OPTIONS=-r só durante `node build/tudo.js` completo).
// Nos testes de navegador, liga a cobertura de JS do Chromium e grava, por teste, os trechos de js/ que rodaram.
// Nos testes só de Node, NODE_V8_COVERAGE (do próprio Node) já cobre; este gancho cuida só do navegador.
'use strict';
const fs = require('fs');
const path = require('path');
const Module = require('module');
const { cobertas, unir } = require('./cobertura-v8.js');

const DIR = process.env.COBERTURA_DIR;
const RAIZ = path.join(__dirname, '..');
const TESTE = path.basename(process.argv[1] || 'desconhecido', '.js');
let n = 0;

// Motores que mandam uma função para rodar na página (page.evaluate(fn)): o Chromium vê um script sem nome.
// Acha o texto da função num arquivo de build/ e credita lá (função curta, de menos de 40 letras, só se o texto for único).
let motores = null;
function textosMotores() {
  if (!motores) {
    const dir = path.join(RAIZ, 'build');
    motores = fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => ['build/' + f, fs.readFileSync(path.join(dir, f), 'utf8')]);
  }
  return motores;
}
function semNome(e, arqs) {
  if (e.source.length > 20000) return;   // scripts grandes sem endereço são do próprio Playwright
  const rodou = cobertas(e.source.length, e.functions || []);
  for (const fn of (e.functions || []).slice(1)) {   // a 1ª é o script inteiro, não uma função
    const [r] = fn.ranges;
    const texto = e.source.slice(r.startOffset, r.endOffset);
    if (texto.length < 12) continue;
    // curta (menos de 40 letras): só credita se o texto aparece uma vez só em todos os motores
    if (texto.length < 40 && textosMotores().reduce((n, [, t]) => n + t.split(texto).length - 1, 0) !== 1) continue;
    for (const [rel, t] of textosMotores()) {
      const i = t.indexOf(texto);
      if (i < 0) continue;
      const desloca = i - r.startOffset;
      const dentro = rodou.filter(([a, b]) => a < r.endOffset && b > r.startOffset)
        .map(([a, b]) => [Math.max(a, r.startOffset) + desloca, Math.min(b, r.endOffset) + desloca]);
      arqs[rel] = unir([arqs[rel] || [], dentro]);
      break;
    }
  }
}

// Entradas do Chromium -> { 'js/x.js': trechos que rodaram }
function juntar(entradas) {
  const arqs = {};
  for (const e of entradas) {
    if (!e.source) continue;
    if (!e.url) { semNome(e, arqs); continue; }
    // file:// (abrirApp) ou servidor local dos testes (servir: http://127.0.0.1:porta/js/x.js)
    const local = e.url.match(/^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\/([^?#]*)/);
    if (!local && !e.url.startsWith('file://')) continue;
    const rel = local ? decodeURIComponent(local[1]) : path.relative(RAIZ, decodeURIComponent(e.url.slice(7)));
    if (rel.startsWith('..')) continue;
    // o mesmo arquivo aparece uma vez por carregamento (recarregar a página): junta, nunca troca
    arqs[rel] = unir([arqs[rel] || [], cobertas(e.source.length, e.functions || [])]);
  }
  return arqs;
}

function gravar(entradas) {
  const arqs = juntar(entradas);
  if (Object.keys(arqs).length) fs.writeFileSync(path.join(DIR, `nav-${TESTE}-${process.pid}-${n++}.json`), JSON.stringify(arqs));
}

// Liga a cobertura numa página e devolve a função que grava (uma vez só).
function acompanhar(p) {
  let feito = false;
  const ligarMedida = () => p.coverage.startJSCoverage({ resetOnNavigation: false, reportAnonymousScripts: true }).catch(() => {});
  ligarMedida();
  p.__gravarCobertura = async () => {
    if (feito) return; feito = true;
    try { gravar(await p.coverage.stopJSCoverage()); } catch (e) { /* página já fechada */ }
  };
  // O Chromium perde a medida da página anterior ao navegar: guarda antes de goto/reload e liga de novo
  for (const nome of ['goto', 'reload']) {
    const orig = p[nome].bind(p);
    p[nome] = async (...x) => {
      if (!feito) { try { gravar(await p.coverage.stopJSCoverage()); } catch (e) { /* sem medida ainda */ } await ligarMedida(); }
      return orig(...x);
    };
  }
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
      const c = await novoCtx(...x), np = c.newPage.bind(c), fecharCtx = c.close.bind(c), doCtx = [];
      c.newPage = async (...y) => { const p = acompanhar(await np(...y)); paginas.push(p); doCtx.push(p); return p; };
      // fechar o contexto fecha as páginas sem passar por p.close: guarda antes
      c.close = async (...y) => { for (const p of doCtx) await p.__gravarCobertura(); return fecharCtx(...y); };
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

module.exports = { juntar };
