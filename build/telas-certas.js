// Motor 18 (17/12): fotos certas das telas. Fotografa as telas de build/capturas-telas.js no celular
// e no tablet deitado e compara com a "foto certa" guardada em testes/telas-certas/; avisa o que mudou
// sem querer e monta uma folha "certa | agora" só com as telas que mudaram.
// Uso: node build/telas-certas.js                  (confere; falha se alguma tela mudou)
//      node build/telas-certas.js --fixar          (a mudança foi de propósito: as fotos de agora viram as certas)
//      node build/telas-certas.js --fixar 07-atividade celular/13-selos   (só essas)
// Saída: build/previas/telas-certas.txt e build/previas/telas-certas-<tamanho>.png
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { TAMANHOS } = require(process.env.CAPTURAS_LISTA || './capturas-telas');   // CAPTURAS_LISTA: lista de mentira (teste)
const { rodada, compararFotos } = require('./fotos-rodada');
const raiz = path.join(__dirname, '..');
const certas = process.env.TELAS_CERTAS_PASTA || path.join(raiz, 'testes', 'telas-certas');   // TELAS_CERTAS_PASTA: teste
const previas = process.env.PREVIAS_PASTA || path.join(raiz, 'build', 'previas');               // PREVIAS_PASTA: teste
const agora = path.join(previas, 'telas-certas', 'agora');
const ESCOLHIDOS = ['celular', 'tablet-deitado'];
const TAMS = Object.fromEntries(Object.entries(TAMANHOS).filter(([n]) => ESCOLHIDOS.includes(n)));
const RUIDO = 100;   // até 100 pixels soltos: ruído do desenho do navegador
const ARQ_NAVEGADOR = path.join(certas, 'navegador.txt');

const pngs = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort() : [];

// Compara agora × certas; devolve { iguais, ruido, mudou: [{tam, tela, motivo}] }
async function comparar(b) {
  const r = { iguais: 0, ruido: 0, mudou: [] };
  const p = await b.newPage();
  for (const tam of Object.keys(TAMS)) {
    const fotos = new Set([...pngs(path.join(agora, tam)), ...pngs(path.join(certas, tam))]);
    for (const f of [...fotos].sort()) {
      const tela = f.replace('.png', ''), fa = path.join(certas, tam, f), fd = path.join(agora, tam, f);
      if (!fs.existsSync(fa)) { r.mudou.push({ tam, tela, motivo: 'tela nova, sem foto certa' }); continue; }
      if (!fs.existsSync(fd)) { r.mudou.push({ tam, tela, motivo: 'a tela sumiu' }); continue; }
      const n = await compararFotos(p, fs.readFileSync(fa), fs.readFileSync(fd));
      if (n === 0) r.iguais++;
      else if (n !== -1 && parseInt(n, 10) <= RUIDO) r.ruido++;
      else r.mudou.push({ tam, tela, motivo: n === -1 ? 'tamanho diferente' : n });
    }
  }
  await p.close();
  return r;
}

// Folha para o dono: cada tela que mudou com a certa à esquerda e a de agora à direita
async function folha(b, tam, telas) {
  const vp = TAMS[tam], larg = vp.width > vp.height ? 360 : 200;
  const img = (dir, t) => fs.existsSync(path.join(dir, tam, t + '.png'))
    ? `<img src="file://${path.join(dir, tam, t + '.png')}" style="width:${larg}px;border:1px solid #888">`
    : `<div style="display:inline-block;width:${larg}px">(sem foto)</div>`;
  const html = `<body style="margin:0;padding:12px;background:#ddd;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:16px;width:${(larg * 2 + 28) * 3}px">` +
    telas.map(t => `<figure style="margin:0">${img(certas, t)} ${img(agora, t)}<figcaption>${t} — certa | agora</figcaption></figure>`).join('') + '</body>';
  const arq = path.join(previas, `telas-certas-${tam}.html`);
  fs.writeFileSync(arq, html);
  const p = await b.newPage({ viewport: { width: (larg * 2 + 28) * 3 + 24, height: 400 } });
  await p.goto('file://' + arq); await p.waitForTimeout(300);
  const png = path.join(previas, `telas-certas-${tam}.png`);
  await p.screenshot({ path: png, fullPage: true });
  await p.close(); fs.unlinkSync(arq);
  return path.relative(raiz, png);
}

// As fotos de agora viram as certas (todas, ou só as pedidas: "tela" ou "tamanho/tela")
function fixar(pedidas, versao) {
  let n = 0;
  for (const tam of Object.keys(TAMS)) {
    const dest = path.join(certas, tam);
    fs.mkdirSync(dest, { recursive: true });
    const quer = (t) => !pedidas.length || pedidas.includes(t) || pedidas.includes(`${tam}/${t}`);
    for (const f of pngs(dest)) if (quer(f.replace('.png', '')) && !fs.existsSync(path.join(agora, tam, f))) fs.unlinkSync(path.join(dest, f));
    for (const f of pngs(path.join(agora, tam))) if (quer(f.replace('.png', ''))) { fs.copyFileSync(path.join(agora, tam, f), path.join(dest, f)); n++; }
  }
  fs.writeFileSync(ARQ_NAVEGADOR, versao + '\n');
  return n;
}

async function principal(argv) {
  const b = await chromium.launch();
  const versao = b.version();
  const erros = await rodada(b, agora, TAMS, { estilos: false });
  if (erros.length) console.log('  ERRO: ' + erros.slice(0, 5).join(' | '));
  if (argv.includes('--fixar')) {
    const n = fixar(argv.filter(a => a !== '--fixar'), versao);
    await b.close();
    console.log(`${n} foto(s) certa(s) gravada(s) em ${path.relative(raiz, certas)}`);
    return erros.length ? 1 : 0;
  }
  const r = await comparar(b);
  const rel = r.mudou.map(m => `${m.tam}/${m.tela}: ${m.motivo}`);
  fs.writeFileSync(path.join(previas, 'telas-certas.txt'), rel.join('\n') + '\n');
  for (const tam of Object.keys(TAMS)) {
    const telas = r.mudou.filter(m => m.tam === tam).map(m => m.tela);
    if (telas.length) console.log('  folha: ' + await folha(b, tam, telas));
  }
  await b.close();
  rel.slice(0, 8).forEach(l => console.log('  ' + l));
  const guardada = fs.existsSync(ARQ_NAVEGADOR) ? fs.readFileSync(ARQ_NAVEGADOR, 'utf8').trim() : '';
  // Navegador de outra versão (ou o robô do GitHub, com outras letras de sistema) desenha diferente:
  // só avisa, para não travar por algo que não é do app
  const soAviso = r.mudou.length && (guardada !== versao || process.env.CI);
  if (soAviso) console.log(`  AVISO: ${guardada !== versao ? `fotos certas tiradas no navegador ${guardada || '?'}, este é ${versao}` : 'robô do GitHub'}; não trava.`);
  console.log(`Telas: ${r.iguais} iguais, ${r.ruido} com ruído, ${r.mudou.length} mudaram${r.mudou.length ? ' (se foi de propósito: node build/telas-certas.js --fixar)' : ''}.`);
  return (r.mudou.length && !soAviso) || erros.length ? 1 : 0;
}

principal(process.argv.slice(2)).then(c => process.exit(c));
