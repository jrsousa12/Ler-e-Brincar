// Ajudante comum dos testes que abrem o app no navegador (Playwright, Chromium já instalado).
// novaPagina(): abre o navegador numa tela de celular e guarda os erros da página em "erros".
// abrirApp(p): carrega o index.html e espera o primeiro cartão aparecer.
'use strict';
const path = require('path');
const { chromium } = require('playwright');

const INDEX = 'file://' + path.join(__dirname, '..', 'index.html');

// altura: tela mais baixa para testar rolagem (padrão: celular comum, 390 × 844).
// semInternet(página ou contexto): corta tudo que não é o próprio app (ex.: Vue/Dexie do jsdelivr quando falta o vendor/).
// Assim o teste dá o mesmo resultado aqui (internet fechada) e no robô do GitHub (internet aberta).
const semInternet = alvo => alvo.route(/^https?:\/\/(?!(127\.0\.0\.1|localhost)[:/])/, r => r.abort());

async function novaPagina({ altura = 844 } = {}) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: altura } });
  await semInternet(p);
  const erros = [];
  p.on('pageerror', e => erros.push(e.message));
  return { b, p, erros };
}

async function abrirApp(p) {
  await p.goto(INDEX);
  await p.waitForSelector('.card', { timeout: 5000 }).catch(() => {});
}

// servir(): o app num servidor local (http://127.0.0.1), como no GitHub Pages: service worker funciona.
// trocar(caminho, texto) devolve outro texto (ex.: sw.js com outra VERSAO) ou null para "não existe" (404).
function servir(trocar = () => undefined) {
  const http = require('http');
  const fs = require('fs');
  const RAIZ = path.join(__dirname, '..');
  const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const srv = http.createServer((req, res) => {
    const cam = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const arq = path.join(RAIZ, cam);
    let corpo = !arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory() ? null : fs.readFileSync(arq);
    const outro = trocar(cam, corpo && corpo.toString());
    if (outro !== undefined) corpo = outro;
    if (corpo === null) { res.writeHead(404); return res.end('não existe'); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(cam)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(corpo);
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${srv.address().port}/`, fechar: () => srv.close() })));
}

module.exports = { INDEX, novaPagina, abrirApp, servir, semInternet };
