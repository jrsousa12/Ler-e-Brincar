// Parte do t_casos_raros_telas: cópia, colorir, jornada, responsável, aparelho, festa, rolagem e botão Voltar do aparelho.
'use strict';
module.exports = async function (p, ok) {
  const ev = (f, x) => p.evaluate(f, x);

  // Cópia de segurança sem data: pergunta duas vezes (a 1ª vale "não") e a resposta "não" não troca nada
  const copia = await ev(async () => {
    const a = LB.app, d = JSON.parse(LB.backup.gerar({}, []));
    delete d.data;
    const texto = JSON.stringify(d);
    const primeira = a.importarTexto(texto);
    const segunda = a.importarTexto(texto);
    const semData = !/ de \d/.test(a.confirmacao.texto);
    a.responderConfirmacao(false);
    return [await primeira, await segunda, semData, a.avisoCopia];
  });
  ok(copia[0] === false && copia[1] === false && copia[2] && copia[3] === '', 'cópia sem data: pergunta de novo cancela a anterior; "não" não troca');

  // Colorir: sem desenho na tela, desfazer no começo, tocar fora, linha, cor igual, recomeçar sem mudança, histórico longo
  const pintar = await ev(async () => {
    const a = LB.app, c = LB.CONTEUDO.colorir[0], espera = () => new Promise(r => setTimeout(r, 80));
    a.abrirColorir(c); a.tela = 'home'; await espera();
    a.abrirColorir({ ...c, id: '' }); await espera();
    const caixa = a.svgRef, svg = caixa.querySelector('svg'), forma = svg.querySelector('path,circle,rect,polygon,ellipse');
    a.desfazer();
    a.pintarForma({ target: null }); a.pintarForma({ target: svg });
    const ns = 'http://www.w3.org/2000/svg', linha = document.createElementNS(ns, 'line'), g = document.createElementNS(ns, 'g');
    svg.append(linha, g);
    a.pintarForma({ target: linha }); a.pintarForma({ target: g });
    const listra = linha.getAttribute('stroke') === a.corAtual;
    a.resetarDesenho(); a.resetarDesenho();
    for (let i = 0; i < 62; i++) { a.corAtual = i % 2 ? '#111111' : '#222222'; a.pintarForma({ target: forma }); }
    a.pintarForma({ target: forma });
    const antes = document.querySelectorAll('a[download]').length;
    a.salvarPngColorir(); await new Promise(r => setTimeout(r, 400));
    a.tela = 'home'; await espera(); a.resetarDesenho();
    return { listra, passos: a.totalPassos, nome: antes };
  });
  ok(pintar.listra && pintar.passos === 60, 'colorir: linha pinta o traço; histórico guarda só os últimos 60 passos');

  // Jornada: aparelho que não deixa guardar continua mostrando a capivara
  ok(await ev(async () => {
    const g = Storage.prototype.getItem, s = Storage.prototype.setItem;
    Storage.prototype.getItem = () => { throw new Error('sem acesso'); };
    Storage.prototype.setItem = () => { throw new Error('sem espaço'); };
    LB.app.irPara('jornada');
    await new Promise(r => setTimeout(r, 100));
    Storage.prototype.getItem = g; Storage.prototype.setItem = s;
    return LB.app.tela === 'jornada';
  }), 'jornada: sem guardar dados, abre assim mesmo');

  // Responsável: matéria desconhecida, duas habilidades com erro em ordem, imprimir com erros, copiar o resumo
  const resp = await ev(async () => {
    const a = LB.app, id = LB.CONTEUDO.activities.find(x => x.materia === 'matematica').id;
    a.registros = [
      { id, habilidade: 'H1', materia: 'outra', titulo: 't1', tentativa: 1, acertou: false, data: new Date().toISOString() },
      { id: 'b', habilidade: 'H2', materia: 'matematica', titulo: 't2', tentativa: 1, acertou: false, data: new Date().toISOString() },
      { id: 'c', habilidade: 'H2', materia: 'matematica', titulo: 't3', tentativa: 1, acertou: false, data: new Date().toISOString() }];
    const onde = a.ondeErrou.map(g => g.habilidade + ':' + g.materia).join();
    a.imprimirAtividades('matematica');
    const imprimiu = document.getElementById('print-container').innerHTML.length > 0;
    await a.copiarResumo(); if (a.confirmacao) a.responderConfirmacao(false);
    await new Promise(r => setTimeout(r, 2700));
    return { onde, imprimiu, copiado: a.resumoCopiado };
  });
  ok(/^H2:.*Matemática,H1:outra$/.test(resp.onde) && resp.imprimiu && resp.copiado === false, 'responsável: ordem dos erros, matéria desconhecida, imprimir, aviso de copiado some');

  // Selo novo sem selo aberto; sequência de 1 dia lida ao tocar no cartão
  await ev(() => { LB.app.fecharSeloNovo(); LB.app.fecharSeloNovo(); LB.app.irPara('home'); });
  await ev(() => { const d = new Date(); LB.app.diasMissao = [d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')]; });
  ok(await ev(() => { LB.app.sequencia.ouvir(); return LB.app.sequencia.titulo === '1 dia seguido'; }), 'sequência de 1 dia no singular, lida ao tocar');

  // Aparelho: instalar sem resposta, tela cheia só com o nome antigo, aparelho que não deixa, atualizar sem versão nova
  ok(await ev(async () => {
    const e = new Event('beforeinstallprompt'); e.prompt = () => {}; e.userChoice = Promise.reject(new Error('fechou'));
    e.userChoice.catch(() => {}); window.dispatchEvent(e);
    await LB.app.instalar();
    const d = document, el = d.documentElement, sai = d.exitFullscreen, entra = el.requestFullscreen;
    let antigo = 0;
    d.exitFullscreen = undefined; d.webkitExitFullscreen = () => { antigo++; };
    Object.defineProperty(d, 'fullscreenElement', { get: () => el, configurable: true });
    LB.app.alternarTelaCheia();
    Object.defineProperty(d, 'fullscreenElement', { get: () => null, configurable: true });
    el.requestFullscreen = undefined; el.webkitRequestFullscreen = () => { antigo++; };
    LB.app.alternarTelaCheia();
    el.webkitRequestFullscreen = undefined;
    LB.app.alternarTelaCheia();
    d.exitFullscreen = sai; el.requestFullscreen = entra; delete d.fullscreenElement;
    LB.app.atualizarApp();
    return antigo === 2;
  }), 'aparelho: instalar sem resposta, tela cheia com o nome antigo, aparelho que não deixa');

  // Festa com movimento reduzido: sem estrela voando; resposta depois do fim não conta de novo
  ok(await ev(() => {
    LB.festa.config.reduzirMovimento = true; LB.festa.estrelaVoando(); LB.festa.config.reduzirMovimento = false;
    const a = LB.app, q = LB.CONTEUDO.activities.find(x => x.materia === 'matematica');
    a.abrirAtividade(q); const e = a.estrelas;
    const certa = LB.respostas.indiceCorreto(a.atividadeAtual);
    a.ra.responder(certa); a.ra.responder(certa);
    return a.estrelas === e + 1;
  }), 'festa com movimento reduzido; resposta depois do acerto não dá outra estrela');

  // Rolagem sem cabeçalho na tela: a mensagem aparece assim mesmo
  await ev(() => { document.querySelector('.cabecalho-app').style.display = 'none'; const a = LB.app; a.ra.zerar(); a.ra.responder((LB.respostas.indiceCorreto(a.atividadeAtual) + 1) % a.atividadeAtual.opcoes.length); });
  await p.waitForTimeout(500);
  ok(await p.locator('.feedback').count() > 0, 'rolagem sem cabeçalho: mostra a mensagem');
  await ev(() => { document.querySelector('.cabecalho-app').style.display = ''; });

  // Botão Voltar do aparelho com o portão dos adultos aberto: cancela o portão
  await ev(() => LB.app.irPara('ajustes'));
  await ev(() => LB.app.abrirPortao());
  await p.waitForSelector('.portao-parental');
  await p.goBack();
  await p.waitForTimeout(300);
  ok(await ev(() => !LB.app.portaoAberto), 'Voltar do aparelho fecha o portão dos adultos');
};
