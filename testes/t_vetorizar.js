// Teste guardado: motor vetorizar (build/vetorizar.js + vetorizar-tracar.js): imagem → desenho de colorir.
// Uso: node testes/t_vetorizar.js. Tudo numa pasta temporária (imagens, pedido, prévia e cópia do conteúdo).
'use strict';
const fs = require('fs');
const path = require('path');
const copia = require('./_gerador');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

const c = copia('build/vetorizar.js');
const imagens = path.join(c.pasta, 'imagens');
fs.mkdirSync(imagens);
const img = path.join(raiz, 'build/pedidos/imagens/03-coracao.jpg');
fs.copyFileSync(img, path.join(imagens, '03-coracao.jpg'));
fs.copyFileSync(img, path.join(imagens, 'sem-numero.jpg'));
const saida = path.join(c.pasta, 'pedido.js');
Object.assign(process.env, { VETORIZAR_SAIDA: saida, VETORIZAR_IMAGENS: imagens, PREVIA_PASTA: c.pasta, PREVIAS_PASTA: c.pasta });

// Sem nome de imagem: pega todas da pasta; a sem número é pulada; o traço vira partes pintáveis
const rodar = (...a) => {
  const env = { ...process.env, CONTEUDO_RAIZ: c.pasta };
  return require('child_process').execFileSync('node', [path.join(raiz, 'build/vetorizar.js'), ...a], { env, encoding: 'utf8' });
};
const s = rodar();
ok(/colorir-03 ← 03-coracao\.jpg: \d+ partes/.test(s), 'imagem com número vira desenho');
ok(/PULADA sem-numero\.jpg/.test(s), 'imagem sem número é pulada');
const pedido = require(saida);
ok(pedido.length === 1 && pedido[0].id === 'colorir-03' && /<path class="solto"/.test(pedido[0].svg), 'pedido com o traço e as partes');
ok(fs.existsSync(path.join(c.pasta, 'colorir.png')), 'prévia na pasta temporária');
ok((pedido[0].svg.match(/<path class="solto"/g) || []).length === 1, 'uma linha só, por cima das partes');

// Peças da linha fina e da partilha (30/12): figura pequena feita aqui
const { distancia, esqueleto, repartir, linhaFina } = require(path.join(raiz, 'build/vetorizar-afinar.js'));
const n = 60, m = new Uint8Array(n * n);
const pinta = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y * n + x] = 1; };
pinta(5, 28, 54, 36);                                   // barra grossa (9 px) atravessando: divide em cima e embaixo
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x - 30) ** 2 + (y - 12) ** 2 <= 100) m[y * n + x] = 1;   // olho cheio (bem mais grosso que a linha)
const esq = esqueleto(m, n);
let naBarra = 0;
for (let y = 28; y <= 36; y++) naBarra += esq[y * n + 30];
ok(naBarra === 1, 'esqueleto deixa a barra com 1 pixel de altura: ' + naBarra);
ok(Math.abs(distancia(Uint8Array.from([1, 0, 0, 0]), 2)[3] - 4 / 3) < 0.01, 'distância na diagonal');
const { linha, cheia } = linhaFina(m, n, 3);
let altura = 0;
for (let y = 28; y <= 36; y++) altura += linha[y * n + 20];
ok(altura >= 2 && altura <= 4, 'barra grossa afina para ~3 px: ' + altura);
ok(cheia[12 * n + 30] && linha[12 * n + 30] && linha[12 * n + 25], 'olho continua cheio');
ok(linhaFina(new Uint8Array(16), 4, 3).linha.every(v => !v), 'imagem sem traço: linha vazia');
const rot = new Int32Array(n * n).fill(-1);
rot[0] = 0; rot[(n - 1) * n] = 1;
const bloq = new Uint8Array(n * n); bloq[12 * n + 30] = 1;
repartir(rot, n, bloq);
ok(rot[12 * n + 30] === -1 && [...rot].filter(v => v < 0).length === 1, 'repartir: todo pixel com uma parte, menos o bloqueado');
ok(rot[20 * n + 30] === 0 && rot[45 * n + 30] === 1, 'repartir: cada lado com a parte mais perto');
// --gravar só na cópia do conteúdo
const gr = rodar(path.join(imagens, '03-coracao.jpg'), '--gravar');
ok(/Gravado: 1 desenho/.test(gr) && c.ler('colorir.js').includes(pedido[0].svg.slice(0, 200)), '--gravar grava na cópia do conteúdo');

// Imagem PNG feita aqui (anel + olho preto pequeno com brilho branco): lê PNG e o brilho (menor que uma parte) dentro do olho fica branco
(async () => {
  const pw = require('playwright'), b2 = await pw.chromium.launch(), p2 = await b2.newPage({ viewport: { width: 600, height: 600 } });
  await p2.setContent('<body style="margin:0;background:#fff"><svg width="600" height="600"><circle cx="300" cy="300" r="220" fill="none" stroke="#000" stroke-width="10"/>' +
    '<circle cx="300" cy="300" r="25" fill="#000"/><circle cx="296" cy="296" r="3" fill="#fff"/></svg></body>');
  const png = path.join(c.pasta, '05-olho.png');
  await p2.screenshot({ path: png }); await b2.close();
  const so = rodar(png);
  ok(/colorir-05 ← 05-olho\.png: \d+ partes/.test(so), 'imagem PNG vira desenho · ' + so.split('\n')[0]);
  const V = require(path.join(raiz, 'build/vetorizar.js'));
  const guarda = { VETORIZAR_IMAGENS: process.env.VETORIZAR_IMAGENS, VETORIZAR_SAIDA: process.env.VETORIZAR_SAIDA };
  delete process.env.VETORIZAR_IMAGENS; delete process.env.VETORIZAR_SAIDA;
  ok(V.pastaImagens() === path.join(raiz, 'build/pedidos/imagens') && V.arquivoSaida() === path.join(raiz, 'build/pedidos/colorir-imagens.js'), 'sem pastas de teste: as do projeto');
  Object.assign(process.env, guarda);
})().then(() => {
// Aprender as peças (já em dia: grava o mesmo) e a foto da biblioteca na pasta temporária
const aprendidas = path.join(raiz, 'build/pecas/aprendidas.js'), pecasMd = path.join(raiz, 'build/pecas/PECAS.md');
const [a0, m0] = [aprendidas, pecasMd].map(f => fs.readFileSync(f, 'utf8'));
const ap = require('child_process').execFileSync('node', [path.join(raiz, 'build/aprender.js')], { env: process.env, encoding: 'utf8' });
ok(/Aprendidas \d+ peças/.test(ap) && /PECAS\.md atualizado: \d+ peças\. Foto:/.test(ap), 'aprender + biblioteca com foto: ' + ap);
ok(fs.existsSync(path.join(c.pasta, 'pecas.png')), 'foto das peças na pasta temporária');
ok(fs.readFileSync(aprendidas, 'utf8') === a0 && fs.readFileSync(pecasMd, 'utf8') === m0, 'peças em dia: nada mudou');

c.apagar();
console.log(falhas ? `t_vetorizar: ${falhas} falha(s)` : 't_vetorizar: OK');
process.exit(falhas ? 1 : 0);
});
