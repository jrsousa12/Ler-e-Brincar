// Dados do motor build/ampliar.js: quantas questões cada tema tem, o registro das rodadas e a escolha dos temas.
// Registro: build/fichas/ampliar.json (AMPLIAR_REGISTRO troca o arquivo, nos testes). Temas e frases: build/fichas/pedir.json.
'use strict';
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const fichaPedir = JSON.parse(fs.readFileSync(path.join(__dirname, 'fichas/pedir.json'), 'utf8'));
const arqRegistro = () => process.env.AMPLIAR_REGISTRO || path.join(__dirname, 'fichas/ampliar.json');
const pastaPedidos = () => process.env.PEDIDOS_RAIZ || path.join(raiz, 'build/pedidos');
const LEIA = 'Motor build/ampliar.js (gerado; não editar à mão). inicio: questões de cada tema quando a onda começou; ' +
  'meta: quantas somar a cada tema (1ª onda); alvo: até quantas levar cada tema (ondas seguintes); maxPedido: questões por pedido; ' +
  'porRodada: temas por rodada; rodadas: temas pedidos e quantas foram gravadas de cada; ondas: as ondas já fechadas.';

// Quantas questões há hoje de cada habilidade da BNCC: { EF02LP08: { tipo: 'lp', n: 1 } }
function contagem() {
  const LB = require('./carregar')();
  const c = {};
  for (const tipo of ['lp', 'mat']) for (const q of LB[tipo]) {
    const k = q.habilidadeBNCC;
    c[k] = c[k] || { tipo, n: 0 };
    c[k].n++;
  }
  return c;
}

// Lê o registro; na primeira vez, fixa o ponto de partida dos temas que existem no app e estão na ficha
function registro() {
  if (fs.existsSync(arqRegistro())) return JSON.parse(fs.readFileSync(arqRegistro(), 'utf8'));
  const c = contagem(), inicio = {};
  for (const tipo of ['lp', 'mat']) for (const t of fichaPedir.temas[tipo]) if (c[t.bncc]) inicio[t.bncc] = c[t.bncc].n;
  return { _leia: LEIA, meta: 25, porRodada: 6, inicio, rodadas: [] };
}
const salvar = reg => fs.writeFileSync(arqRegistro(), JSON.stringify(reg, null, 2) + '\n');

// Nome curto de cada habilidade, o mesmo que o app mostra (js/nomeshab.js); vira o título das questões novas
function nomes() {
  const LB = {};
  new Function('LB', fs.readFileSync(path.join(raiz, 'js/nomeshab.js'), 'utf8'))(LB);
  return LB.nomeHabilidade;
}

// Situação de cada tema: tipo (lp, mat), roteiro (lp, lingua, mat), série, nível, frase, nome, início, agora, ganhou, falta
function temas(reg) {
  const c = contagem(), nome = nomes();
  return Object.keys(reg.inicio).map(bncc => {
    const tipo = fichaPedir.temas.lp.some(t => t.bncc === bncc) ? 'lp' : 'mat';
    const f = fichaPedir.temas[tipo].find(t => t.bncc === bncc);
    const agora = (c[bncc] || { n: 0 }).n, ganhou = agora - reg.inicio[bncc];
    const falta = reg.alvo ? Math.max(0, reg.alvo - agora) : Math.max(0, reg.meta - ganhou);
    const roteiro = tipo === 'lp' && f.roteiro === 'lingua' ? 'lingua' : tipo;
    return { bncc, tipo, roteiro, serie: f.serie, nivel: f.serie === 2 ? 1 : 2, nome: nome(bncc), soEscolha: !!f.so_escolha, tema: f.tema, inicio: reg.inicio[bncc], agora, ganhou, falta };
  });
}

// Rodada ainda aberta (algum tema sem resposta gravada)
const aberta = reg => reg.rodadas.find(r => r.temas.some(b => r.gravados[b] == null));

// Próximos temas: os que ainda faltam, começando pelos que têm menos questões
function proximos(reg, lista, qtd) {
  return lista.filter(t => t.falta > 0).sort((a, b) => a.agora - b.agora || a.bncc.localeCompare(b.bncc)).slice(0, qtd);
}

// Abre uma onda nova: guarda a atual em ondas e leva cada tema até o alvo, com pedidos de até maxPedido questões
function novaOnda(reg, alvo, porRodada, maxPedido) {
  const c = contagem(), n = (reg.onda || 1) + 1;
  const daOnda = reg.rodadas.filter(r => (r.onda || 1) === n - 1).length;
  reg.ondas = [...(reg.ondas || []), { n: n - 1, meta: reg.meta, alvo: reg.alvo, inicio: reg.inicio, rodadas: daOnda,
    fim: new Date().toISOString().slice(0, 10) }];
  Object.assign(reg, { onda: n, alvo, porRodada, maxPedido, inicio: {} });
  for (const b of Object.keys(reg.ondas[reg.ondas.length - 1].inicio)) reg.inicio[b] = (c[b] || { n: 0 }).n;
  reg._leia = LEIA;
  return reg;
}
const rodadasDaOnda = reg => reg.rodadas.filter(r => (r.onda || 1) === (reg.onda || 1));

const pastaRodada = n => path.join(pastaPedidos(), 'ampliar-' + n);

module.exports = { contagem, registro, salvar, temas, aberta, proximos, novaOnda, rodadasDaOnda, pastaRodada, raiz };
