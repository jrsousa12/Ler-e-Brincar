// Teste guardado: brincadeira "Par ou ímpar" (js/parimparregras.js = contas; js/telas/parimpar.js = tela).
// Uso: node testes/t_parimpar.js   (amplie ao mudar as contas)
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  // CONTAS: 400 rodadas sorteadas, todas coerentes
  const defeitos = await p.evaluate(() => {
    const R = LB.parimparRegras, d = [];
    for (let i = 0; i < 400; i++) {
      const r = R.sortearRodada([undefined, [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3], [4, 4, 4, 4, 4]][i % 5]);
      if (r.length !== 5) d.push('rodada sem 5 desafios');
      if (new Set(r.map(x => x.numero)).size !== 5) d.push('número repetido');
      if (new Set(r.map(x => x.certa)).size !== 2) d.push('rodada só de par ou só de ímpar');
      r.forEach(x => {
        const [min, max] = R.FAIXA[x.nivel];
        if (x.numero < min || x.numero > max) d.push('fora da faixa ' + x.numero);
        if (x.certa !== (x.numero % 2 ? 'ímpar' : 'par')) d.push('certa errada ' + x.numero);
        if (x.montar !== (x.nivel === 1)) d.push('montar só no nível 1');
        if (!x.opcoes.includes(x.certa) || x.opcoes.length !== 2) d.push('opções ruins');
        if (typeof x.enunciado !== 'string' || typeof x.fala !== 'string' || typeof x.final !== 'string') d.push('sem textos');
      });
    }
    if (R.porque(7, 1) !== '7 é ímpar: deu 3 pares e sobrou 1.') d.push('porque 7: ' + R.porque(7, 1));
    if (R.porque(2, 2) !== '2 é par: deu 1 par e não sobrou nenhum.') d.push('porque 2: ' + R.porque(2, 2));
    if (R.porque(48, 3) !== '48 termina em 8, então é par.') d.push('porque 48: ' + R.porque(48, 3));
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'contas: ' + defeitos.join(' | '));

  // TELA: rodada fixa que começa com 5 objetos no nível 1 (formar pares; sobra 1)
  await p.evaluate(() => {
    const R = LB.parimparRegras, original = R.sortearRodada;
    R.sortearRodada = niveis => { R.sortearRodada = original; const r = original(niveis); r[0] = R.desafio(1, 5); return r; };
  });
  await p.click('.bloco-menu.brincar');
  await p.click('.bloco-brincadeira:has-text("Par ou ímpar")');
  ok(await p.locator('.brincadeira-parimpar').count() === 1, 'abre a brincadeira');
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const responder = v => p.locator('.opcoes-parimpar button', { hasText: v === 'par' ? /^Par/ : /^Ímpar/ }).click();
  const certa = () => p.evaluate(() => LB.app.perguntaParimpar.certa);

  ok(await p.locator('.objeto-parimpar').count() === 5 && await p.locator('.opcoes-parimpar').count() === 0, 'nível 1: 5 objetos, sem botões antes dos pares');
  await p.locator('.objeto-parimpar').nth(0).click();
  ok(await p.locator('.objeto-parimpar.tocado').count() === 1, 'primeiro toque marca o objeto');
  await p.locator('.objeto-parimpar').nth(0).click();
  ok(await p.locator('.objeto-parimpar.tocado').count() === 0, 'tocar de novo desmarca');
  while (await p.locator('.objeto-parimpar').count() > 1) {
    await p.locator('.objeto-parimpar').nth(0).click();
    await p.locator('.objeto-parimpar').nth(1).click();
  }
  ok(await p.locator('.dupla-parimpar').count() === 2 && await p.locator('.sozinho-parimpar').count() === 1, '2 pares e 1 sozinho');
  ok(await p.locator('.opcoes-parimpar').count() === 1, 'com os pares feitos, aparecem Par e Ímpar');
  const errada = await p.evaluate(() => LB.app.perguntaParimpar.opcoes.find(o => o !== LB.app.perguntaParimpar.certa));
  await responder(errada);
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  await responder(await certa());
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');

  async function resolver() {
    while (await p.locator('.objeto-parimpar').count() > 1) {
      await p.locator('.objeto-parimpar').nth(0).click();
      await p.locator('.objeto-parimpar').nth(1).click();
    }
    await responder(await certa());
  }
  for (let i = 0; i < 4; i++) { await p.click('.btn-proximo:has-text("Próximo")'); await resolver(); }
  await p.click('.btn-proximo:has-text("Concluir")');
  ok(await p.evaluate(() => LB.app.tela === 'matematica' && !LB.app.concluidos['parimpar']), 'rodada com erro: volta para a matéria sem marcar feito (só 100% de primeira conclui)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  // Fica só na tela da sua matéria (js/telas/materias.js)
  await p.evaluate(() => LB.app.irPara('portugues'));
  ok(await p.locator('.bloco-brincadeira:has-text("Par ou ímpar")').count() === 0, 'a outra matéria não mostra a brincadeira');
  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Par ou ímpar")').count() === 1, 'a matéria certa mostra a brincadeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_parimpar: ${falhas} falha(s)` : 't_parimpar: OK');
  process.exit(falhas ? 1 : 0);
})();
