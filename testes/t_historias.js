// Teste guardado: tela da história (js/telas/historias.js): ouvir a história inteira e um parágrafo com a frase acesa,
// responder as perguntas em ordem e concluir (estrela, história marcada como feita, resposta guardada com a habilidade).
// Uso: node testes/t_historias.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  const ev = (f, a) => p.evaluate(f, a);
  await abrirApp(p);
  // Voz de mentira: guarda o texto e "acende" a primeira frase como a voz de verdade faria
  await ev(() => {
    window.__falado = [];
    LB.voz.falar = (t, aoFrase) => { window.__falado.push(t); if (aoFrase) { aoFrase(1); window.__acesa = LB.app.fraseAtiva; aoFrase(-1); } };
  });

  const h = await ev(() => {
    const h = LB.CONTEUDO.stories.find(x => x.perguntas.length >= 2 && x.texto.length >= 2);
    LB.app.abrirHistoria(h);
    return { id: h.id, titulo: h.titulo, n: h.perguntas.length };
  });
  await p.waitForTimeout(150);
  ok(await ev(() => LB.app.tela === 'historia'), 'abre a tela da história');

  // 1) Ouvir: a história inteira começa pelo título; um parágrafo lê só ele
  await ev(() => LB.app.ouvirHistoria());
  ok(await ev(t => window.__falado[0].startsWith(t + '. ') && window.__acesa === 1 && LB.app.fraseAtiva === -1, h.titulo), 'ouvir a história: título + texto, frase acesa e apagada no fim');
  await ev(() => LB.app.ouvirLinha(1));
  ok(await ev(() => window.__falado[1] === LB.app.historiaAtual.texto[1] && window.__acesa > 1), 'ouvir um parágrafo: lê só ele e acende a frase dele');

  // 2) Perguntas: responde certo cada uma e avança; a última conclui
  await ev(() => LB.app.iniciarPerguntasHistoria());
  const estrelas = await ev(() => LB.app.estrelas);
  for (let i = 0; i < h.n; i++) {
    ok(await ev(n => LB.app.indicePergunta === n, i), 'pergunta ' + (i + 1) + ' na vez certa');
    await ev(() => { const q = LB.app.perguntaAtual; LB.app.rh.responder(q.opcoes.findIndex((_, k) => LB.respostas.ehCorreta(q, k))); });
    await p.waitForTimeout(50);
    await ev(() => LB.app.proximaPergunta());
    await p.waitForTimeout(50);
  }
  ok(await ev(i => !!LB.app.concluidos[i], h.id), 'última pergunta conclui a história');
  ok(await ev(e => LB.app.estrelas > e, estrelas), 'acertar dá estrela');
  const reg = await ev(async i => (await LB.tentativas.todas()).filter(r => String(r.id).startsWith(i + '-p')), h.id);
  ok(reg.length === h.n && reg.every(r => r.materia === 'leitura' && r.habilidade && r.titulo === h.titulo), 'cada resposta guardada com matéria, habilidade e título · ' + JSON.stringify(reg[0]));

  ok(erros.length === 0, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_historias: ${falhas} falha(s)` : 't_historias: OK');
  process.exit(falhas ? 1 : 0);
})();
