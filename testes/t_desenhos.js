// Teste guardado: desenhos feitos pelo código e a tela de pintar.
// Figuras (js/figuras-moldes.js), ícones (js/icones.js), definições de SVG (js/svg-defs.js), gráfico (js/graficodesenho.js),
// régua com cada objeto (js/reguadesenho.js) e a tela Colorir: salvar o desenho pintado em PNG e concluir (js/telas/colorir.js).
// Uso: node testes/t_desenhos.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  const ev = (f, a) => p.evaluate(f, a);
  await abrirApp(p);

  // 1) Moldes das figuras: pessoa e orelha de tipo desconhecido (nada)
  const pessoa = await ev(() => LB.figurasMoldes.pessoa({ cabelo: '<path id="cab"/>' }) + '|' + LB.figurasMoldes.pessoa({ boca: '<path id="boca"/>' }));
  ok(/<circle/.test(pessoa) && pessoa.includes('id="cab"') && pessoa.includes('id="boca"'), 'molde de pessoa: rosto, cabelo e boca');
  ok(await ev(() => LB.figurasMoldes.bichoRedondo({ orelhas: 'tipo-que-nao-existe', cor: '#F00' })).then(s => typeof s === 'string'), 'orelha de tipo desconhecido não quebra o bicho');

  // 2) Ícones: nome desconhecido usa o da missão; definições de SVG por desenho quando não há página
  const icone = await ev(() => [LB.icones.svg('nao-existe', 30), LB.icones.svg('missao', 30)]);
  ok(icone[0] === icone[1] && /width="30"/.test(icone[0]), 'ícone desconhecido vira o da missão, no tamanho pedido');
  ok(/width="28"/.test(await ev(() => LB.icones.svg('missao'))), 'ícone sem tamanho usa 28');
  const defs = await ev(() => {
    Object.defineProperty(document, 'body', { get: () => null, configurable: true });   // como fora da página (folha de imprimir)
    const r = [LB.svgDefs.para('<rect fill="url(#lb-luz)"/><rect fill="url(#lb-luz)"/>'), LB.svgDefs.para('<rect fill="red"/>'), LB.svgDefs.para('<rect fill="url(#lb-nao-existe)"/>')];
    delete document.body;
    return r;
  });
  ok(/^<defs>.*<\/defs>$/.test(defs[0]) && (defs[0].match(/id="lb-luz"/g) || []).length === 1, 'sem página: leva só as definições usadas, sem repetir');
  ok(defs[1] === '' && defs[2] === '', 'sem definição usada (ou desconhecida): nada');

  // 3) Gráfico: sem os ícones, usa as figuras; sem figura, o próprio emoji
  const graf = await ev(() => {
    const ic = LB.icones; LB.icones = null;
    const fig = LB.figuras; LB.figuras = { tem: e => e === '🍎', svg: () => '<svg class="lb-icone"></svg>' };
    const s = LB.graficoDesenho({ titulo: 'Frutas', barras: [{ e: '🍎', nome: 'maçã', valor: 2, cor: '#F00' }, { e: '★', nome: 'estrela', valor: 1, cor: '#0F0' }] });
    LB.icones = ic; LB.figuras = fig;
    return s;
  });
  ok(graf.includes('class="gr-svg"') && graf.includes('★'), 'gráfico: figura vetorial ou o próprio emoji');

  // 4) Régua: cada objeto tem o seu desenho (lápis, borracha, clipe, canetinha, palito, giz, folha); desconhecido vira uma barra
  const nomes = ['lapis', 'borracha', 'clipe', 'canetinha', 'palito', 'giz', 'folha', 'objeto-sem-desenho'];
  const regua = await ev(n => LB.reguaDesenho(n.map((nome, i) => ({ nome, inicio: 0, fim: 3 + i, cor: '#E53935' })), 12, true), nomes);
  ok(regua.startsWith('<svg class="regua-svg"') && (regua.match(/<g /g) || []).length >= nomes.length, 'régua desenha os 8 objetos');
  ok(regua.includes('url(#rg-metal)') && regua.includes('stroke="#6A1B9A"') && regua.includes('#558B2F'), 'clipe de metal, giz e folha com desenho próprio');

  // 5) Tela Colorir: pinta, salva o desenho em PNG (download) e conclui
  await ev(() => LB.app.abrirColorir(LB.CONTEUDO.colorir[0]));
  await p.waitForSelector('.svg-colorir svg');
  await p.click('.svg-colorir svg [data-parte], .svg-colorir svg path >> nth=0').catch(() => {});
  const [baixado] = await Promise.all([p.waitForEvent('download'), ev(() => LB.app.salvarPngColorir())]);
  ok(/^colorir-\d+\.png$/.test(baixado.suggestedFilename()), 'salvar desenho: PNG com o nome do desenho · ' + baixado.suggestedFilename());
  const id = await ev(() => { const id = LB.app.colorirAtual.id; LB.app.concluirColorir(); return id; });
  ok(await ev(i => !!LB.app.concluidos[i], id), 'concluir marca o desenho como feito');
  await ev(() => { LB.app.colorirAtual = null; LB.app.salvarPngColorir(); });   // sem desenho aberto: não faz nada

  ok(erros.length === 0, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_desenhos: ${falhas} falha(s)` : 't_desenhos: OK');
  process.exit(falhas ? 1 : 0);
})();
