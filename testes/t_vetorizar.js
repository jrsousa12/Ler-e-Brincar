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
// --gravar só na cópia do conteúdo
const antes = c.ler('colorir.js');
rodar(path.join(imagens, '03-coracao.jpg'), '--gravar');
ok(c.ler('colorir.js') !== antes, '--gravar muda a cópia do conteúdo');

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
