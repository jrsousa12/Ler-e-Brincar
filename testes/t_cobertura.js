// Motor de cobertura (build/cobertura.js): contas dos trechos, linhas de código e a trava "código novo sem teste", numa cópia.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { cobertas, unir } = require('../build/cobertura-v8.js');
const { linhasDeCodigo } = require('../build/cobertura.js');

let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FALHA: ' + m); } };

// 1. Trechos do V8: função nunca chamada desfaz o trecho de fora; união junta
const r = cobertas(100, [{ ranges: [{ startOffset: 0, endOffset: 100, count: 1 }, { startOffset: 40, endOffset: 60, count: 0 }] }]);
ok(JSON.stringify(r) === '[[0,40],[60,100]]', 'trecho de função sem chamada fica de fora: ' + JSON.stringify(r));
ok(JSON.stringify(unir([[[0, 10]], [[5, 20], [30, 40]]])) === '[[0,20],[30,40]]', 'união de execuções');

// 2. Só conta linha de código (não comentário, não chave solta)
const cod = linhasDeCodigo("'use strict';\n// nota\n/* a\n b */\nconst a = 1;\nif (a) {\n  f();\n}\n\n");
ok(cod.map(l => l.n).join() === '5,6,7', 'linhas de código: ' + cod.map(l => l.n));

// 3. Trava, numa cópia: arquivo com 4 linhas de código
const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'cob-'));
const w = (rel, t) => { fs.mkdirSync(path.dirname(path.join(raiz, rel)), { recursive: true }); fs.writeFileSync(path.join(raiz, rel), t); };
const fonte = 'const a = 1;\nconst b = 2;\nconst c = 3;\nconst d = 4;\n';
w('js/a.js', fonte);
w('build/fichas/etapas.json', JSON.stringify({ etapas: { t_x: 'testes/t_x.js' } }));
w('testes/t_x.js', '');
fs.mkdirSync(path.join(raiz, 'docs'));
const dir = path.join(raiz, 'dados'); fs.mkdirSync(path.join(dir, 'v8'), { recursive: true });
const dados = rodado => {   // 5 execuções de navegador e 5 de Node (mínimo para a conferência valer)
  for (let i = 0; i < 5; i++) {
    fs.writeFileSync(path.join(dir, `nav-t-${i}.json`), JSON.stringify({ 'js/a.js': rodado }));
    // execução de Node: o arquivo inteiro rodou, menos a função que ocupa o fim dele
    const f = { functionName: '', isBlockCoverage: true, ranges: [{ startOffset: 0, endOffset: fonte.length, count: 1 }] };
    fs.writeFileSync(path.join(dir, 'v8', `c${i}.json`), JSON.stringify({ result: [{ url: 'file://' + path.join(raiz, 'js/a.js'), functions: [f] }, { url: 'node:fs', functions: [] }, { url: 'file:///nao/existe.js', functions: [] }] }));
  }
};
const cob = (...a) => spawnSync(process.execPath, [path.join(__dirname, '../build/cobertura.js'), ...a],
  { env: { ...process.env, CONTEUDO_RAIZ: raiz, COBERTURA_DIR: dir }, encoding: 'utf8' });

dados([]);   // nada do navegador: só o Node cobre o arquivo
let s = cob('--fixar');
ok(/Base gravada/.test(s.stdout), 'fixar grava a base');
s = cob('--conferir');
ok(s.status === 0 && /100%/.test(s.stdout), 'tudo coberto: passa · ' + s.stdout.trim());

// código novo sem teste num arquivo que já estava na base
w('js/a.js', fonte + 'const e = 5;\nconst f = 6;\n');
ok(cob('--conferir').status === 0, 'até 2 linhas soltas passam (ruído de tempo)');
w('js/a.js', fonte + 'const e = 5;\nconst f = 6;\nconst g = 7;\n');
s = cob('--conferir');
ok(s.status === 1 && /\+3 linha\(s\) sem teste/.test(s.stdout) && /Crie ou amplie um teste/.test(s.stdout), 'linhas novas sem teste: falha e manda criar teste · ' + s.stdout);

// arquivo novo sem teste
w('js/a.js', fonte); w('js/nova.js', 'const x = 1;\nconst y = 2;\n');
s = cob('--conferir');
ok(s.status === 1 && /js\/nova.js: arquivo novo/.test(s.stdout), 'arquivo novo sem teste falha');

// teste que não está nas etapas nunca roda
w('js/nova.js', ''); w('testes/t_solto.js', '');
s = cob('--conferir');
ok(s.status === 1 && /t_solto.js: teste fora/.test(s.stdout), 'teste fora das etapas falha');

// poucos dados (rodada parcial) não vale como conferência
fs.rmSync(path.join(dir, 'v8'), { recursive: true });
s = cob('--conferir');
ok(s.status === 1 && /sem dados suficientes/.test(s.stdout), 'rodada parcial não confere');

fs.rmSync(raiz, { recursive: true, force: true });
console.log(falhas ? `${falhas} falha(s) em t_cobertura` : 'OK t_cobertura: trechos, linhas de código e a trava de código sem teste');
process.exit(falhas ? 1 : 0);
