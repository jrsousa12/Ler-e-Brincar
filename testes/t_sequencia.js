// Teste guardado: Sequência de dias no Início (Fase 14, etapa 12). Regras em js/sequencia.js, tela js/telas/sequencia.js.
// Uso: node testes/t_sequencia.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);
  const espera = ms => p.waitForTimeout(ms);

  // Regras: semana termina hoje, recorde nunca se perde, frase sem cobrança
  const r = await p.evaluate(() => {
    const S = LB.sequencia;
    const sem = S.semana(['2026-12-08', '2026-12-10'], new Date(2026, 11, 10));
    return {
      datas: sem.map(d => d.data).join(), letras: sem.map(d => d.letra).join(''),
      feitos: sem.map(d => d.feito ? 1 : 0).join(''), hoje: sem[6].hoje && !sem[5].hoje,
      rec: S.recorde(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-05', '2026-12-06']),
      recVirada: S.recorde(['2026-12-31', '2027-01-01']), recVazio: S.recorde([]),
      frases: [S.frase(0, false, 0), S.frase(2, false, 2), S.frase(3, true, 3), S.frase(0, false, 5)]
    };
  });
  ok(r.datas === '2026-12-04,2026-12-05,2026-12-06,2026-12-07,2026-12-08,2026-12-09,2026-12-10', 'últimos 7 dias até hoje');
  ok(r.letras === 'SSDSTQQ', 'letras dos dias da semana (04/12/2026 é sexta)');
  ok(r.feitos === '0000101' && r.hoje, 'marca os dias com missão e o de hoje');
  ok(r.rec === 3 && r.recVirada === 2 && r.recVazio === 0, 'recorde: maior sequência, também na virada do ano');
  ok(r.frases[1].includes('3 dias') && r.frases[2].includes('aceso'), 'frase convida para o próximo dia');
  ok(r.frases.every(f => !/perdeu|perder|zerou|que pena/i.test(f)), 'nenhuma frase de castigo');

  // Tela: cartão no Início com 7 bolinhas e o contador
  const data = n => p.evaluate(k => { const d = new Date(); d.setDate(d.getDate() - k); return LB.sequencia.dataDe(d); }, n);
  const ontem = await data(1), anteontem = await data(2), hoje = await data(0), longe = await data(9), longe2 = await data(10);
  await p.evaluate(d => { LB.app.diasMissao = d; LB.app.irPara('home'); }, [anteontem, ontem]);
  await espera(300);
  ok(await p.locator('.card-sequencia').count() === 1, 'cartão da sequência no Início');
  ok(await p.locator('.sequencia-dia').count() === 7, '7 dias');
  ok((await p.textContent('.sequencia-titulo')).includes('2 dias seguidos'), 'ontem e anteontem: 2 dias seguidos');
  ok((await p.textContent('.sequencia-frase')).includes('3 dias'), 'convida para chegar a 3');
  ok(await p.locator('.sequencia-dia.hoje:not(.feito)').count() === 1, 'hoje ainda por fazer');
  ok((await p.textContent('.sequencia-dia.hoje')).includes('hoje'), 'a última bolinha diz "hoje"');

  await p.evaluate(d => { LB.app.diasMissao = d; }, [anteontem, ontem, hoje]);
  await espera(200);
  ok((await p.textContent('.sequencia-titulo')).includes('3 dias') && await p.locator('.sequencia-dia.hoje.feito').count() === 1, 'missão de hoje acende o foguinho');

  // Faltou: sem castigo, recorde continua
  await p.evaluate(d => { LB.app.diasMissao = d; }, [longe2, longe]);
  await espera(200);
  ok((await p.textContent('.sequencia-titulo')).includes('0 dias'), 'sequência antiga não conta como agora');
  ok((await p.textContent('.sequencia-recorde')).includes('2'), 'recorde continua aparecendo');
  ok((await p.textContent('.sequencia-frase')).includes('Que bom te ver'), 'frase acolhe quem voltou');
  ok(await p.locator('.sequencia-dia.feito').count() === 0, 'dias que faltaram ficam só clarinhos');

  await p.evaluate(() => { LB.app.diasMissao = []; });
  await espera(200);
  ok(await p.locator('.sequencia-recorde').count() === 0, 'sem missões: sem recorde');

  ok(!erros.length, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_sequencia: ${falhas} falha(s)` : 't_sequencia: OK');
  process.exit(falhas ? 1 : 0);
})();
