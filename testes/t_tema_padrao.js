// Teste guardado: a cor Clau vira a padrão para todos (temaV 3, 12/12).
// Quem tinha outra cor salva numa versão antiga volta para Clau uma vez; quem escolheu de novo (temaV 3) mantém a escolha.
// Uso: node testes/t_tema_padrao.js   (precisa de vendor/vue.global.prod.js e vendor/dexie.min.js)
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p } = await novaPagina();
  await abrirApp(p);
  await p.waitForFunction(() => window.LB && LB.banco, { timeout: 5000 }).catch(() => {});

  // Grava um estado antigo: cor Creme escolhida na versão 2 (antes da troca para Clau como padrão)
  await p.evaluate(() => LB.banco.salvarEstado({ estrelas: 0, concluidos: {}, progresso: {}, ajustes: { tema: 'creme', temaV: 2 } }));
  await p.waitForTimeout(400);
  await p.reload();
  await p.waitForSelector('.card', { timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => LB.app.ajustes.tema === 'clau' && LB.app.ajustes.temaV === 3), 'versão antiga (Creme, temaV 2) volta para Clau e temaV 3');
  ok(await p.evaluate(() => document.documentElement.classList.contains('tema-clau')), 'Clau aplicada na tela');

  // Escolha feita já na versão 3 é respeitada (Creme continua)
  await p.evaluate(() => LB.banco.salvarEstado({ estrelas: 0, concluidos: {}, progresso: {}, ajustes: { tema: 'creme', temaV: 3 } }));
  await p.waitForTimeout(400);
  await p.reload();
  await p.waitForSelector('.card', { timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => LB.app.ajustes.tema === 'creme'), 'escolha Creme feita na versão 3 é mantida');

  await b.close();
  console.log(falhas ? `t_tema_padrao: ${falhas} falha(s)` : 't_tema_padrao: OK');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.log('FALHA: ' + e.message); process.exit(1); });
