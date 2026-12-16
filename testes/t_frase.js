// Teste guardado: brincadeira "Monte a frase" (js/fraseregras.js = frases e peças; js/telas/frase.js = tela).
// Uso: node testes/t_frase.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  // REGRAS: frases bem escritas, 12 por nível, rodadas sem repetir, peças nunca já em ordem
  const defeitos = await p.evaluate(() => {
    const d = [], R = LB.fraseRegras;
    [1, 2, 3].forEach(n => { if (R.FRASES.filter(f => f.nivel === n).length < 5) d.push('poucas frases no nível ' + n); });
    R.FRASES.forEach(f => {
      if (!/^[A-ZÁÉÍÓÚÂÊÔ]/.test(f.frase) || !/[.?!]$/.test(f.frase)) d.push('sem maiúscula ou ponto: ' + f.frase);
      if (!f.emoji) d.push('sem figura: ' + f.frase);
    });
    for (let i = 0; i < 300; i++) {
      const r = R.sortearRodada([3, 3, 3, 3, 3]);
      if (r.length !== 5 || new Set(r.map(x => x.frase)).size !== 5) d.push('rodada repetida');
      R.sortearRodada().forEach(x => {
        if (x.pecas.map(p => p.texto).sort().join() !== [...x.palavras].sort().join()) d.push('peças erradas ' + x.frase);
        if (x.pecas.every((p, k) => p.texto === x.palavras[k])) d.push('peças já em ordem ' + x.frase);
      });
    }
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'regras: ' + defeitos.join(' | '));

  // TELA: abre pela lista de brincadeiras
  await p.click('.bloco-menu.ler');
  await p.click('.bloco-brincadeira:has-text("Monte a frase")');
  ok(await p.locator('.brincadeira-frase').count() === 1, 'abre a brincadeira');
  // Tirar uma palavra da frase: volta para as peças (só enquanto não acertou)
  const tirou = await p.evaluate(() => {
    const pecas = LB.app.pecasFrase, casas = LB.app.casasFrase;
    if (!pecas.length) return 'sem rodada';
    const peca = pecas[0];
    LB.app.porPalavraFrase(peca);
    const i = LB.app.casasFrase.findIndex(c => c && c.id === peca.id);
    if (i < 0) return 'não entrou';
    const antes = LB.app.pecasFrase.length;
    LB.app.tirarPalavraFrase(i);
    LB.app.tirarPalavraFrase(i);   // casa já vazia: nada
    return LB.app.casasFrase[i] === null && LB.app.pecasFrase.length === antes + 1 ? 'ok' : 'não voltou';
  });
  ok(tirou === 'ok', 'tirar a palavra devolve às peças: ' + tirou);
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const pecas = () => p.locator('.pecas-frase button');
  // toca nas peças na ordem dada (índice da peça pelo texto, sem repetir a mesma)
  async function montar(ordem) {
    for (const t of ordem) await pecas().filter({ hasText: new RegExp('^\\s*' + t.replace(/[.?!]/g, '\\$&') + '\\s*$') }).first().click();
  }
  const palavras = () => p.evaluate(() => LB.app.atualFrase.palavras);

  // Erro: monta invertido; as certas ficam, as erradas voltam, sem estrela
  const w = await palavras();
  await montar([...w].reverse());
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  const ficaram = await p.evaluate(() => LB.app.casasFrase.filter(Boolean).length);
  const esperado = w.filter((t, i) => t === [...w].reverse()[i]).length;
  ok(ficaram === esperado, 'só as palavras no lugar certo ficam: ' + ficaram + ' de ' + esperado);
  // completa o que falta, na ordem certa
  const faltam = await p.evaluate(() => LB.app.atualFrase.palavras.filter((t, i) => !LB.app.casasFrase[i]));
  await montar(faltam);
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');
  for (let i = 0; i < 4; i++) { await p.click('.btn-proximo:has-text("Próxima")'); await montar(await palavras()); }
  await p.click('.btn-proximo:has-text("Concluir")');
  ok(await p.evaluate(() => LB.app.tela === 'portugues'), 'rodada com erro: volta para a matéria (o desafio com erro não conta na meta)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Monte a frase")').count() === 0, 'a outra matéria não mostra a brincadeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  await b.close();
  console.log(falhas ? `t_frase: ${falhas} falha(s)` : 't_frase: OK');
  process.exit(falhas ? 1 : 0);
})();
