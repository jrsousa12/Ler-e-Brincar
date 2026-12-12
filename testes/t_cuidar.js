// Teste guardado: Cuidar da capivara (Fase 14, etapa 10). Regras em js/cuidar.js, roupas em js/capivara-roupas.js.
// Uso: node testes/t_cuidar.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);
  const espera = ms => p.waitForTimeout(ms);

  // Regras: liberar por estrelas (nada é gasto), vestir/tirar, trancado não veste, limpar roupa antiga
  const r = await p.evaluate(() => {
    const C = LB.cuidar;
    return {
      desenhos: C.ITENS.filter(i => i.lugar !== 'fruta').every(i => LB.capivaraRoupas.peca(i.id)),
      frutaGratis: C.ITENS.some(i => i.lugar === 'fruta' && i.estrelas === 0),
      ordem: C.ITENS.every((i, k) => !k || C.ITENS[k - 1].estrelas <= i.estrelas),
      prox: C.proximo(20).id, fim: C.proximo(9999),
      veste: C.vestir({}, 'bone', 20), tira: C.vestir({ cabeca: 'bone' }, 'bone', 20),
      troca: C.vestir({ cabeca: 'bone' }, 'flor', 50).cabeca, trancado: C.vestir({}, 'coroa', 10).cabeca,
      fruta: C.vestir({}, 'maca', 10), limpa: C.limpar({ cabeca: 'coroa', rosto: 'bone', pescoco: 'laco' }, 40)
    };
  });
  ok(r.desenhos, 'toda roupinha tem desenho');
  ok(r.frutaGratis, 'uma fruta já vem liberada');
  ok(r.ordem, 'itens em ordem de estrelas');
  ok(r.prox === 'laco' && r.fim === null, 'próximo item a liberar');
  ok(r.veste.cabeca === 'bone' && r.tira.cabeca === '', 'tocar veste; tocar de novo tira');
  ok(r.troca === 'flor' && r.trancado === '', 'troca a peça do mesmo lugar; trancada não veste');
  ok(!r.fruta.cabeca && !r.fruta.rosto && !r.fruta.pescoco, 'fruta não vira roupa');
  ok(r.limpa.cabeca === '' && r.limpa.rosto === '' && r.limpa.pescoco === 'laco', 'limpar tira o trancado e o fora do lugar');

  // Tela: botão em Prêmios, itens trancados e liberados, vestir aparece no desenho em todo o app
  await p.evaluate(() => { LB.app.selosVistos = [...LB.app.selosVistos, 'cinquenta', 'missao1']; LB.app.estrelas = 25; LB.app.irPara('premios'); });
  await espera(200);
  await p.click('.bloco-brincadeira >> text=Cuidar da capivara');
  await espera(300);
  ok(await p.evaluate(() => LB.app.tela) === 'cuidar', 'Prêmios abre Cuidar da capivara');
  ok((await p.locator('.nav-inferior a.ativo').innerText()).includes('Prêmios'), 'aba Prêmios acesa');
  ok(await p.locator('.cuidar-grupo').count() === 4, '4 grupos (cabeça, rosto, pescoço, frutas)');
  ok(await p.locator('.cuidar-item:not(.trancado)').count() === 3, '25 ⭐: maçã, banana e boné liberados');
  ok((await p.textContent('.cuidar-proximo')).includes('Com 30'), 'mostra o próximo (30 ⭐)');
  // Grupos com setinha: começam fechados; abre um por vez (a capivara continua à vista)
  ok(await p.locator('.cuidar-item:visible').count() === 0, 'grupos começam fechados');
  await p.click('.cuidar-titulo >> text=Frutas');
  await espera(100);
  ok(await p.locator('.cuidar-item:visible').count() > 0 && await p.locator('.cuidar-titulo.aberto').count() === 1, 'setinha abre o grupo');
  const palco = await p.locator('.cuidar-palco').boundingBox();
  const fruta = await p.locator('.cuidar-item:visible >> nth=0').boundingBox();
  ok(palco.y >= 0 && fruta.y + fruta.height <= p.viewportSize().height, 'capivara e frutas cabem juntas na tela');
  await p.click('.cuidar-titulo >> text=Na cabeça');
  await espera(100);
  ok(await p.locator('.cuidar-titulo.aberto').count() === 1 && (await p.textContent('.cuidar-titulo.aberto')).includes('cabeça'), 'abrir outro fecha o anterior');
  await p.click('.cuidar-item >> text=Boné');
  await espera(150);
  ok(await p.evaluate(() => LB.app.roupa.cabeca) === 'bone', 'tocar no boné veste');
  ok(await p.locator('.cuidar-item.vestindo').count() === 1, 'boné marcado como vestido');
  const svgCom = await p.innerHTML('.cuidar-capivara');
  ok(svgCom.includes('#E5484D') && !svgCom.includes('cap-laranja)" stroke'), 'boné no desenho, no lugar da laranja');
  await p.click('.cuidar-item.trancado >> nth=0');
  await espera(100);
  ok(await p.evaluate(() => LB.app.roupa.rosto) === '', 'trancado não veste');

  // Fruta: a capivara come (fica feliz) e a fruta some depois
  await p.click('.cuidar-titulo >> text=Frutas');
  await p.click('.cuidar-item >> text=Maçã');
  await espera(200);
  ok(await p.locator('.cuidar-fruta').count() === 1 && await p.locator('.cuidar-capivara .humor-feliz').count() === 1, 'fruta aparece e a capivara fica feliz');
  await espera(2400);
  ok(await p.locator('.cuidar-fruta').count() === 0, 'a fruta some depois de comer');

  // A roupa aparece no Início e fica guardada no progresso
  await p.evaluate(() => LB.app.irPara('home'));
  await espera(300);
  ok((await p.innerHTML('.mascote-botao')).includes('#E5484D'), 'boné aparece no Início');
  ok(await p.evaluate(() => LB.app.estadoAtual().roupa.cabeca) === 'bone', 'roupa vai no progresso guardado');
  await p.evaluate(() => LB.app.aplicarEstado({ estrelas: 5, roupa: { cabeca: 'bone' } }));
  ok(await p.evaluate(() => LB.app.roupa.cabeca) === '', 'progresso com menos estrelas tira a peça trancada');

  ok(!erros.length, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_cuidar: ${falhas} falha(s)` : 't_cuidar: OK');
  process.exit(falhas ? 1 : 0);
})();
