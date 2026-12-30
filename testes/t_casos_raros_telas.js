// Teste guardado: casos raros das telas (no navegador). Uso: node testes/t_casos_raros_telas.js
// Toques depois do acerto, casas cheias ou vazias, listas vazias, dados que faltam, aparelho que não deixa
// tela cheia nem guardar, botão Voltar do aparelho com o portão aberto. Cada tela tem também o seu teste próprio.
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);
  const ev = (f, x) => p.evaluate(f, x);
  await ev(() => { LB.voz.falar = () => {}; window.print = () => {}; });

  // Antes de abrir qualquer história ou brincadeira: nada para mostrar
  ok(await ev(() => LB.app.partes.length === 0 && LB.app.progressoPerguntas === 0 && LB.app.perguntaAtual === null),
    'sem história aberta: sem partes, progresso nem pergunta');

  // Encaixar peças (ditado, frase, sílabas): casas cheias, casa vazia, depois do acerto
  for (const [nome, casas, por, tirar, estado] of [['Ditado', 'casasDitado', 'porLetraDitado', 'tirarLetraDitado', 'estadoDitado'],
    ['Frase', 'casasFrase', 'porPalavraFrase', 'tirarPalavraFrase', 'estadoFrase'],
    ['Silabas', 'slotsSilabas', 'encaixarSilaba', 'devolverSilaba', 'estadoSilabas']]) {
    const r = await ev(([n, c, po, ti, es]) => {
      const a = LB.app; a['abrir' + n]();
      a[c].forEach((x, i) => { a[c][i] = { id: 'z' + i, letra: 'q', texto: 'q' }; });
      a[es] = '';
      a[po]({ id: 'novo', letra: 'a', texto: 'a' });
      const cheia = a[c].every(x => x && x.id !== 'novo');
      a[ti](0); a[ti](0);
      const vazia = a[c][0] === null;
      a[es] = 'correto'; const antes = JSON.stringify(a[c]);
      a[po]({ id: 'outro', letra: 'b', texto: 'b' }); a[ti](1);
      return cheia && vazia && JSON.stringify(a[c]) === antes;
    }, [nome, casas, por, tirar, estado]);
    ok(r, nome + ': casas cheias não aceitam peça, casa vazia não devolve, depois do acerto nada muda');
  }

  // Som e figura, memória, material dourado: toque depois do acerto e casos de cada um
  ok(await ev(() => { const a = LB.app; a.abrirSomFigura(); a.estadoSom = 'correto'; a.escolherFigura({ palavra: 'zzz' }); return a.estadoSom === 'correto'; }),
    'som e figura: depois do acerto, novo toque não conta');
  ok(await ev(() => {
    const a = LB.app, s = LB.silabas; LB.silabas = []; a.tela = 'home'; a.abrirMemoria(); LB.silabas = s;
    const semJogo = a.tela !== 'memoria';
    a.abrirMemoria(); const c = a.cartasMemoria[0]; a.virarCarta(c); a.virarCarta(c);
    return semJogo && c.virada && a.paresMemoria === 0;
  }), 'memória: sem palavras não abre; carta já virada não vira de novo');
  ok(await ev(() => {
    const a = LB.app, R = LB.douradoRegras, s = R.sortearRodada;
    R.sortearRodada = () => [R.desafio(234, 3, 'ler'), R.desafio(905, 4, 'montar')];
    a.abrirDourado(); R.sortearRodada = s;
    const lerOk = a.mesaDourado.c === 2 && a.mesaDourado.d === 3;
    a.maisDourado('u'); const parada = a.mesaDourado.u === 4;
    a.escolherDourado(111); const errou = /Conte as placas/.test(a.mensagemDourado);
    a.escolherDourado(234); const acertou = /2 placas/.test(a.mensagemDourado);
    a.prontoDourado(); a.seguirDourado();
    a.mesaDourado = { c: 9, d: 9, u: 9 }; a.maisDourado('u');
    const limite = a.mesaDourado.c === 9;
    return lerOk && parada && errou && acertou && limite;
  }), 'material dourado: ler mostra os blocos; erro e acerto falados; mais de 999 não cabe');

  // Par ou ímpar: pares prontos com um que sobra, só o número, toque fora do montar
  ok(await ev(() => {
    const a = LB.app, R = LB.parimparRegras, s = R.sortearRodada;
    R.sortearRodada = () => [R.desafio(2, 7), R.desafio(3, 8)];
    a.abrirParimpar(); R.sortearRodada = s;
    const sobrou = a.soltosParimpar.length === 1;
    a.tocarParimpar(0); const semToque = a.tocadoParimpar === null;
    a.escolherParimpar('par'); a.escolherParimpar('ímpar'); a.seguirParimpar();
    return sobrou && semToque && a.soltosParimpar.length === 0;
  }), 'par ou ímpar: pares prontos com um sozinho, nível do número sem objetos');

  // Mercadinho: compra sem etapas, pergunta do troco, saiu da compra antes do troco, toques depois do acerto
  const mercado = await ev(async () => {
    const a = LB.app;
    a.abrirMercado();
    a.listaMercado = [{ tipo: 'montar', total: 3, produtos: [{ nome: 'pão', preco: 3 }] }]; a.indiceMercado = 0;
    const semEtapas = a.perguntaMercado === null;
    a.estadoMercado = 'correto'; a.porDinheiro(1); const n = a.bandejaMercado.length; a.tirarDinheiro('x');
    const troco = { tipo: 'troco', pago: 5, total: 3, produtos: [{ nome: 'pão', preco: 3 }],
      etapas: [{ pergunta: 'Quanto custa a compra?', certa: 3, opcoes: [3, 4, 2] }, { pergunta: 'Troco?', certa: 2, opcoes: [2, 1, 3] }] };
    a.listaMercado = [troco, { ...troco }]; a.indiceMercado = 0; a.etapaMercado = 1; a.estadoMercado = '';
    const fala = a.ouvirMercado;
    a.etapaMercado = 0; a.escolherMercado(3); a.indiceMercado = 1;
    await new Promise(r => setTimeout(r, 1300));
    return { semEtapas, n, fala, etapa: a.etapaMercado };
  });
  ok(mercado.semEtapas && mercado.n === 0 && /troco/.test(mercado.fala) && mercado.etapa === 0,
    'mercadinho: sem etapas, troco falado, saiu da compra antes do troco, depois do acerto não mexe na bandeja');

  // Metade, relógio, pacote e rimas: textos de erro de cada tipo e valores que faltam
  const textos = await ev(() => {
    const a = LB.app, t = {};
    const por = (n, lista) => { a['lista' + n] = lista; a['indice' + n] = 0; a['etapa' + n] = 0; a['estado' + n] = ''; };
    por('Metade', [{ tipo: 'iguais', certa: 'sim', explica: { 'não': 'As partes são iguais.' }, opcoes: ['sim', 'não'] }]);
    a.escolherMetade('não'); t.iguais = a.mensagemMetade;
    por('Metade', [{ tipo: 'parte', certa: '1/2', opcoes: ['1/2', '1/3'] }]);
    a.escolherMetade('1/3'); t.parte = a.mensagemMetade;
    por('Relogio', [{ modo: 'relogio', certa: '3:00', dica: 'Olhe o ponteiro.', opcoes: ['3:00', '4:00'] }]);
    a.escolherRelogio('4:00'); t.relogio = a.mensagemRelogio;
    t.hora = a.horaDoBotao('3:15');
    por('Pacote', [{ fala: '', perguntas: [{ certa: '1', opcoes: ['1', '2'], explicacao: '', item: LB.CONTEUDO.activities[0] }] }]);
    a.escolherPacote('1'); t.pacote = a.mensagemPacote;
    t.rima = a.emojiRima('palavra-que-nao-existe');
    return t;
  });
  ok(/iguais\. Tente outra/.test(textos.iguais) && /partes iguais/.test(textos.parte), 'metade: erro de partes iguais e de que parte é');
  ok(/não é o certo/.test(textos.relogio) && textos.hora.h === 3 && textos.hora.m === 15, 'relógio: erro no modo relógio e hora do botão');
  ok(/^Pacote completo! ⭐ Meta/.test(textos.pacote) && textos.rima === '', 'pacote sem explicação; rima sem figura');

  // Cuidar da capivara: abrir e fechar o mesmo grupo; vestir e tirar
  ok(await ev(() => {
    const a = LB.app, c = a.cuidar; a.estrelas = 9999;
    c.alternar('cabeca'); c.alternar('cabeca'); const fechado = c.grupos.every(g => !g.aberto);
    const item = c.grupos.find(g => g.lugar !== 'fruta').itens[0];
    c.tocar(item); c.tocar(item);
    return fechado && a.roupa[item.lugar] !== item.id;
  }), 'cuidar: mesmo grupo fecha; tocar de novo tira a roupa');

  // Histórias: linha vazia e história sem habilidade
  ok(await ev(() => {
    const a = LB.app;
    a.historiaAtual = { id: 'hx', titulo: 'T', texto: [''], perguntas: [{ enunciado: 'Qual?', opcoes: ['a', 'b'], correta: 0 }] };
    a.ouvirLinha(0); a.rh.zerar(); const c = a.perguntaAtual.correta; a.rh.responder(c); a.rh.responder(c);
    return a.rh.acertou;
  }), 'história: linha vazia lida, sem habilidade conta como leitura, toque depois do fim não conta');

  // Atividades: rodada com feita e nova; concluir passa para a próxima
  ok(await ev(() => {
    const a = LB.app, itens = LB.CONTEUDO.activities.filter(x => x.materia === 'matematica').slice(0, 3);
    a.concluidos = { ...a.concluidos, [itens[0].id]: true };
    a.abrirGrupo({ itens }); const primeiro = a.atividadeAtual.id;
    a.concluirAtividade();
    return a.atividadeAtual.id !== primeiro && a.tela === 'atividade';
  }), 'atividades: rodada com feita e nova; concluir abre a próxima');

  await require('./_casos_raros_telas2')(p, ok);
  ok(erros.length === 0, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_casos_raros_telas: ${falhas} falha(s)` : 't_casos_raros_telas: OK');
  process.exit(falhas ? 1 : 0);
})();
