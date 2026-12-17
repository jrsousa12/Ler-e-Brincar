// Teste guardado: o app carregando por um servidor (como no GitHub Pages).
// 1) sem o Vue: aviso claro em vez de tela branca (js/app.js); 2) sem o Dexie: guarda no localStorage (js/banco.js, js/tentativas.js);
// 3) service worker: registra, avisa versão nova e atualiza com o botão (js/registrar-sw.js).
// Uso: node testes/t_carregar.js
'use strict';
const { chromium } = require('playwright');
const { servir, semInternet } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  let versao = 'lb-teste-1', semVue = false, semDexie = false;
  const srv = await servir((cam, texto) => {
    if (cam === 'vendor/vue.global.prod.js' && semVue) return null;
    if (cam === 'vendor/dexie.min.js' && semDexie) return null;
    if (cam === 'sw.js') return texto.replace(/const VERSAO = '[^']+'/, `const VERSAO = '${versao}'`);
    return undefined;
  });
  const b = await chromium.launch();
  const nova = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await semInternet(c); return c.newPage(); };

  // 1) Sem o Vue
  semVue = true;
  let p = await nova();
  await p.goto(srv.url);
  await p.waitForTimeout(500);
  ok(/O app não carregou/.test(await p.textContent('#app')), 'sem o Vue: mostra o aviso para o responsável');
  await p.close();
  semVue = false;

  // 2) Sem o Dexie: estrelas e respostas ficam no localStorage e voltam ao reabrir
  semDexie = true;
  p = await nova();
  await p.goto(srv.url);
  await p.waitForSelector('.card');
  ok(await p.evaluate(() => !LB.banco.db), 'sem o Dexie: banco de reserva');
  ok(await p.evaluate(() => fetch('https://cdn.jsdelivr.net/npm/dexie@4.0.10/dist/dexie.min.js').then(() => 'abriu', () => 'cortado')) === 'cortado',
    'teste sem internet de fora: o Dexie do jsdelivr não entra (vale também no robô do GitHub)');
  await p.evaluate(async () => {
    LB.app.estrelas = 4;
    await LB.tentativas.registrar({ id: 'lp-001', acertou: true });
    await LB.tentativas.substituir([{ id: 'mat-001', acertou: false }, { id: 'mat-002', acertou: true }]);
  });
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('lb-estado')).estrelas === 4), 'sem o Dexie: estado guardado no localStorage');
  await p.reload();
  await p.waitForSelector('.card');
  ok(await p.evaluate(async () => LB.app.estrelas === 4 && (await LB.tentativas.todas()).map(t => t.id).join() === 'mat-001,mat-002'), 'sem o Dexie: estrelas e respostas voltam ao reabrir');
  await p.close();
  semDexie = false;

  // 3) Service worker: 1ª visita instala; versão nova espera o botão "Atualizar"
  p = await nova();
  await p.goto(srv.url);
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 });
  ok(await p.evaluate(() => !LB.sw.esperando), 'primeira visita: sem aviso de versão nova');
  versao = 'lb-teste-2';
  await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
  await p.waitForFunction(() => !!LB.sw.esperando, null, { timeout: 15000 });
  ok(await p.evaluate(() => LB.app.versaoNova), 'versão nova: o app avisa e espera');
  await p.reload();   // reabrir com a versão nova ainda esperando: avisa de novo ao carregar
  await p.waitForFunction(() => !!LB.sw.esperando, null, { timeout: 15000 });
  ok(true, 'reabrir com versão esperando: avisa ao carregar');
  await Promise.all([p.waitForEvent('load', { timeout: 15000 }), p.evaluate(() => LB.sw.atualizar())]);
  await p.waitForFunction(() => navigator.serviceWorker.controller && !LB.sw.esperando, null, { timeout: 15000 });
  ok(await p.evaluate(async () => (await caches.keys()).includes('lb-teste-2')), 'atualizar: a versão nova assume e recarrega');
  // Sem versão esperando, "Atualizar" só recarrega
  await Promise.all([p.waitForEvent('load', { timeout: 15000 }), p.evaluate(() => LB.sw.atualizar())]);
  ok(true, 'sem versão esperando: atualizar recarrega');
  // Com versão esperando: pede para ela assumir (mensagem 'ativar'); aqui uma de mentira, sem recarregar a página
  await p.waitForFunction(() => !!(window.LB && LB.sw), null, { timeout: 15000 });
  ok(await p.evaluate(() => { let msg = null; LB.sw.esperando = { postMessage: m => { msg = m; } }; LB.sw.atualizar(); return msg && msg.tipo; }) === 'ativar',
    'atualizar manda a versão esperando assumir');

  await b.close();
  srv.fechar();
  console.log(falhas ? `t_carregar: ${falhas} falha(s)` : 't_carregar: OK');
  process.exit(falhas ? 1 : 0);
})();
