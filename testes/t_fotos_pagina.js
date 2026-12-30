// Teste guardado: peças que rodam dentro da página nas fotos (build/antes-depois-pagina.js), numa página feita aqui:
// animação que não dá para terminar (é cancelada), desenho de colorir com muitas partes (só as 5 primeiras) e fotos iguais.
// Uso: node testes/t_fotos_pagina.js
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const pg = require(path.join(__dirname, '..', 'build/antes-depois-pagina.js'));
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 200, height: 200 } });
  await p.setContent('<div id="giro" style="width:20px;height:20px;background:red"></div><div class="svg-colorir"><svg>' +
    Array.from({ length: 8 }, (_, i) => `<circle cx="${i * 10}" cy="10" r="4"/>`).join('') + '</svg></div>');
  // duração sem fim: finish() não consegue terminar e a animação é cancelada
  await p.evaluate(() => document.getElementById('giro').animate([{ opacity: 0 }, { opacity: 1 }], { duration: Infinity }));
  await p.evaluate(pg.congelar);
  ok(await p.evaluate(() => document.getAnimations().length === 0), 'animação sem fim é cancelada');
  const est = await p.evaluate(pg.estilos);
  ok(est.filter(([c]) => /svg-colorir:\d+>svg:0>circle:\d+$/.test(c)).length === 5, 'desenho de colorir: só as 5 primeiras partes · ' + est.filter(([c]) => c.includes('circle')).length);
  const foto = 'data:image/png;base64,' + (await p.screenshot()).toString('base64');
  ok(await p.evaluate(pg.pixelsDiferentes, [foto, foto]) === 0, 'fotos iguais: 0');
  await b.close();
  console.log(falhas ? falhas + ' falha(s) em t_fotos_pagina' : 'OK t_fotos_pagina: animação sem fim, colorir com muitas partes e fotos iguais');
  process.exit(falhas ? 1 : 0);
})();
