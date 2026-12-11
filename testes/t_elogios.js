// Teste guardado: elogios variados do acerto (js/elogios.js). Uso: node testes/t_elogios.js
'use strict';
const path = require('path');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
globalThis.LB = {};
require(path.join(__dirname, '../js/elogios.js'));

const L = LB.elogio.LISTA;
ok(L.length >= 25 && new Set(L).size === L.length, 'lista grande e sem repetidos');
ok(L.some(e => e.split(' ').length >= 3), 'tem frases curtas, não só palavras');
ok(L.every(e => !/esperta|esperto|garota|garoto|menina|menino/i.test(e)), 'elogios servem para menina e menino');
ok(LB.elogio() === LB.elogio(), 'no mesmo instante (texto + fala) o elogio é o mesmo');

// Sorteios seguidos (simulando o tempo passar): nenhum repete dentro de 10
const agora = Date.now; let t = agora();
Date.now = () => (t += 1000);
const seq = Array.from({ length: 60 }, () => LB.elogio());
Date.now = agora;
ok(seq.every((e, i) => !seq.slice(Math.max(0, i - 10), i).includes(e)), 'não repete nos últimos 10');
ok(new Set(seq).size >= 20, 'varia bastante em 60 acertos');
ok(seq.filter(e => e === 'Isso!').length <= 6, '"Isso!" no máximo 1 vez a cada 11 acertos');

console.log(falhas ? `t_elogios: ${falhas} falha(s)` : 't_elogios: OK');
process.exit(falhas ? 1 : 0);
