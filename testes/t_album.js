// Teste guardado: Álbum de figurinhas (Fase 14, etapa 11). Regras em js/album.js, tela js/telas/album.js.
// Uso: node testes/t_album.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);
  const espera = ms => p.waitForTimeout(ms);

  // Regras: nível mais alto + 8 de 10 de primeira; colada para sempre depois da festa
  const r = await p.evaluate(() => {
    const A = LB.album;
    const lista = A.figurinhas({}, []);
    return {
      vazio: A.dominada({}, 'EF01LP08'),
      umNivel: A.dominada({ EF01LP08: { n: 3, u: 'CCCCCCCC' } }, 'EF01LP08'),
      tres: A.dominada({ EF01LP08: { n: 3, u: 'ECCE' } }, 'EF01LP08'),
      naoTopo: A.dominada({ EF02LP10: { n: 2, u: 'CCCCCCCCCC' } }, 'EF02LP10'),
      topo: A.dominada({ EF02LP10: { n: 3, u: 'CCECCCCCC' } }, 'EF02LP10'),
      total: lista.length, lp: lista.filter(f => f.materia === 'portugues').length,
      ordem: lista.slice(0, 22).every(f => f.materia === 'portugues') && lista[lista.length - 1].numero === lista.length,
      semNome: lista.filter(f => f.nome === f.habilidade).map(f => f.habilidade),
      semEmoji: lista.filter(f => f.emoji === '⭐').map(f => f.habilidade),
      guardada: A.figurinhas({}, ['figurinha:EF02MA05']).find(f => f.habilidade === 'EF02MA05').colada,
      festas: A.festas({ EF01LP08: { n: 3, u: 'CCCCCCCCCE' } }).map(f => f.id).join()
    };
  });
  ok(!r.vazio && r.umNivel && !r.tres, 'no nível mais alto: ganha com 4 acertos de primeira');
  ok(!r.naoTopo && r.topo, 'só ganha no nível mais alto');
  ok(r.total === 39 && r.lp === 22 && r.ordem, '39 figurinhas, Português primeiro, numeradas');
  ok(!r.semNome.length, 'toda figurinha tem nome: ' + r.semNome.join());
  ok(!r.semEmoji.length, 'toda figurinha tem desenho: ' + r.semEmoji.join());
  ok(r.guardada, 'figurinha já festejada fica colada');
  ok(r.festas === 'figurinha:EF01LP08', 'festa da figurinha dominada');

  // Festa: dominar uma habilidade mostra "Figurinha nova!" e guarda nos vistos
  await p.evaluate(() => { LB.app.caderno = { ...LB.app.caderno, niv: { EF01LP08: { n: 3, u: 'CCCCCCCC' } } }; });
  await espera(1300);
  ok((await p.locator('#selo-titulo').textContent().catch(() => '')).includes('Figurinha nova'), 'dominar faz festa da figurinha');
  await p.click('.caixa-selo >> text=Oba');
  await espera(300);
  ok(await p.evaluate(() => LB.app.selosVistos.includes('figurinha:EF01LP08')), 'festa vista fica guardada');

  // Nível desce: a figurinha continua colada
  await p.evaluate(() => { LB.app.caderno = { ...LB.app.caderno, niv: { EF01LP08: { n: 1, u: 'EE' } } }; LB.app.irPara('premios'); });
  await espera(200);
  await p.click('.bloco-brincadeira >> text=Álbum de figurinhas');
  await espera(300);
  ok(await p.evaluate(() => LB.app.tela) === 'album', 'Prêmios abre o álbum');
  ok((await p.locator('.nav-inferior a.ativo').innerText()).includes('Prêmios'), 'aba Prêmios acesa');
  ok(await p.locator('.figurinha').count() === 22, 'página de Português com 22 figurinhas');
  ok(await p.locator('.figurinha.colada').count() === 1, 'figurinha ganha continua colada mesmo se o nível cair');
  ok((await p.textContent('.album-conta')).includes('1'), 'conta as figurinhas ganhas');
  await p.click('.album-aba >> text=Matemática');
  await espera(200);
  ok(await p.locator('.figurinha').count() === 17 && await p.locator('.figurinha.colada').count() === 0, 'página de Matemática com 17 vazias');
  ok((await p.locator('.figurinha').first().innerText()).includes('nível'), 'vazia mostra o nível de agora');

  // App atualizado (lista sem a marca 'album'): habilidades já dominadas não fazem festa atrasada
  await p.evaluate(() => LB.app.aplicarEstado({ selosVistos: ['jornada'], caderno: { itens: {}, hab: {}, niv: { EF12LP07: { n: 3, u: 'CCCCCCCCCC' } } } }));
  await espera(1300);
  ok(await p.locator('.caixa-selo').count() === 0, 'atualização: figurinhas antigas não fazem festa');
  ok(await p.evaluate(() => LB.app.selosVistos.includes('figurinha:EF12LP07')), 'atualização: figurinha antiga fica colada');

  ok(!erros.length, 'sem erros na página: ' + erros.join(' | '));
  // Tocar na figurinha: fala o que falta (nível) ou que já ganhou
  const falas = await p.evaluate(() => {
    const ditas = []; const f = LB.voz.falar; LB.voz.falar = t => ditas.push(t);
    LB.app.album.tocar({ nome: 'Somar', colada: true });
    LB.app.album.tocar({ nome: 'Somar', nivel: 1, maior: 3 });
    LB.app.album.tocar({ nome: 'Somar', nivel: 3, maior: 3 });
    LB.voz.falar = f; return ditas;
  });
  ok(/Figurinha ganha/.test(falas[0]) && /nível 1.*nível 3/.test(falas[1]) && /último nível/.test(falas[2]), 'tocar na figurinha explica o que falta: ' + falas.join(' | '));
  await b.close();
  console.log(falhas ? `t_album: ${falhas} falha(s)` : 't_album: OK');
  process.exit(falhas ? 1 : 0);
})();
