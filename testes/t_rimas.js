// Teste guardado: brincadeira "Caça-rimas" (js/rimasregras.js = contas; js/telas/rimas.js = tela).
// Uso: node testes/t_rimas.js   (criado por build/nova-brincadeira.js; amplie ao mudar as contas)
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  // CONTAS: 300 rodadas sorteadas, todas coerentes
  const defeitos = await p.evaluate(() => {
    const d = [];
    for (let i = 0; i < 300; i++) {
      const r = LB.rimasRegras.sortearRodada(i % 2 ? [3, 3, 3, 3, 3] : undefined);
      if (new Set(r.map(x => x.final)).size !== 5) d.push('rodada com rima repetida');
      if (r.length !== 5) d.push('rodada sem 5 desafios');
      r.forEach(x => {
        if (typeof x.enunciado !== 'string' || typeof x.fala !== 'string' || !x.nivel) d.push('desafio sem enunciado, fala ou nível');
        if (!Array.isArray(x.opcoes) || new Set(x.opcoes).size !== (x.nivel === 3 ? 4 : 3) || !x.opcoes.includes(x.certa)) d.push('opções ruins ' + x.opcoes);
        const R = LB.rimasRegras, fim = w => R.PALAVRAS.find(q => q.palavra === w).final;
        if (fim(x.certa) !== x.final || x.certa === x.alvo) d.push('certa não rima ' + x.alvo + '/' + x.certa);
        if (x.opcoes.filter(o => fim(o) === x.final).length !== 1) d.push('mais de uma rima ' + x.opcoes);
        if (x.opcoes.some(o => !R.EMOJI[o])) d.push('opção sem figura ' + x.opcoes);
      });
    }
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'contas: ' + defeitos.join(' | '));

  // TELA: abre pela lista de brincadeiras
  await p.click('.bloco-menu.ler');
  await p.click('.bloco-brincadeira:has-text("Caça-rimas")');
  ok(await p.locator('.brincadeira-rimas').count() === 1, 'abre a brincadeira');
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const clicar = v => p.locator('.opcoes-rimas button').filter({ hasText: new RegExp('(^|[^A-ZÃÇÁÉÍÓÚ])' + v + '\\s*$') }).first().click();
  const certa = () => p.evaluate(() => LB.app.perguntaRimas.certa);

  const errada = await p.evaluate(() => LB.app.perguntaRimas.opcoes.find(o => o !== LB.app.perguntaRimas.certa));
  await clicar(errada);
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  await clicar(await certa());
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');
  for (let i = 0; i < 4; i++) { await p.click('.btn-proximo:has-text("Próxima")'); await clicar(await certa()); }
  await p.click('.btn-proximo:has-text("Concluir")');
  ok(await p.evaluate(() => LB.app.tela === 'portugues' && !LB.app.concluidos['rimas']), 'rodada com erro: volta para a matéria sem marcar feito (só 100% de primeira conclui)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  // Fica só na tela da sua matéria (js/telas/materias.js)
  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Caça-rimas")').count() === 0, 'a outra matéria não mostra a brincadeira');
  await p.evaluate(() => LB.app.irPara('portugues'));
  ok(await p.locator('.bloco-brincadeira:has-text("Caça-rimas")').count() === 1, 'a matéria certa mostra a brincadeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_rimas: ${falhas} falha(s)` : 't_rimas: OK');
  process.exit(falhas ? 1 : 0);
})();
