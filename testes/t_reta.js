// Teste guardado: brincadeira "Reta numérica" (js/retaregras.js = contas; js/telas/reta.js = tela).
// Uso: node testes/t_reta.js   (amplie ao mudar as contas)
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  // CONTAS: 400 rodadas sorteadas, todas coerentes
  const defeitos = await p.evaluate(() => {
    const R = LB.retaRegras, d = [];
    for (let i = 0; i < 400; i++) {
      const r = R.sortearRodada([undefined, [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3], [4, 4, 4, 4, 4]][i % 5]);
      if (r.length !== 5) d.push('rodada sem 5 desafios');
      if (new Set(r.map(x => x.inicio)).size !== 5) d.push('início repetido');
      r.forEach(x => {
        const m = x.marcas;
        if (m.length !== R.MARCAS || m.some((v, k) => k && v - m[k - 1] !== x.passo) || m[0] < 0) d.push('marcas ruins ' + m);
        if (!m.includes(x.inicio) || !m.includes(x.certa) || x.opcoes !== m) d.push('início ou chegada fora da reta ' + m);
        if (x.nivel === 1 && (x.passo !== 1 || Math.abs(x.certa - x.inicio) !== 1 || !['antes', 'depois'].includes(x.tipo))) d.push('nível 1 errado');
        if (x.nivel === 2 && x.passo !== 1) d.push('nível 2 sem passo 1');
        if (x.nivel === 3 && x.passo !== 10) d.push('nível 3 sem passo 10');
        if (x.nivel === 4 && (x.passo !== 100 || x.certa < 100 || x.certa > 999)) d.push('nível 4: pulos de 100, entre 100 e 999 (' + x.inicio + ' → ' + x.certa + ')');
        if (x.nivel > 1) {
          const esperado = x.inicio + (x.tipo === 'frente' ? 1 : -1) * x.pulos * x.passo;
          if (x.certa !== esperado || x.pulos < 2 || x.pulos > 4 || x.certa < 0) d.push('pulos errados ' + x.conta);
        }
        if (typeof x.enunciado !== 'string' || typeof x.fala !== 'string' || typeof x.final !== 'string') d.push('sem textos');
      });
    }
    // Dicas do erro
    const f = { tipo: 'frente', inicio: 23, certa: 26, passo: 1, pulos: 3 };
    if (!/2 pulos\. O sapo dá 3/.test(R.dica(f, 25))) d.push('dica contar pulos: ' + R.dica(f, 25));
    if (!/vai para trás/.test(R.dica(f, 21))) d.push('dica lado errado: ' + R.dica(f, 21));
    if (!/onde o sapo está/.test(R.dica(f, 23))) d.push('dica no início: ' + R.dica(f, 23));
    if (!/esquerda/.test(R.dica({ tipo: 'antes', inicio: 10, certa: 9 }, 11))) d.push('dica antes');
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'contas: ' + defeitos.join(' | '));

  // TELA: abre pela lista de brincadeiras
  await p.click('.bloco-menu.brincar');
  await p.click('.bloco-brincadeira:has-text("Reta numérica")');
  ok(await p.locator('.brincadeira-reta').count() === 1, 'abre a brincadeira');
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const tocar = v => p.locator('.ponto-reta', { has: p.locator(`.numero-reta:text-is("${v}")`) }).click();
  const certa = () => p.evaluate(() => LB.app.perguntaReta.certa);

  // 1º desafio: pulos para frente, para ver a dica e os arcos
  await p.evaluate(() => { const d = LB.retaRegras.pulos(2); d.opcoes = d.marcas; LB.app.listaReta[0] = d; });
  await p.waitForTimeout(100);
  ok(await p.locator('.ponto-reta').count() === 9 && await p.locator('.ponto-reta.inicio').count() === 1, 'reta com 9 pontos e o início marcado');
  const inicio = await p.evaluate(() => LB.app.atualReta.inicio);
  await tocar(inicio);
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  await tocar(await certa());
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');
  ok(await p.locator('.arco-reta').count() === await p.evaluate(() => LB.app.atualReta.pulos), 'um arco por pulo');
  // pulo para trás de propósito (o sorteio pode dar só para frente): o arco vai da direita para a esquerda
  ok(await p.evaluate(() => { const a = LB.app.arcosReta({ marcas: [0, 1, 2, 3], inicio: 3, certa: 1, pulos: 2, passo: 1 }); return a.length === 2 && a[0].de > a[0].ate && a[1].ate < a[1].de; }), 'pulo para trás: arcos da direita para a esquerda');
  for (let i = 0; i < 4; i++) { await p.click('.btn-proximo:has-text("Próximo")'); await tocar(await certa()); }
  await p.click('.btn-proximo:has-text("Concluir")');
  ok(await p.evaluate(() => LB.app.tela === 'matematica'), 'rodada com erro: volta para a matéria (o desafio com erro não conta na meta)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  // Fica só na tela da sua matéria (js/telas/materias.js)
  await p.evaluate(() => LB.app.irPara('portugues'));
  ok(await p.locator('.bloco-brincadeira:has-text("Reta numérica")').count() === 0, 'a outra matéria não mostra a brincadeira');
  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Reta numérica")').count() === 1, 'a matéria certa mostra a brincadeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_reta: ${falhas} falha(s)` : 't_reta: OK');
  process.exit(falhas ? 1 : 0);
})();
