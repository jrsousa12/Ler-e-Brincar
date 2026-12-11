// Teste guardado: brincadeira "Pontuação" (js/pontuacaoregras.js = contas; js/telas/pontuacao.js = tela).
// Uso: node testes/t_pontuacao.js   (criado por build/nova-brincadeira.js; amplie ao mudar as contas)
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
      const r = LB.pontuacaoRegras.sortearRodada(i % 2 ? [1, 1, 2, 2, 3] : undefined);
      if (new Set(r.map(x => x.frase)).size !== 5) d.push('frase repetida na rodada');
      if (r.length !== 5) d.push('rodada sem 5 desafios');
      r.forEach(x => {
        if (typeof x.enunciado !== 'string' || typeof x.fala !== 'string' || !x.nivel) d.push('desafio sem enunciado, fala ou nível');
        if (!Array.isArray(x.opcoes) || new Set(x.opcoes).size !== (x.nivel === 3 ? 3 : 2) || !x.opcoes.includes(x.certa)) d.push('opções ruins ' + x.opcoes);
        if (x.texto + x.certa !== x.frase || /[.?!]$/.test(x.texto) || !x.emoji) d.push('frase mal montada ' + x.frase);
      });
    }
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'contas: ' + defeitos.join(' | '));

  // TELA: abre pela lista de brincadeiras
  await p.click('.bloco-menu.ler');
  await p.click('.bloco-brincadeira:has-text("Pontuação")');
  ok(await p.locator('.brincadeira-pontuacao').count() === 1, 'abre a brincadeira');
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const clicar = v => p.locator('.opcoes-pontuacao button').filter({ has: p.locator(`.marca-pontuacao:text-is("${v}")`) }).click();
  const certa = () => p.evaluate(() => LB.app.perguntaPontuacao.certa);

  const errada = await p.evaluate(() => LB.app.perguntaPontuacao.opcoes.find(o => o !== LB.app.perguntaPontuacao.certa));
  await clicar(errada);
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  await clicar(await certa());
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');
  for (let i = 0; i < 4; i++) { await p.click('.btn-proximo:has-text("Próxima")'); await clicar(await certa()); }
  await p.click('.btn-proximo:has-text("Concluir")');
  ok(await p.evaluate(() => LB.app.tela === 'portugues' && !LB.app.concluidos['pontuacao']), 'rodada com erro: volta para a matéria sem marcar feito (só 100% de primeira conclui)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  // Fica só na tela da sua matéria (js/telas/materias.js)
  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Pontuação")').count() === 0, 'a outra matéria não mostra a brincadeira');
  await p.evaluate(() => LB.app.irPara('portugues'));
  ok(await p.locator('.bloco-brincadeira:has-text("Pontuação")').count() === 1, 'a matéria certa mostra a brincadeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_pontuacao: ${falhas} falha(s)` : 't_pontuacao: OK');
  process.exit(falhas ? 1 : 0);
})();
