// Teste guardado: brincadeira "Material dourado" (js/douradoregras.js = contas; js/telas/dourado.js = tela).
// Uso: node testes/t_dourado.js   (amplie ao mudar as contas)
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  // CONTAS: 300 rodadas sorteadas, todas coerentes
  const defeitos = await p.evaluate(() => {
    const R = LB.douradoRegras, d = [];
    const faixa = { 1: [11, 49], 2: [111, 399], 3: [101, 990], 4: [400, 999] };
    for (let i = 0; i < 300; i++) {
      const r = R.sortearRodada([undefined, [3, 3, 3, 3, 3], [4, 4, 4, 4, 4]][i % 3]);
      if (r.length !== 5) d.push('rodada sem 5 desafios');
      if (new Set(r.map(x => x.numero)).size !== 5) d.push('número repetido');
      r.forEach(x => {
        const [min, max] = faixa[x.nivel];
        if (x.numero < min || x.numero > max) d.push('fora da faixa do nível ' + x.nivel + ': ' + x.numero);
        if (x.nivel === 2 && /0/.test(String(x.numero))) d.push('nível 2 com zero ' + x.numero);
        if (x.nivel === 3 && !/0/.test(String(x.numero))) d.push('nível 3 sem zero ' + x.numero);
        if (x.placas !== (x.numero >= 100)) d.push('placas erradas ' + x.numero);
        if (typeof x.enunciado !== 'string' || typeof x.fala !== 'string') d.push('sem enunciado ou fala');
        if (x.tipo === 'ler') {
          if (R.valor(x.mesa) !== x.numero) d.push('mesa do ler não mostra ' + x.numero);
          if (!Array.isArray(x.opcoes) || new Set(x.opcoes).size !== 3 || !x.opcoes.includes(x.certa)) d.push('opções ruins ' + x.opcoes);
        }
      });
      if (i % 3 && !r.some(x => x.tipo === 'ler')) d.push('níveis 3 e 4 sem ler');
    }
    // Troca 10 por 1, dica e decomposição
    const j = R.juntar({ c: 0, d: 9, u: 10 });
    if (R.valor(j.mesa) !== 100 || j.mesa.c !== 1 || j.trocas.length !== 2) d.push('juntar 10 cubinhos e 10 barras');
    if (R.decompor(234) !== '2 placas, 3 barras e 4 cubinhos') d.push('decompor 234: ' + R.decompor(234));
    if (R.decompor(105) !== '1 placa e 5 cubinhos') d.push('decompor 105: ' + R.decompor(105));
    if (!/3 dezenas/.test(R.dica({ c: 0, d: 2, u: 4 }, 34))) d.push('dica 34: ' + R.dica({ c: 0, d: 2, u: 4 }, 34));
    if (!/não tem dezenas/.test(R.dica({ c: 2, d: 1, u: 5 }, 205))) d.push('dica 205: ' + R.dica({ c: 2, d: 1, u: 5 }, 205));
    return [...new Set(d)];
  });
  ok(defeitos.length === 0, 'contas: ' + defeitos.join(' | '));

  // TELA: abre pela lista de brincadeiras
  await p.click('.bloco-menu.brincar');
  await p.click('.bloco-brincadeira:has-text("Material dourado")');
  ok(await p.locator('.brincadeira-dourado').count() === 1, 'abre a brincadeira');
  const estrelas = () => p.evaluate(() => LB.app.estrelas);
  const e0 = await estrelas();
  const atual = () => p.evaluate(() => ({ ...LB.app.atualDourado }));
  const col = ch => p.locator('.col-' + ch);

  // Resolve o desafio da tela, do jeito que a criança faria
  async function resolver() {
    const a = await atual();
    if (a.tipo === 'ler') return p.locator('.opcoes-dourado button', { hasText: new RegExp('^' + a.numero + '$') }).click();
    const m = await p.evaluate(n => LB.douradoRegras.separar(n), a.numero);
    for (const ch of ['c', 'd', 'u']) for (let i = 0; i < m[ch]; i++) await col(ch).locator('.btn-mais-dourado').click();
    await p.click('.btn-pronto-dourado');
  }

  // 1º desafio (nível 1, montar): errar, ver a dica; 10 cubinhos viram 1 barra
  ok((await atual()).tipo === 'montar' && await col('c').count() === 0, 'nível 1: montar, sem coluna de placas');
  for (let i = 0; i < 10; i++) await col('u').locator('.btn-mais-dourado').click();
  ok(await p.evaluate(() => LB.app.mesaDourado.d === 1 && LB.app.mesaDourado.u === 0), '10 cubinhos viram 1 barra');
  ok(await p.locator('.aviso-dourado').count() === 1, 'aviso da troca aparece');
  ok(await col('d').locator('.peca-d').count() === 1, 'a barra aparece na mesa');
  await p.click('.btn-pronto-dourado');
  ok(await p.locator('.feedback-jogo.tentar-novamente').count() === 1 && await estrelas() === e0, 'erro pede nova tentativa, sem estrela');
  await col('d').locator('.btn-menos-dourado').click();
  await col('d').locator('.btn-menos-dourado').click();
  ok(await p.evaluate(() => LB.app.mesaDourado.d === 0), 'tirar não passa de zero');
  await resolver();
  ok(await p.locator('.feedback-jogo.correto').count() === 1 && await estrelas() === e0 + 1, 'acerto: 1 estrela');
  for (let i = 0; i < 4; i++) { await p.click('.btn-proximo:has-text("Próximo")'); await resolver(); }
  await p.click('.btn-proximo:has-text("Concluir")');
  ok(await p.evaluate(() => LB.app.tela === 'matematica'), 'rodada com erro: volta para a matéria (o desafio com erro não conta na meta)');
  ok(await estrelas() === e0 + 5, 'rodada rende 5 estrelas: ' + (await estrelas() - e0));

  // Fica só na tela da sua matéria (js/telas/materias.js)
  await p.evaluate(() => LB.app.irPara('portugues'));
  ok(await p.locator('.bloco-brincadeira:has-text("Material dourado")').count() === 0, 'a outra matéria não mostra a brincadeira');
  await p.evaluate(() => LB.app.irPara('matematica'));
  ok(await p.locator('.bloco-brincadeira:has-text("Material dourado")').count() === 1, 'a matéria certa mostra a brincadeira');
  ok(erros.length === 0, 'sem erros: ' + erros.join(' | '));

  // Sem número livre no nível (todos já usados): o sorteio desiste em vez de travar
  const vazio = await p.evaluate(() => { try { const r = LB.douradoRegras.sortearRodada(Array(45).fill(1)); return r.filter(d => d.numero === null).length; } catch (e) { return 'erro: ' + e.message; } });
  ok(typeof vazio === 'number' && vazio > 0, 'nível sem número livre: sorteio desiste sem travar · ' + vazio);
  await b.close();
  console.log(falhas ? `t_dourado: ${falhas} falha(s)` : 't_dourado: OK');
  process.exit(falhas ? 1 : 0);
})();
