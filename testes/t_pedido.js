// Teste guardado: peças comuns dos geradores (build/pedido.js) com um banco de mentira: menos de 3 opções,
// sem pedido, emoji repetido, --ver e a pasta padrão do conteúdo. Uso: node testes/t_pedido.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const raiz = path.join(__dirname, '..');
const P = require(path.join(raiz, 'build/pedido.js'));
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
const ouvir = f => { const linhas = [], log = console.log; console.log = (...a) => linhas.push(a.join(' ')); try { return { cod: f(), saida: linhas.join('\n') }; } finally { console.log = log; } };

ok(/precisa de 3 opções/.test((() => { try { P.escolha(['*a', 'b']); } catch (e) { return e.message; } })()), 'menos de 3 opções: erro');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't-pedido-'));
fs.writeFileSync(path.join(tmp, 'teste.js'), 'LB.teste = [\n];\n');
fs.writeFileSync(path.join(tmp, 'pedido.txt'), 'um\ndois\n');
const cfg = { arquivo: 'teste', chave: 'teste', prefixo: 'tt', digitos: 2, uso: 'Uso: teste', montar: t => ({ enunciado: t, _emoji: '⭐', habilidadeBNCC: 'X' }) };
const antes = process.env.CONTEUDO_RAIZ;
process.env.CONTEUDO_RAIZ = tmp;
let r = ouvir(() => P.rodar(cfg, []));
ok(r.cod === 1 && r.saida === 'Uso: teste', 'sem pedido mostra o uso');
r = ouvir(() => P.rodar(cfg, [path.join(tmp, 'pedido.txt'), '--ver']));
ok(r.cod === 0 && /linha 2: aviso, mesmo emoji da anterior \(⭐\)/.test(r.saida) && /\{"id":"tt-01","enunciado":"um"/.test(r.saida), 'emoji repetido avisa e --ver mostra cada item · ' + r.saida);
delete process.env.CONTEUDO_RAIZ;
ok(P.pastaConteudo() === path.join(raiz, 'conteudo'), 'sem CONTEUDO_RAIZ: a pasta conteudo do projeto');
if (antes !== undefined) process.env.CONTEUDO_RAIZ = antes;
fs.rmSync(tmp, { recursive: true, force: true });
console.log(falhas ? falhas + ' falha(s) em t_pedido' : 'OK t_pedido: opções, uso, emoji repetido, --ver e pasta padrão');
process.exit(falhas ? 1 : 0);
