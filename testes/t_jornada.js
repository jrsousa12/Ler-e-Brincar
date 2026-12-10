// Teste guardado: Mapa da jornada (Fase 14, etapa 9). Regras em js/jornada.js, tela js/telas/jornada.js.
// Uso: node testes/t_jornada.js   (a festa do trecho completo é conferida em t_celebracoes)
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);
  const espera = ms => p.waitForTimeout(ms);

  // Regras: 10 ⭐ por casinha, 10 casinhas por trecho, paisagens recomeçam
  const r = await p.evaluate(() => {
    const J = LB.jornada;
    return {
      zero: J.posicao(0), nove: J.posicao(9), dez: J.posicao(10), q95: J.posicao(95),
      cem: J.posicao(100), volta: J.posicao(J.POR_TRECHO * J.PAISAGENS.length + 15),
      ch: J.chegadas(250).map(c => c.id), pontos: J.PONTOS.length
    };
  });
  ok(r.zero.trecho === 0 && r.zero.casa === 0 && r.zero.faltamCasa === 10, '0 ⭐: começo, faltam 10');
  ok(r.nove.casa === 0 && r.nove.faltamCasa === 1, '9 ⭐: ainda na 1ª casinha, falta 1');
  ok(r.dez.casa === 1, '10 ⭐: 2ª casinha');
  ok(r.q95.casa === 9 && r.q95.faltamPresente === 5, '95 ⭐: última casinha, faltam 5 para o presente');
  ok(r.cem.trecho === 1 && r.cem.casa === 0 && r.cem.paisagem.nome === 'Rio', '100 ⭐: trecho 2 (Rio)');
  ok(r.volta.paisagem.nome === 'Floresta' && r.volta.casa === 1, 'depois da última paisagem, recomeça na Floresta');
  ok(r.ch.join() === 'jornada:1,jornada:2', '250 ⭐: dois trechos completos');
  ok(r.pontos === 11, '10 casinhas + presente na trilha');

  // Tela: botão em Prêmios, trilha, capivara na casinha certa, aba Prêmios acesa
  await p.evaluate(() => { localStorage.removeItem('lb-jornada-vista'); LB.app.estrelas = 37; LB.app.irPara('premios'); });
  await espera(200);
  await p.click('.bloco-brincadeira >> text=Minha jornada');
  await espera(300);
  ok(await p.evaluate(() => LB.app.tela) === 'jornada', 'Prêmios abre a jornada');
  ok((await p.locator('.nav-inferior a.ativo').innerText()).includes('Prêmios'), 'aba Prêmios acesa');
  ok(await p.locator('.jornada-casa').count() === 11, '11 lugares na trilha');
  ok(await p.locator('.jornada-casa.casa-feita').count() === 3 && await p.locator('.jornada-casa.casa-aqui').count() === 1, '37 ⭐: 3 casinhas feitas e a 4ª com a capivara');
  ok((await p.textContent('.jornada-falta')).includes('3 ⭐'), '37 ⭐: faltam 3 para a próxima');
  ok(await p.locator('.jornada-capivara svg').count() === 1, 'capivara desenhada');
  ok(await p.locator('.jornada-paisagem').count() === 6, 'faixa com as 6 paisagens');

  // Animação: voltando com mais estrelas, a capivara sai da casinha vista e anda até a nova
  await p.evaluate(() => { LB.app.irPara('premios'); LB.app.estrelas = 62; });
  await espera(100);
  await p.evaluate(() => LB.app.irPara('jornada'));
  await espera(100);
  const xAntes = await p.evaluate(() => LB.app.jornada.capivaraEm.x);
  await espera(700);
  const xDepois = await p.evaluate(() => LB.app.jornada.capivaraEm.x);
  ok(xAntes === LB_X(3) && xDepois === LB_X(6), `capivara anda da casinha 4 até a 7 (${xAntes} → ${xDepois})`);
  function LB_X(i) { return [22, 50, 78, 70, 42, 18, 34, 62, 82, 60, 32][i]; }

  // Última casinha: fala do presente
  await p.evaluate(() => { LB.app.estrelas = 196; LB.app.irPara('premios'); });
  await espera(100);
  await p.evaluate(() => LB.app.irPara('jornada'));
  await espera(300);
  ok((await p.textContent('.jornada-falta')).includes('presente'), '196 ⭐: faltam 4 para o presente');
  ok((await p.textContent('.jornada-titulo')).includes('Rio'), '196 ⭐: no Rio');

  // Voltar leva a Prêmios (antes, fecha as festas dos selos e do trecho ganhos no caminho)
  await espera(1000);
  while (await p.locator('.caixa-selo').count()) { await p.click('.caixa-selo >> text=Oba!'); await espera(600); }
  await p.click('#slot-voltar .btn-voltar');
  await espera(200);
  ok(await p.evaluate(() => LB.app.tela) === 'premios', 'Voltar leva a Prêmios');

  ok(!erros.length, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_jornada: ${falhas} falha(s)` : 't_jornada: OK');
  process.exit(falhas ? 1 : 0);
})();
