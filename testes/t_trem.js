// Teste guardado: brincadeira "Trem dos números" (js/tremregras.js = contas; js/telas/trem.js = tela).
// Uso: node testes/t_trem.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  // CONTAS: 300 rodadas sorteadas, todas coerentes
  const defeitos = await p.evaluate(() => {
    const d = [], teto = { 2: 30, 5: 100, 10: 200 };
    for (let i = 0; i < 300; i++) {
      const r = LB.tremRegras.sortearRodada();
      if (r.map(t => t.nivel).join('') !== '12344') d.push('ordem dos níveis');
      if (r[3].passo === r[4].passo) d.push('níveis 4 com o mesmo passo');
      r.forEach(t => {
        if (t.nivel <= 3 && t.passo !== [2, 5, 10][t.nivel - 1]) d.push('passo do nível');
        if (t.numeros.length !== 5) d.push('não tem 5 vagões');
        t.numeros.forEach((n, k) => {
          if (k && n - t.numeros[k - 1] !== t.passo) d.push('sequência quebrada');
          if (n < t.passo || n > teto[t.passo] || n % t.passo) d.push('número fora da faixa');
        });
        if (t.faltam.length !== (t.nivel === 4 ? 2 : 1)) d.push('quantidade de vazios');
        const pos = t.faltam.map(f => f.pos);
        if (new Set(pos).size !== pos.length || (pos.length === 2 && pos[1] - pos[0] < 2)) d.push('vazios repetidos ou lado a lado');
        t.faltam.forEach(f => {
          if (f.certa !== t.numeros[f.pos]) d.push('certa errada');
          if (new Set(f.opcoes).size !== 3 || !f.opcoes.includes(f.certa) || f.opcoes.some(o => o < 1)) d.push('opções ruins ' + f.opcoes);
        });
      });
    }
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'contas: ' + defeitos.join(' | '));

  // TELA: abre pela lista de brincadeiras
  await p.click('.bloco-menu.brincar');   // Matemática
  ok(await p.evaluate(() => (LB.nivel.faixa('jogo:trem') || []).join() === '1,2,3,4'), 'o trem tem nível próprio de 1 a 4 (js/nivel.js)');
  await p.evaluate(() => { LB.nivel.rodada = () => [1, 2, 3, 4, 4]; });   // rodada clássica para testar cada nível na tela (a automática: t_nivel e t_rodada)
  await p.click('text=Trem dos números');
  ok(await p.locator('.brincadeira-trem').count() === 1, 'abre o Trem dos números');
  const voltar = await p.locator('.cabecalho-app .btn-voltar').boundingBox();
  ok(voltar && voltar.x < 40 && voltar.width < 200, '"Voltar" no canto esquerdo');
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const clicar = n => p.click(`.opcoes-trem button:text-is("${n}")`);
  const certa = () => p.evaluate(() => LB.app.perguntaTrem.certa);

  // Trem 1: erra uma opção (sem estrela), depois acerta
  ok(await p.locator('.vagao.vazio').count() === 1 && (await p.locator('.vagao.vazio').innerText()).trim() === '?', 'um vagão vazio com "?"');
  const errada = await p.evaluate(() => LB.app.perguntaTrem.opcoes.find(o => o !== LB.app.perguntaTrem.certa));
  await clicar(errada);
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  await clicar(await certa());
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');
  ok(await p.locator('.vagao.vazio').count() === 0, 'vagão preenchido após acertar');
  await p.click('text=Próximo');

  // Trens 2 e 3
  for (let i = 0; i < 2; i++) { await clicar(await certa()); await p.click('text=Próximo'); }

  // Trem 4: dois vazios; só o 2º acerto dá estrela
  ok(await p.evaluate(() => LB.app.tremAtual.nivel) === 4 && await p.locator('.vagao.vazio').count() === 2, 'nível 4 tem 2 vagões vazios');
  const antes = await estrelas();
  await clicar(await certa());
  ok(await estrelas() === antes && await p.locator('.vagao.vazio').count() === 1, '1º vazio não dá estrela');
  await p.click('text=Próximo');
  await clicar(await certa());
  ok(await estrelas() === antes + 1, '2º vazio dá estrela');
  await p.click('text=Próximo');

  // Trem 5 e conclusão
  await clicar(await certa()); await p.click('text=Próximo');
  await clicar(await certa());
  await p.click('text=Concluir');
  ok(await p.evaluate(() => LB.app.tela === 'matematica'), 'rodada com erro: volta para a matéria (o desafio com erro não conta na meta)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  // Rodada PERFEITA: a meta já cumprida não trava; o jogo segue contando e o cartão fica em 100%
  ok(await p.evaluate(() => LB.app.progresso.trem && LB.app.progresso.trem.n === 4 && LB.app.concluidos.trem === true), 'o desafio com erro não conta: 4 de 5 contam e a meta do dia (3) está cumprida');
  await p.evaluate(() => LB.app.irPara('matematica'));
  await p.click('text=Trem dos números');
  for (let i = 0; i < 5; i++) {
    const vazios = await p.locator('.vagao.vazio').count();
    for (let k = 0; k < vazios; k++) { await clicar(await certa()); if (k < vazios - 1) await p.click('text=Próximo'); }
    if (i < 4) await p.click('text=Próximo');
  }
  await p.click('text=Concluir');
  ok(await p.evaluate(() => LB.app.tela === 'matematica' && LB.app.concluidos.trem === true && LB.app.progresso.trem.n === 9), 'rodada perfeita depois da meta: segue contando (9) e mantém o ✓');
  ok(await p.locator('.bloco-brincadeira:has-text("Trem dos números") .prog-pct:text-is("100%")').count() === 1, 'o cartão do Trem mostra 100%');

  // Filtros da lista: só em Matemática/Todas
  // Fica só na tela de Matemática (js/telas/materias.js)
  await p.evaluate(() => LB.app.irPara('portugues'));
  ok(await p.locator('.bloco-brincadeira:has-text("Trem dos números")').count() === 0, 'a outra matéria não mostra Trem dos números');
  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Trem dos números")').count() === 1, 'a matéria certa mostra Trem dos números');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_trem: ${falhas} falha(s)` : 't_trem: OK');
  process.exit(falhas ? 1 : 0);
})();
