// Ajudante comum de teste: finge que o Playwright não está instalado (require('playwright') falha),
// para testar o caminho "sem navegador" dos motores. Uso no mesmo processo: ligar() e desligar();
// num motor rodado à parte: node -r ./testes/_sem_playwright.js build/motor.js (liga sozinho).
'use strict';
const Module = require('module');
const original = Module._resolveFilename;
function ligar() {
  Module._resolveFilename = function (pedido, ...resto) {
    if (pedido === 'playwright') { const e = new Error("Cannot find module 'playwright'"); e.code = 'MODULE_NOT_FOUND'; throw e; }
    return original.call(this, pedido, ...resto);
  };
}
const desligar = () => { Module._resolveFilename = original; };
if (!require.main) ligar();   // carregado com -r (antes do programa principal): liga já
module.exports = { ligar, desligar };
