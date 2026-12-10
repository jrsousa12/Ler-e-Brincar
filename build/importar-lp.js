// Importador de Português: transforma o lote em JSON enviado pelo dono num pedido do gerar-lp.
// Uso: node build/importar-lp.js <lote.json> [pedido.txt] [--lingua] [--molde interpretacao] [--titulo "Pistas do texto"] [--nivel 2] [--bncc EF15LP03] [--aceitar]
// Cada item do JSON: { textoBase?, enunciado, opcoes: [3], correta: índice, explicacao, tiposErradas?: [2], categoria? }
// Na chegada, confere as regras do roteiro (build/roteiros/lote-lp.md) com o motor de ajuste: tamanho da certa,
// erradas equilibradas, tipos diferentes da série, nada absurdo. Com problema, não grava e escreve
// <lote>-conferencia.txt para colar na outra IA; --aceitar importa mesmo assim (o ajuste corrige depois).
// Depois: node build/gerar-lp.js <pedido.txt> --gravar e node build/ajustar-lp.js <ids gravados> (folha de revisão).
'use strict';
const regras = require('./ajustar-regras.js');
const { opcao, importarLote } = require('./importar-comum.js');
const { nivelDoItem } = require('./ampliar-pedido.js');

// Tira o que quebraria a linha do pedido: "|" separa campos, aspas fecham o texto do "Leia:"
const limpar = s => String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/\|/g, '/').trim();
const semAspas = s => limpar(s).replace(/"/g, "'");

function linhaDe(item, op) {
  const { textoBase, enunciado, opcoes, correta, explicacao } = item;
  if (!enunciado || !Array.isArray(opcoes) || opcoes.length !== 3) throw new Error('precisa de enunciado e 3 opções');
  if (!Number.isInteger(correta) || correta < 0 || correta > 2) throw new Error('correta deve ser 0, 1 ou 2');
  if (!explicacao) throw new Error('falta a explicação');
  const enun = (textoBase ? 'Leia: "' + semAspas(textoBase) + '" ' : '') + limpar(enunciado);
  const ops = opcoes.map((o, i) => (i === correta ? '*' : '') + limpar(o));
  const campos = [op.molde, enun, ...ops, limpar(explicacao)];
  if (campos.some(c => /^\*?\w+=/.test(c))) throw new Error('um campo começa com "palavra=" (o gerador leria como chave)');
  const titulo = op.titulo || limpar(item.categoria);
  if (titulo) campos.push('titulo=' + titulo);
  const nivel = nivelDoItem(item, op.nivel);   // o "nivel" do item vale mais que o --nivel (onda difícil)
  if (nivel) campos.push('nivel=' + nivel);
  if (op.bncc) campos.push('bncc=' + op.bncc);
  return campos.join(' | ');
}

// Problemas do item pelas regras do roteiro (lista vazia = está bom)
function conferirItem(item, nivel) {
  const { textoBase, enunciado, opcoes, correta } = item;
  const serie = regras.serieDe(nivel);
  const tipos = Array.isArray(item.tiposErradas) && item.tiposErradas.length === 2 ? item.tiposErradas : null;
  const reserva = Object.keys(serie.tipos); // sem tipos, confere o resto com dois tipos válidos
  const erradas = opcoes.filter((o, i) => i !== correta).map((o, i) => ({ texto: limpar(o), tipo: tipos ? tipos[i] : reserva[i] }));
  const enun = (textoBase ? 'Leia: "' + semAspas(textoBase) + '" ' : '') + limpar(enunciado);
  const p = regras.conferir({ enunciado: enun, nivel }, { certa: limpar(opcoes[correta]), erradas });
  if (!tipos) p.unshift('falta "tiposErradas" com os 2 tipos das erradas (' + reserva.join(', ') + ')');
  return p;
}

// --lingua (ortografia, sílabas, gramática; roteiro build/roteiros/lote-lingua.md): regras próprias, sem texto
const TIPOS_LINGUA = ['troca-letra', 'falta-letra', 'sobra-letra', 'junta-separa', 'conta-errada', 'parecida', 'outra-classe', 'sinal-errado'];
function conferirLingua(item) {
  const { opcoes, correta, explicacao } = item, p = [];
  const certa = limpar(opcoes[correta]);
  if (certa.length > 60) p.push('a certa tem ' + certa.length + ' letras (máximo 60)');
  if (new Set(opcoes.map(o => limpar(o).toLowerCase())).size !== 3) p.push('as 3 opções precisam ser diferentes');
  if (limpar(item.enunciado).length > 200) p.push('enunciado comprido demais (máximo 200 letras)');
  const tipos = item.tiposErradas;
  if (!Array.isArray(tipos) || tipos.length !== 2) p.push('falta "tiposErradas" com os 2 tipos das erradas');
  else tipos.filter(t => !TIPOS_LINGUA.includes(t)).forEach(t => p.push('tipo de errada "' + t + '" não existe (' + TIPOS_LINGUA.join(', ') + ')'));
  if (/"/.test(item.enunciado + explicacao + opcoes.join(''))) p.push('use aspas simples, não aspas duplas');
  return p;
}

function principal(argv) {
  const args = [...argv];
  const aceitar = args.includes('--aceitar'), lingua = args.includes('--lingua');
  const op = { molde: opcao(args, 'molde') || (lingua ? 'escolha' : 'interpretacao'), titulo: opcao(args, 'titulo'), nivel: opcao(args, 'nivel'), bncc: opcao(args, 'bncc') };
  const [entrada, saida = (entrada || '').replace(/\.json$/, '') + '.txt'] = args.filter(a => !a.startsWith('--'));
  if (!entrada) { console.log('Uso: node build/importar-lp.js <lote.json> [pedido.txt] [--molde interpretacao] [--titulo ...] [--nivel 2] [--bncc ...] [--aceitar]'); return 1; }
  return importarLote({
    motor: 'importar-lp.js', entrada, saida, aceitar, notaAceitar: ' (o ajuste corrige depois)',
    linhaDe: (item) => linhaDe(item, op),
    conferir: (item) => lingua ? conferirLingua(item) : conferirItem(item, nivelDoItem(item, op.nivel || 2)),
    depois: 'node build/gerar-lp.js ' + saida + ' --gravar e node build/ajustar-lp.js <ids gravados>',
  });
}

if (require.main === module) process.exit(principal(process.argv.slice(2)));
module.exports = { linhaDe, conferirItem, conferirLingua };
