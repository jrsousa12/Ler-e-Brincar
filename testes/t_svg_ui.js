// Teste guardado: motor dos ícones de UI em SVG (build/svg-ui.js), tudo em pasta temporária,
// e os 74 SVGs que estão no app (borda branca, quadro 64, sem código, um para cada original, nenhum webp em icones/ui).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (c, msg) => { if (!c) { falhas++; console.log('FALHA: ' + msg); } };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'svg-ui-'));
const origem = path.join(tmp, 'origem'), saida = path.join(tmp, 'saida'), ficha = path.join(tmp, 'ficha.json');
fs.mkdirSync(origem); fs.mkdirSync(saida);
const orig = path.join(raiz, 'build', 'pedidos', 'svg-ui');
for (const f of ['_filtro.svg', 'estrela.svg', 'lua.svg', 'zen.svg']) fs.copyFileSync(path.join(orig, f), path.join(origem, f));
// estrela: tem webp antigo (alvo medido nele); lua: alvo já na ficha; zen: sem webp nem ficha (alvo padrão)
fs.copyFileSync(path.join(raiz, 'testes', 'dados', 'amostra.webp'), path.join(saida, 'estrela.webp'));
fs.writeFileSync(ficha, JSON.stringify({ alvos: { lua: 40 } }));
const amb = { ...process.env, SVG_UI_ORIGEM: origem, SVG_UI_SAIDA: saida, SVG_UI_FICHA: ficha };
const motor = path.join(raiz, 'build', 'svg-ui.js');

(async () => {
  // Prévia: não grava nada
  const previa = execFileSync('node', [motor], { env: amb }).toString();
  ok(/3 ícones, 0 com erro/.test(previa) && /prévia/.test(previa), 'prévia resume: ' + previa.slice(-80));
  ok(!fs.existsSync(path.join(saida, 'estrela.svg')), 'prévia não grava');
  ok(/3 ícones, 0 com erro/.test(execFileSync('node', [motor, '--figuras'], { env: amb }).toString()), '--figuras com as pastas de teste: mesma prévia');
  const pf = require(motor).pastas(true, {}), pu = require(motor).pastas(false, {});
  ok(pf.origem.endsWith(path.join('pedidos', 'svg-figuras')) && pf.saida.endsWith(path.join('icones', 'figuras')) && pf.ficha.endsWith('svg-figuras.json') &&
    pu.saida.endsWith(path.join('icones', 'ui')) && pu.ficha.endsWith('svg-ui.json'), 'pastas padrão das figuras e dos ícones de UI');

  // Gravar: três SVGs, alvos na ficha
  execFileSync('node', [motor, '--gravar'], { env: amb });
  const alvos = JSON.parse(fs.readFileSync(ficha, 'utf8')).alvos;
  ok(alvos.lua === 40, 'alvo da ficha é respeitado');
  ok(alvos.zen === 52, 'sem webp nem ficha usa o alvo padrão: ' + alvos.zen);
  ok(alvos.estrela >= 48 && alvos.estrela <= 56, 'alvo medido no webp antigo, nunca menor que o original, até 56: ' + alvos.estrela);
  for (const n of ['estrela', 'lua', 'zen']) {
    const s = fs.readFileSync(path.join(saida, n + '.svg'), 'utf8');
    ok(s.includes('filter="url(#lb-sticker-v3)"') && s.includes('radius="1.6"'), n + ': borda branca fina');
    ok(/scale\([\d.]+\)/.test(s), n + ': desenho aumentado e centralizado');
  }

  // Original com código: erro, nada gravado dele, saída com código 1
  fs.writeFileSync(path.join(origem, 'ruim.svg'), '<svg viewBox="0 0 64 64"><script>alert(1)</script></svg>');
  let caiu = false;
  try { execFileSync('node', [motor], { env: amb, stdio: 'pipe' }); } catch (e) { caiu = e.status === 1 && /ERRO ruim/.test(e.stdout.toString()); }
  ok(caiu, 'original com código é barrado');
  const { conferir } = require(motor);
  ok(/viewBox/.test(conferir('x', '<svg viewBox="0 0 24 24"></svg>')), 'quadro diferente de 64 é barrado');

  // SVGs do app: um para cada original, todos com borda, quadro 64 e sem código
  const nomes = fs.readdirSync(orig).filter(f => f.endsWith('.svg') && !f.startsWith('_'));
  ok(nomes.length === 74, '74 originais guardados: ' + nomes.length);
  const webpUi = fs.readdirSync(path.join(raiz, 'icones', 'ui')).filter(f => f.endsWith('.webp'));
  ok(!webpUi.length, 'nenhum ícone de UI em webp sobrando: ' + webpUi.join(' '));
  for (const f of nomes) {
    const arq = path.join(raiz, 'icones', 'ui', f);
    if (!fs.existsSync(arq)) { ok(false, 'falta no app: ' + f); continue; }
    const s = fs.readFileSync(arq, 'utf8');
    ok(!conferir(f, s) && s.includes('lb-sticker-v3'), 'SVG do app pronto: ' + f);
    ok(!fs.existsSync(arq.replace(/\.svg$/, '.webp')), 'webp antigo apagado: ' + f);
  }

  // Figuras dos exercícios já convertidas (lotes): cada original vira SVG pronto, sem o webp antigo,
  // e o mapa de js/icones.js aponta para o .svg
  const mapa = fs.readFileSync(path.join(raiz, 'js', 'icones.js'), 'utf8');
  const figs = fs.readdirSync(path.join(raiz, 'build', 'pedidos', 'svg-figuras')).filter(f => f.endsWith('.svg') && f[0] !== '_');
  ok(figs.length === 152, 'as 152 figuras convertidas: ' + figs.length);
  ok(!fs.readdirSync(path.join(raiz, 'icones', 'figuras')).some(f => f.endsWith('.webp')), 'nenhum webp em icones/figuras');
  for (const f of figs) {
    const arq = path.join(raiz, 'icones', 'figuras', f);
    const s = fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8') : '';
    ok(s && !conferir(f, s) && s.includes('lb-sticker-v3'), 'figura SVG pronta: ' + f);
    ok(!fs.existsSync(arq.replace(/\.svg$/, '.webp')), 'webp antigo da figura apagado: ' + f);
    ok(mapa.includes("'icones/figuras/" + f + "'") && !mapa.includes("'figuras/" + f.slice(0, -4) + "'"), 'mapa usa o SVG: ' + f);
  }

  // Motor 20 (build/tracar-figura.py): copia a imagem em manchas de cor; precisa de Python com numpy e PIL
  const py = (() => { try { execFileSync('python3', ['-I', '-c', 'import numpy, PIL'], { stdio: 'ignore' }); return true; } catch (e) { return false; } })();
  if (py) {
    const tr = path.join(raiz, 'build', 'tracar-figura.py'), dst = path.join(tmp, 'tracada.svg');
    const r = execFileSync('python3', ['-I', tr, path.join(raiz, 'testes', 'dados', 'amostra.webp'), dst]).toString();
    const s = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : '';
    ok(/tracada\.svg \d+ KB/.test(r), 'tracar resume: ' + r.trim());
    ok(!conferir('tracada', s) && s.includes('scale(.1)'), 'traçado no quadro 64');
    const cores = new Set((s.match(/fill="#[0-9a-f]{6}"/g) || []));
    ok(cores.size >= 6 && cores.size <= 18, 'traçado com as cores da imagem: ' + cores.size);
    ok(s.length < 120 * 1024, 'traçado leve: ' + Math.round(s.length / 1024) + ' KB');
    // enfeite claro e opaco fica; sombra quase transparente e pedaço cortado na beira saem (30/12)
    const sint = path.join(tmp, 'sint.png'), sintS = path.join(tmp, 'sint.svg');
    execFileSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image, ImageDraw\nim = Image.new("RGBA", (160, 160), (0, 0, 0, 0)); d = ImageDraw.Draw(im)\nd.ellipse((25, 35, 135, 145), fill=(255, 255, 255, 90)); d.ellipse((40, 50, 120, 130), fill=(220, 30, 30, 255))\nd.ellipse((122, 30, 140, 48), fill=(236, 236, 236, 255)); d.rectangle((60, 0, 90, 6), fill=(20, 60, 230, 255))\nim.save(sys.argv[1])', sint]);
    execFileSync('python3', ['-I', tr, sint, sintS]);
    const fs2 = (fs.readFileSync(sintS, 'utf8').match(/fill="#[0-9a-f]{6}"/g) || []).map(f => [1, 3, 5].map(i => parseInt(f.slice(6 + i, 8 + i), 16)));
    ok(fs2.some(([r, g, b]) => r > 200 && g > 200 && b > 200), 'enfeite claro (brilho, fumaça) continua no traçado');
    ok(!fs2.some(([r, g, b]) => b > r + 80), 'pedaço de figura vizinha cortado na beira sai');
    ok(fs2.length <= 6, 'sombra quase transparente não vira mancha: ' + fs2.length + ' cores');
    const lote = path.join(tmp, 'lote'); fs.mkdirSync(lote);
    execFileSync('python3', ['-I', tr, '--lote', 'maca'], { env: { ...process.env, TRACAR_SAIDA: lote } });
    ok(fs.existsSync(path.join(lote, 'maca.svg')), 'lote lê o webp já apagado no histórico do git');
  } else console.log('aviso: sem Python com numpy/PIL; motor tracar-figura não testado');

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(falhas ? `t_svg_ui: ${falhas} falha(s)` : 't_svg_ui: OK');
  process.exit(falhas ? 1 : 0);
})();
