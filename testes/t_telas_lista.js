// Teste guardado: a lista única das telas fotografadas (build/capturas-telas.js) abre sem erro no navegador,
// inclusive as telas extras do antes/depois (jogadas e janelas), partindo da tela indicada. Uso: node testes/t_telas_lista.js
'use strict';
const path = require('path');
const { INDEX, novaPagina, abrirApp } = require('./_navegador');
const { TELAS, TELAS_EXTRAS } = require(path.join(__dirname, '..', 'build/capturas-telas'));

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await p.goto(INDEX);
  await abrirApp(p);
  await p.evaluate(() => { window.clicar = (sel, n = 0) => { const e = document.querySelectorAll(sel)[n]; if (e) e.click(); }; });
  const ir = Object.fromEntries([...TELAS, ...TELAS_EXTRAS].map(([n, f]) => [n, f]));
  for (const [nome, f, antes] of [...TELAS, ...TELAS_EXTRAS]) {
    const antesErros = erros.length;
    if (antes) { await p.evaluate(ir[antes]); await p.waitForTimeout(150); }
    await p.evaluate(f);
    await p.waitForTimeout(150);
    ok(erros.length === antesErros, nome + ': abre sem erro · ' + erros.slice(antesErros).join(' | '));
    ok(await p.evaluate(() => !!document.querySelector('#app') && document.querySelector('#app').innerText.trim().length > 0), nome + ': a tela mostra algo');
  }
  await b.close();
  const total = TELAS.length + TELAS_EXTRAS.length;
  console.log(falhas ? falhas + ' falha(s) em t_telas_lista' : 'OK t_telas_lista: ' + total + ' telas da lista abrem sem erro');
  process.exit(falhas ? 1 : 0);
})();
