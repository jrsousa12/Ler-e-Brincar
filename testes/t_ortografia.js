// Teste guardado: brincadeira "Escrever certo" (js/ortografiaregras.js = contas; js/telas/ortografia.js = tela).
// Uso: node testes/t_ortografia.js   (criado por build/nova-brincadeira.js; amplie ao mudar as contas)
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
      const r = LB.ortografiaRegras.sortearRodada();
      if (r.length !== 5 || new Set(r.map(x => x.palavra)).size !== 5) d.push('rodada sem 5 palavras diferentes');
      r.forEach(x => {
        if (typeof x.enunciado !== 'string' || typeof x.fala !== 'string' || !x.nivel) d.push('desafio sem enunciado, fala ou nível');
        if (!Array.isArray(x.opcoes) || new Set(x.opcoes).size < 2 || !x.opcoes.includes(x.certa)) d.push('opções ruins ' + x.opcoes);
        if (x.antes + x.certa + x.depois !== x.palavra || !x.dica) d.push('palavra mal montada ' + x.palavra);
      });
    }
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'contas: ' + defeitos.join(' | '));

  // TELA: abre pela lista de brincadeiras
  await p.click('.bloco-menu.ler');
  await p.click('.bloco-brincadeira:has-text("Escrever certo")');
  ok(await p.locator('.brincadeira-ortografia').count() === 1, 'abre a brincadeira');
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const clicar = v => p.click(`.opcoes-ortografia button:text-is("${v}")`);
  const certa = () => p.evaluate(() => LB.app.perguntaOrtografia.certa);

  const errada = await p.evaluate(() => LB.app.perguntaOrtografia.opcoes.find(o => o !== LB.app.perguntaOrtografia.certa));
  await clicar(errada);
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  await clicar(await certa());
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');
  for (let i = 0; i < 4; i++) { await p.click('.btn-proximo:has-text("Próxima")'); await clicar(await certa()); }
  await p.click('.btn-proximo:has-text("Concluir")');
  ok(await p.evaluate(() => LB.app.tela === 'portugues' && !LB.app.concluidos['ortografia']), 'rodada com erro: volta para a matéria sem marcar feito (só 100% de primeira conclui)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  // Fica só na tela da sua matéria (js/telas/materias.js)
  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Escrever certo")').count() === 0, 'a outra matéria não mostra a brincadeira');
  await p.evaluate(() => LB.app.irPara('portugues'));
  ok(await p.locator('.bloco-brincadeira:has-text("Escrever certo")').count() === 1, 'a matéria certa mostra a brincadeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_ortografia: ${falhas} falha(s)` : 't_ortografia: OK');
  process.exit(falhas ? 1 : 0);
})();
