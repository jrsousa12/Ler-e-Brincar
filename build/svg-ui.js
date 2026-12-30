// Motor 19 (29/12): ícones de UI em SVG (pacote "39 SVGs V3") prontos para o app.
// Lê os originais em build/pedidos/svg-ui/<nome>.svg, mede o desenho no navegador, aumenta e centraliza
// até o tamanho da ficha (build/fichas/svg-ui.json) e põe a borda branca fina de adesivo (filtro de _filtro.svg).
// Uso: node build/svg-ui.js            (prévia: tamanho de antes e de depois de cada ícone)
//      node build/svg-ui.js --gravar   (grava icones/ui/<nome>.svg)
// Ícone sem tamanho na ficha: se ainda houver icones/ui/<nome>.webp, o alvo sai dele (o desenho fica do
// tamanho do ícone antigo, nunca menor que o original); senão, ALVO_PADRAO. O alvo novo fica na ficha.
// --figuras: o mesmo para as figuras dos exercícios (build/pedidos/svg-figuras/ → icones/figuras/, ficha svg-figuras.json).
// Pastas de teste pelo ambiente: SVG_UI_ORIGEM, SVG_UI_SAIDA, SVG_UI_FICHA.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const raiz = path.join(__dirname, '..');
const FIG = process.argv.includes('--figuras');
// Pastas de origem, saída e ficha (fig: as figuras dos exercícios; env: pastas de teste)
const pastas = (fig, env = process.env) => ({
  origem: env.SVG_UI_ORIGEM || path.join(raiz, 'build', 'pedidos', fig ? 'svg-figuras' : 'svg-ui'),
  saida: env.SVG_UI_SAIDA || path.join(raiz, 'icones', fig ? 'figuras' : 'ui'),
  ficha: env.SVG_UI_FICHA || path.join(raiz, 'build', 'fichas', fig ? 'svg-figuras.json' : 'svg-ui.json')
});
const { origem: ORIGEM, saida: SAIDA, ficha: FICHA } = pastas(FIG);
// O filtro da borda é um só: o da pasta de origem, se ela tiver, senão o dos ícones de UI
const FILTRO = [path.join(ORIGEM, '_filtro.svg'), path.join(raiz, 'build', 'pedidos', 'svg-ui', '_filtro.svg')].find(f => fs.existsSync(f));
const ALVO_MAX = 56;        // maior lado do desenho (quadro 64): sobra para a borda e a sombra
const ALVO_PADRAO = 52;
const BORDA = 1.6;          // espessura da borda branca (o pacote trazia 2.6, grossa demais)
const CENTRO = [32, 31];    // um pouco acima do meio: a sombra fica embaixo

const filtro = () => fs.readFileSync(FILTRO, 'utf8')
  .match(/<filter[\s\S]*<\/filter>/)[0]
  .replace(/radius="[\d.]+"/, `radius="${BORDA}"`)
  .replace(/x="[-\d.%]+" y="[-\d.%]+" width="[\d.%]+" height="[\d.%]+"/, 'x="-12%" y="-12%" width="124%" height="128%"');

// Mede a caixa do que aparece (pixels não transparentes), em unidades do quadro 64
async function medir(pagina, dataUrl) {
  return pagina.evaluate(async (u) => {
    const im = new Image(); im.src = u; await im.decode();
    const L = 256, c = document.createElement('canvas'); c.width = c.height = L;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, L, L);
    const d = x.getImageData(0, 0, L, L).data;
    let x0 = L, y0 = L, x1 = -1, y1 = -1;
    for (let y = 0; y < L; y++) for (let i = 0; i < L; i++) {
      if (d[(y * L + i) * 4 + 3] > 20) { x0 = Math.min(x0, i); y0 = Math.min(y0, y); x1 = Math.max(x1, i + 1); y1 = Math.max(y1, y + 1); }
    }
    return [x0, y0, x1, y1].map(v => v * 64 / L);
  }, dataUrl);
}

const url = (tipo, buf) => 'data:' + tipo + ';base64,' + Buffer.from(buf).toString('base64');
const maior = c => Math.max(c[2] - c[0], c[3] - c[1]);
const arred = v => Math.round(v * 100) / 100;

// Monta o SVG final: desenho original dentro de um grupo que aumenta e centraliza, com a borda por fora
function montar(svg, caixa, alvo) {
  const s = alvo / maior(caixa);
  const cx = (caixa[0] + caixa[2]) / 2, cy = (caixa[1] + caixa[3]) / 2;
  const abre = svg.match(/<svg[^>]*>/)[0];
  const miolo = svg.slice(svg.indexOf(abre) + abre.length, svg.lastIndexOf('</svg>')).trim();
  const transf = `translate(${CENTRO[0]} ${CENTRO[1]}) scale(${arred(s)}) translate(${arred(-cx)} ${arred(-cy)})`;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">\n' +
    '<defs>' + filtro() + '</defs>\n<g filter="url(#lb-sticker-v3)"><g transform="' + transf + '">\n' + miolo + '\n</g></g>\n</svg>\n';
}

function conferir(nome, svg) {
  if (/<script|\son\w+=|<foreignObject|href="https?:/i.test(svg)) return 'tem código ou link de fora';
  if (!/viewBox="0 0 64 64"/.test(svg)) return 'sem viewBox 0 0 64 64';
  return '';
}

async function rodar(gravar) {
  const ficha = fs.existsSync(FICHA) ? JSON.parse(fs.readFileSync(FICHA, 'utf8')) : {};
  ficha.alvos = ficha.alvos || {};
  const nomes = fs.readdirSync(ORIGEM).filter(f => f.endsWith('.svg') && !f.startsWith('_')).map(f => f.slice(0, -4)).sort();
  const b = await chromium.launch();
  const p = await b.newPage();
  const linhas = [], erros = [];
  for (const nome of nomes) {
    const svg = fs.readFileSync(path.join(ORIGEM, nome + '.svg'), 'utf8');
    const erro = conferir(nome, svg);
    if (erro) { erros.push(nome + ': ' + erro); continue; }
    const caixa = await medir(p, url('image/svg+xml', svg));
    if (!ficha.alvos[nome]) {
      const webp = path.join(SAIDA, nome + '.webp');
      const antigo = fs.existsSync(webp) ? maior(await medir(p, url('image/webp', fs.readFileSync(webp)))) - 2 * BORDA : ALVO_PADRAO;
      ficha.alvos[nome] = arred(Math.min(ALVO_MAX, Math.max(antigo, maior(caixa))));
    }
    const final = montar(svg, caixa, ficha.alvos[nome]);
    linhas.push(`${nome.padEnd(14)} ${maior(caixa).toFixed(1)} → ${ficha.alvos[nome]}`);
    if (gravar) fs.writeFileSync(path.join(SAIDA, nome + '.svg'), final);
  }
  await b.close();
  if (gravar) {
    ficha._leia = 'Motor build/svg-ui.js: maior lado de cada desenho no quadro 64 (calibrar = editar o número e rodar --gravar).';
    fs.writeFileSync(FICHA, JSON.stringify({ _leia: ficha._leia, alvos: ficha.alvos }, null, 2) + '\n');
  }
  return { linhas, erros, total: nomes.length };
}

if (require.main === module) {
  const gravar = process.argv.includes('--gravar');
  rodar(gravar).then(({ linhas, erros, total }) => {
    console.log(linhas.join('\n'));
    erros.forEach(e => console.log('ERRO ' + e));
    console.log(`${total} ícones, ${erros.length} com erro` + (gravar ? ` — gravados em ${path.relative(raiz, SAIDA)}/` : ' (prévia; --gravar grava)'));
    process.exit(erros.length ? 1 : 0);
  });
}

module.exports = { rodar, montar, conferir, pastas };
