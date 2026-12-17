// Teste guardado: modo sem internet (sw.js). Confere a lista do sw.js (também as imagens usadas em js/ e css/)
// e o manifesto; abre o app sem internet; a internet cai no meio do uso (todas as telas, estrelas guardadas,
// reabrir, endereço estranho, arquivo que não foi guardado), volta, e cai durante a 1ª instalação.
// Uso: node testes/t_offline.js
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { servir, semInternet } = require('./_navegador');
const { TELAS } = require('../build/capturas-telas');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FALHA: ' + m); } };

// 1) Todo arquivo local usado pelo index.html, e toda imagem citada em js/ e css/, precisa estar na lista do sw.js
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
const usados = [...html.matchAll(/(?:src|href)="([^":]+?)"/g)].map(m => m[1]).filter(u => !u.startsWith('data:'));
usados.forEach(u => { ok(sw.includes("'" + u + "'"), 'sw.js não lista: ' + u); ok(fs.existsSync(path.join(raiz, u)), 'não existe: ' + u); });
const codigo = ['js', 'css'].flatMap(function lista(p) {
  return fs.readdirSync(path.join(raiz, p), { withFileTypes: true }).flatMap(e => e.isDirectory() ? lista(path.join(p, e.name)) : [path.join(p, e.name)]);
}).map(f => fs.readFileSync(path.join(raiz, f), 'utf8')).join('\n');
const imagens = new Set([...codigo.matchAll(/["'(]((?:\.\.\/)?[\w/-]+\.(?:webp|png|jpg|svg|mp3))["')]/g)].map(m => m[1].replace(/^\.\.\//, '')));
ok(imagens.size > 10, 'achou as imagens usadas no código: ' + imagens.size);
imagens.forEach(u => { ok(sw.includes("'" + u + "'"), 'sw.js não guarda a imagem: ' + u); ok(fs.existsSync(path.join(raiz, u)), 'imagem não existe: ' + u); });
// 2) Manifesto e ícones
const man = JSON.parse(fs.readFileSync(path.join(raiz, 'manifest.json'), 'utf8'));
man.icons.forEach(i => ok(fs.existsSync(path.join(raiz, i.src)), 'ícone faltando: ' + i.src));
ok(man.start_url === './' && man.display === 'standalone', 'manifesto: start_url/display');

// Arquivo da lista do sw.js que a tela inicial não usa: o servidor pode falhar nele (internet caindo na instalação)
const ultimo = [...sw.slice(sw.indexOf('ARQUIVOS'), sw.indexOf('];')).matchAll(/'([^']+)'/g)].map(m => m[1]).pop();
let falharUltimo = false;

(async () => {
  const srv = await servir(cam => (falharUltimo && cam === ultimo ? null : undefined));
  const b = await chromium.launch();
  const contexto = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await semInternet(c); return c; };
  const abrir = async (p, url = srv.url) => { await p.goto(url); await p.waitForSelector('.card', { timeout: 8000 }).catch(() => {}); };
  const inicio = async p => (await p.locator('.bloco-menu').count()) === 3 && (await p.locator('.card-missao').count()) === 1;

  // 3) 1ª visita guarda tudo; depois, sem rede, o app abre
  let ctx = await contexto();
  const p = await ctx.newPage();
  const erros = [];
  p.on('pageerror', e => erros.push(e.message));
  await abrir(p);
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 });
  ok(await p.evaluate(() => caches.keys().then(k => k.length > 0)), 'cache não foi criado');
  await ctx.setOffline(true);
  const q = await ctx.newPage();
  await abrir(q);
  ok(await inicio(q), 'sem internet: tela inicial não abriu');
  ok(await q.evaluate(() => typeof Vue !== 'undefined' && typeof Dexie !== 'undefined'), 'sem internet: Vue/Dexie');
  await q.close();

  // 4) A internet caiu com o app aberto: a criança passa por todas as telas, sem erro e sem imagem quebrada
  const quebradas = [];
  for (const [tela, ir] of TELAS) {
    await p.evaluate(ir).catch(e => erros.push(tela + ': ' + e.message));
    await p.waitForTimeout(150);
    const q2 = await p.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src')));
    q2.forEach(s => quebradas.push(`${tela}: ${s}`));
  }
  ok(!erros.length, 'sem internet no meio do uso: erro na tela · ' + erros.slice(0, 3).join(' | '));
  ok(!quebradas.length, 'sem internet no meio do uso: imagem quebrada · ' + quebradas.slice(0, 5).join(' | '));
  // Responde uma atividade sem internet: a estrela fica guardada e volta ao reabrir (ainda sem internet)
  await p.evaluate(() => LB.app.irPara('home'));
  const antes = await p.evaluate(() => LB.app.estrelas);
  await p.evaluate(() => { LB.app.estrelas += 3; });
  await p.waitForTimeout(600);
  await p.reload();
  await p.waitForSelector('.card', { timeout: 8000 }).catch(() => {});
  ok(await inicio(p) && (await p.evaluate(() => LB.app.estrelas)) === antes + 3, 'sem internet: estrelas guardadas e app reabre');
  // Endereço com "?" e página que não existe: abre o app guardado; arquivo que não foi guardado: falha sem derrubar
  const r = await ctx.newPage();
  await abrir(r, srv.url + '?origem=atalho');
  ok(await inicio(r), 'sem internet: endereço com ? abre o app');
  await abrir(r, srv.url + 'pagina-que-nao-existe');
  ok(await inicio(r), 'sem internet: página desconhecida abre o app');
  ok(await r.evaluate(() => fetch('nao-guardado.txt').then(() => 'veio', () => 'falhou')) === 'falhou', 'sem internet: arquivo não guardado só falha');
  await r.close();

  // 5) A internet voltou: procura versão nova sem erro e o app segue
  await ctx.setOffline(false);
  ok(await p.evaluate(() => navigator.serviceWorker.getRegistration().then(g => g.update()).then(() => 'ok', e => e.message)) === 'ok', 'internet voltou: procura de versão nova');
  await p.evaluate(() => LB.app.irPara('atividades'));
  ok(!erros.length, 'internet voltou: sem erro · ' + erros.join(' | '));
  await ctx.close();

  // 6) A internet caiu durante a 1ª instalação: o app funciona; na visita seguinte instala e passa a abrir sem internet
  falharUltimo = true;
  ctx = await contexto();
  const s = await ctx.newPage();
  await abrir(s);
  await s.waitForTimeout(1500);
  ok(await inicio(s) && !(await s.evaluate(() => navigator.serviceWorker.controller)), `instalação interrompida (${ultimo}): app funciona, ainda sem guardar`);
  falharUltimo = false;
  await abrir(s);
  await s.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
  await ctx.setOffline(true);
  await abrir(s);
  ok(await inicio(s), 'depois da instalação interrompida: na visita seguinte instala e abre sem internet');
  await ctx.close();

  await b.close(); srv.fechar();
  console.log(falhas ? falhas + ' falha(s)' : 'OK: app instalável, funciona sem internet e aguenta a internet caindo no meio');
  process.exit(falhas ? 1 : 0);
})();
