// Teste guardado: brincadeira "Monte a Palavra" (js/telas/silabas.js) no navegador.
// Uso: node testes/t_silabas.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  await p.click('.bloco-menu.ler');   // Português
  await p.click('text=Monte a Palavra');
  ok(await p.locator('.brincadeira-silabas').count() === 1, 'abre a brincadeira');
  const nSil = await p.evaluate(() => LB.app.palavraSilabas.silabas.length);
  ok(await p.locator('.slot-bloco').count() === nSil && await p.locator('.bloco-silaba').count() > nSil, 'um espaço por sílaba e blocos extras');

  const atual = () => p.evaluate(() => ({ s: [...LB.app.palavraSilabas.silabas], n: LB.app.palavrasSilabas.length }));
  const montar = async lista => { for (const s of lista) await p.locator(`.bloco-silaba >> text="${s}"`).first().click(); };
  let { s, n } = await atual();
  ok(n === 5, 'rodada com 5 palavras');
  ok(await p.locator('.slot-bloco').count() === s.length, 'um espaço por sílaba');
  ok(await p.locator('.bloco-silaba').count() === s.length + 2, 'sílabas certas + 2 para confundir');
  const estrelas = await p.evaluate(() => LB.app.estrelas);
  // Erro: monta na ordem ao contrário
  await montar([...s].reverse());
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1, 'ordem errada pede nova tentativa');
  for (let i = 0; i < s.length; i++) await p.click('.slot-bloco >> nth=' + i);
  ok(await p.locator('.bloco-silaba').count() === s.length + 2, 'sílabas voltam ao banco');
  await montar(s);
  ok(await p.locator('.feedback-jogo.correto').count() === 1, 'palavra certa');
  ok(await p.evaluate(() => LB.app.estrelas) === estrelas + 1, 'ganha 1 estrela');
  const id1 = await p.evaluate(() => LB.app.palavraSilabas.id);
  ok(await p.evaluate(id => !((LB.app.progresso.silabas || {}).ok || []).includes(id), id1), 'palavra com erro antes não conta no banco do jogo');

  // Resolve as outras e conclui
  for (let k = 1; k < n; k++) {
    await p.click('text=Próxima');
    ({ s } = await atual());
    await montar(s);
  }
  await p.click('text=Concluir');
  ok(await p.evaluate(() => LB.app.tela === 'portugues'), 'rodada com erro: volta para a matéria (o desafio com erro não conta na meta)');
  // Concluir pode abrir a festa de nível ou um selo novo: a comemoração cobre a tela até ser fechada
  // (aparece com atraso, e vários vêm em fila): espera e fecha todas
  await p.waitForTimeout(1200);
  while (await p.locator('.caixa-fundo button:has-text("Oba")').count()) { await p.click('.caixa-fundo button:has-text("Oba")'); await p.waitForTimeout(600); }
  while (await p.evaluate(() => !!LB.app.seloNovo)) {
    await p.evaluate(() => LB.app.fecharSeloNovo());
    await p.waitForTimeout(600);
  }
  // Nova rodada evita as palavras já acertadas
  await p.click('text=Monte a Palavra');
  ok(await p.evaluate(() => LB.app.palavrasSilabas.every(w => !((LB.app.progresso.silabas || {}).ok || []).includes(w.id))), 'nova rodada traz palavras ainda não acertadas de primeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_silabas: ${falhas} falha(s)` : 't_silabas: OK');
  process.exit(falhas ? 1 : 0);
})();
