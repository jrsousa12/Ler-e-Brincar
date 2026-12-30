// Teste guardado: biblioteca de peças (build/biblioteca.js) com peças e PECAS.md de mentira: peça fora das regras,
// lista desatualizada, gravar sem navegador e a pasta padrão das prévias. Uso: node testes/t_biblioteca.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const raiz = path.join(__dirname, '..');
const B = require(path.join(raiz, 'build/biblioteca.js'));
const { TEMAS } = require(path.join(raiz, 'build/pecas/index.js'));
const semPw = require('./_sem_playwright');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
const peca = (svg, nome) => Object.assign(() => svg, { def: { tema: TEMAS[0], ancora: [0, 0], descricao: nome } });
const boa = { bola: peca('<circle cx="10" cy="10" r="5" fill="#fff" stroke="#000" stroke-width="3"/>', 'bola') };
const ruim = { ...boa, letra: peca('<text>A</text>', 'letra') };
const ouvir = async f => { const linhas = [], log = console.log; console.log = (...a) => linhas.push(a.join(' ')); try { return { cod: await f(), saida: linhas.join('\n') }; } finally { console.log = log; } };

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't-biblioteca-'));
  const md = path.join(tmp, 'PECAS.md');
  ok(B.problemas(ruim).some(e => e.startsWith('letra: ')) && !B.problemas(boa).length, 'peça fora das regras de estilo é acusada');
  fs.writeFileSync(md, B.lista(ruim));
  let r = await ouvir(() => B.principal(['--conferir'], { pc: ruim, arq: md }));
  ok(r.cod === 1 && /ERRO letra: /.test(r.saida) && /Peças com erro\./.test(r.saida), 'conferir: lista em dia, mas peça com erro');
  r = await ouvir(() => B.principal(['--conferir'], { pc: boa, arq: path.join(tmp, 'nada.md') }));
  ok(r.cod === 1 && /desatualizado/.test(r.saida), 'conferir: PECAS.md que falta está desatualizado');
  semPw.ligar();
  try { r = await ouvir(() => B.principal([], { pc: ruim, arq: md })); } finally { semPw.desligar(); }
  ok(r.cod === 1 && /PECAS\.md atualizado: 2 peças\.$/m.test(r.saida) && fs.readFileSync(md, 'utf8').includes('**letra**'), 'gravar sem navegador: lista sem foto e erro pela peça ruim');
  const antes = process.env.PREVIAS_PASTA;
  delete process.env.PREVIAS_PASTA;
  ok(B.pastaPrevias() === path.join(raiz, 'build/previas'), 'sem PREVIAS_PASTA: build/previas');
  if (antes !== undefined) process.env.PREVIAS_PASTA = antes;
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(falhas ? falhas + ' falha(s) em t_biblioteca' : 'OK t_biblioteca: peça com erro, lista desatualizada, sem navegador e pasta padrão');
  process.exit(falhas ? 1 : 0);
})();
