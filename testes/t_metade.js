// Teste guardado: brincadeira "Metade e terço" (js/metaderegras.js = contas; js/metadedesenho.js = SVG; js/telas/metade.js = tela).
// Uso: node testes/t_metade.js   (amplie ao mudar as contas)
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  // CONTAS: 300 rodadas sorteadas, todas coerentes
  const defeitos = await p.evaluate(() => {
    const R = LB.metadeRegras, d = [];
    for (let i = 0; i < 300; i++) {
      const r = R.sortearRodada([undefined, [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3], [4, 4, 4, 4, 4]][i % 5]);
      if (r.length !== 5) d.push('rodada sem 5 desafios');
      if (i % 5 === 1 && new Set(r.map(x => x.tipo)).size < 2) d.push('nível 1 sem revezar tipos');
      r.forEach(x => {
        if (!R.NIVEIS[x.nivel].divisores.includes(x.divisor)) d.push('divisor fora do nível ' + x.nivel + ': ' + x.divisor);
        if (typeof x.enunciado !== 'string' || typeof x.fala !== 'string' || typeof x.final !== 'string') d.push('sem enunciado, fala ou final');
        if (!x.opcoes.includes(x.certa) || new Set(x.opcoes).size !== x.opcoes.length) d.push('opções ruins ' + x.opcoes);
        if (x.tipo === 'iguais') {
          if (x.opcoes.length !== 3) d.push('iguais sem 3 figuras');
          const certas = x.opcoes.filter(o => R.ehIgual(x.figuras[o].cortes) && x.figuras[o].cortes.length - 1 === x.divisor);
          if (certas.length !== 1 || certas[0] !== x.certa) d.push('iguais: certa não é a única com ' + x.divisor + ' partes iguais');
          x.opcoes.forEach(o => { if (o !== x.certa && !x.explica[o]) d.push('iguais sem explicação do erro'); });
        }
        if (x.nivel === 4 && x.tipo === 'dividir' && (x.cada < 5 || x.cada > 8)) d.push('nível 4: cada um ganha 5 a 8');
        if (x.tipo === 'dividir' && (x.cada * x.divisor !== x.total || x.certa !== x.cada || x.opcoes.length !== 3)) d.push('dividir errado ' + x.total + '/' + x.divisor);
        if (x.tipo === 'parte') {
          if (x.nivel === 1) d.push('parte no nível 1');
          if (x.certa !== R.PARTES[x.divisor].nome || x.figura.pintada < 0 || x.figura.pintada >= x.divisor) d.push('parte errada');
          if (x.opcoes.length !== R.NIVEIS[x.nivel].divisores.length) d.push('parte com opções a mais');
        }
      });
    }
    // Desenho: pizza e chocolate com uma peça por parte, a pintada em destaque
    const svg = LB.metadeDesenho.desenhar({ forma: 'pizza', cortes: [0, 1 / 3, 2 / 3, 1], pintada: 1 });
    if ((svg.match(/<path d="M50 50 L/g) || []).length !== 3 || (svg.match(/fill="url\(#mt-pintada\)"/g) || []).length !== 1) d.push('pizza mal desenhada');
    const choc = LB.metadeDesenho.desenhar({ forma: 'chocolate', cortes: [0, 0.5, 1], pintada: -1 });
    if ((choc.match(/fill="url\(#mt-choc\)"/g) || []).length !== 2 || /fill="url\(#mt-pintada\)"/.test(choc)) d.push('chocolate mal desenhado');
    // casos que o sorteio pode não trazer (o robô do GitHub sorteia diferente): fatia maior que a metade, chocolate pintado, sem figura
    if (!/A41 41 0 1 1/.test(LB.metadeDesenho.desenhar({ forma: 'pizza', cortes: [0, 0.75, 1], pintada: 0 }))) d.push('fatia maior que a metade sem o arco grande');
    if ((LB.metadeDesenho.desenhar({ forma: 'chocolate', cortes: [0, 0.5, 1], pintada: 1 }).match(/fill="url\(#mt-pintada\)"/g) || []).length !== 1) d.push('chocolate com pedaço pintado');
    if (LB.metadeDesenho.desenhar(null) !== '') d.push('sem figura: nada');
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'contas: ' + defeitos.join(' | '));

  // TELA: abre pela lista de brincadeiras
  await p.click('.bloco-menu.brincar');
  await p.click('.bloco-brincadeira:has-text("Metade e terço")');
  ok(await p.locator('.brincadeira-metade').count() === 1, 'abre a brincadeira');
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const botao = v => p.evaluate(v => LB.app.perguntaMetade.opcoes.indexOf(v), v)
    .then(i => p.locator('.opcoes-metade button').nth(i));
  const certa = () => p.evaluate(() => LB.app.perguntaMetade.certa);

  // Sempre começa no tipo "dividir" para conferir os grupos de amigos
  await p.evaluate(() => { LB.app.listaMetade[0] = LB.metadeRegras.desafioDividir(1, 2); LB.app.indiceMetade = 0; });
  await p.waitForTimeout(100);
  ok(await p.locator('.objetos-metade span').count() === await p.evaluate(() => LB.app.atualMetade.total), 'mostra todos os objetos');
  const errada = await p.evaluate(() => LB.app.perguntaMetade.opcoes.find(o => o !== LB.app.perguntaMetade.certa));
  await (await botao(errada)).click();
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  await (await botao(await certa())).click();
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');
  ok(await p.locator('.grupo-metade').count() === 2, 'no acerto, os objetos aparecem em 2 grupos');

  // Figuras: o desafio "iguais" mostra 3 desenhos
  await p.evaluate(() => { LB.app.listaMetade[1] = LB.metadeRegras.desafioIguais(3, 4); });
  await p.click('.btn-proximo:has-text("Próximo")');
  ok(await p.locator('.figuras-metade svg').count() === 3, 'iguais: 3 figuras desenhadas');
  for (let i = 0; i < 4; i++) {
    if (i) await p.click('.btn-proximo:has-text("Próximo")');
    await (await botao(await certa())).click();
  }
  await p.click('.btn-proximo:has-text("Concluir")');
  ok(await p.evaluate(() => LB.app.tela === 'matematica'), 'rodada com erro: volta para a matéria (o desafio com erro não conta na meta)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  // Fica só na tela da sua matéria (js/telas/materias.js)
  await p.evaluate(() => LB.app.irPara('portugues'));
  ok(await p.locator('.bloco-brincadeira:has-text("Metade e terço")').count() === 0, 'a outra matéria não mostra a brincadeira');
  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Metade e terço")').count() === 1, 'a matéria certa mostra a brincadeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_metade: ${falhas} falha(s)` : 't_metade: OK');
  process.exit(falhas ? 1 : 0);
})();
