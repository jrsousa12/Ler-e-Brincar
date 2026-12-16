// Teste guardado: build/apagar-item.js apaga itens inteiros pelo id, sem deixar vírgula sobrando no último. Numa cópia.
// Uso: node testes/t_apagar_item.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_apagar-'));
fs.mkdirSync(path.join(tmp, 'conteudo'));
const arq = path.join(tmp, 'conteudo/teste.js');
fs.writeFileSync(arq, "LB.teste = [\n{id:'t-1', a:1},\n{id:'t-2', a:2},\n{id:'t-3', a:3}\n];\n");
const rodar = (...a) => spawnSync(process.execPath, [path.join(__dirname, '../build/apagar-item.js'), ...a], { cwd: tmp, encoding: 'utf8' });

ok(rodar().status === 1 && /Uso:/.test(rodar('teste').stdout), 'sem banco ou sem id: mostra o uso');
let r = rodar('teste', 't-2');
ok(/Apagadas 1 linha/.test(r.stdout) && !fs.readFileSync(arq, 'utf8').includes("'t-2'"), 'apaga o item do meio');
r = rodar('teste', 't-3');
const txt = fs.readFileSync(arq, 'utf8');
ok(!txt.includes("'t-3'") && /\{id:'t-1', a:1\}\n\];/.test(txt), 'apagar o último: o novo último fica sem vírgula');
const LB = {}; new Function('LB', txt)(LB);
ok(LB.teste.length === 1 && LB.teste[0].id === 't-1', 'arquivo continua válido');
fs.rmSync(tmp, { recursive: true, force: true });
console.log(falhas ? `t_apagar_item: ${falhas} falha(s)` : 't_apagar_item: OK');
process.exit(falhas ? 1 : 0);
