// Motor "listas das brincadeiras" (Motor 15, 10/12): rimas, pontuação, frases e escrever certo ficam em conteudo/listas.js.
// Uso:
//   node build/listas.js                         painel: quantos itens cada lista tem (e por nível)
//   node build/listas.js ver <lista>             mostra a lista, uma linha por item (no formato do pedido)
//   node build/listas.js pedir <lista> [--qtd N] texto para a outra IA em build/pedidos/listas/pedido-<lista>.txt
//   node build/listas.js gravar <lista> <arquivo.txt> [--gravar]   confere a resposta (prévia); --gravar acrescenta e sobe a VERSAO
// Listas e regras de cada uma: build/listas-regras.js. Roteiros (textos dos pedidos): build/fichas/listas.json. Teste: testes/t_listas.js.
'use strict';
const fs = require('fs');
const path = require('path');
const R = require('./listas-regras');
const { opcao } = require('./importar-comum.js');

const raiz = path.join(__dirname, '..');
const arqListas = () => process.env.LISTAS_ARQ || path.join(raiz, 'conteudo/listas.js');
const arqSw = () => process.env.SW_ARQ || path.join(raiz, 'sw.js');
const pastaPedidos = () => process.env.LISTAS_PEDIDOS || path.join(raiz, 'build/pedidos/listas');
const ficha = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'fichas/listas.json'), 'utf8'));

// Lê conteudo/listas.js e devolve { rimas: [...], pontuacao: [...], frases: [...], ortografia: [...] }
function ler() {
  const LB = {};
  new Function('LB', fs.readFileSync(arqListas(), 'utf8'))(LB);
  return LB.listas;
}

// Grava conteudo/listas.js: um item por linha (fácil de ver no git)
function escrever(listas) {
  const corpo = Object.keys(R.LISTAS).map(nome =>
    '  ' + nome + ': [\n' + listas[nome].map(x => '    ' + JSON.stringify(x)).join(',\n') + '\n  ]').join(',\n');
  fs.writeFileSync(arqListas(), '// Listas das brincadeiras (Motor 15, 10/12). Gerado por build/listas.js: nunca editar à mão.\n' +
    '// rimas: [final, "PALAVRA emoji", ...] · pontuacao e frases: [frase, emoji] · ortografia: [palavra com [buraco], emoji, regra, nível]\n' +
    'LB.listas = {\n' + corpo + '\n};\n');
}

// Sobe a VERSAO do sw.js (o app baixa a lista nova)
function subirVersao() {
  const s = fs.readFileSync(arqSw(), 'utf8');
  const m = s.match(/const VERSAO = 'lb-v(\d+)'/);
  if (!m) return '';
  fs.writeFileSync(arqSw(), s.replace(m[0], "const VERSAO = 'lb-v" + (+m[1] + 1) + "'"));
  return 'lb-v' + (+m[1] + 1);
}

function painel() {
  const l = ler();
  for (const nome of Object.keys(R.LISTAS)) {
    const niv = R.LISTAS[nome].niveis(l[nome]);
    console.log(nome + ': ' + R.LISTAS[nome].contar(l[nome]) + ' ' + R.LISTAS[nome].unidade + (niv ? ' · ' + niv : ''));
  }
  return 0;
}

function ver(nome) {
  const L = R.lista(nome);
  ler()[nome].forEach(x => console.log(L.linha(x)));
  return 0;
}

// Pedido: roteiro da ficha + quantidade + o que já existe (para não repetir)
function pedir(nome, args) {
  const L = R.lista(nome), f = ficha()[nome];
  const qtd = +opcao(args, 'qtd') || f.qtd;
  const ja = ler()[nome].map(x => L.linha(x));
  const texto = f.roteiro.join('\n').replace(/\[QTD\]/g, qtd) + '\n\nNão repita nem copie estas, que já existem no app:\n' + ja.join('\n') + '\n';
  fs.mkdirSync(pastaPedidos(), { recursive: true });
  const arq = path.join(pastaPedidos(), 'pedido-' + nome + '.txt');
  fs.writeFileSync(arq, texto);
  console.log('Pedido de ' + nome + ': mais ' + qtd + ' ' + L.unidade + '; já existem ' + L.contar(ler()[nome]) + '.');
  console.log('Texto: ' + path.relative(raiz, arq) + ' · resposta em ' + path.relative(raiz, path.join(pastaPedidos(), nome + '.txt')));
  console.log('Depois: node build/listas.js gravar ' + nome + ' ' + path.relative(raiz, path.join(pastaPedidos(), nome + '.txt')) + ' --gravar');
  return 0;
}

// Confere a resposta: cada linha vira item (ou problema); tira as repetidas; --gravar acrescenta
function gravar(nome, arq, args) {
  const L = R.lista(nome), listas = ler();
  if (!arq || !fs.existsSync(arq)) { console.log('Arquivo não encontrado: ' + arq); return 1; }
  const linhas = fs.readFileSync(arq, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
  const novos = [], problemas = [];
  linhas.forEach((s, i) => {
    try { novos.push(L.ler(s)); } catch (e) { problemas.push('linha ' + (i + 1) + ': ' + e.message + ' → ' + s.slice(0, 70)); }
  });
  const { lista, somados, repetidos } = L.juntar(listas[nome], novos);
  console.log(nome + ': ' + linhas.length + ' linha(s) · ' + somados + ' novo(s) · ' + repetidos + ' repetido(s) tirado(s) · ' + problemas.length + ' problema(s)');
  problemas.slice(0, 15).forEach(p => console.log('  ' + p));
  if (!args.includes('--gravar')) { console.log('Prévia. Para gravar: o mesmo comando com --gravar'); return problemas.length ? 1 : 0; }
  if (!somados) { console.log('Nada novo para gravar.'); return 1; }
  listas[nome] = lista;
  escrever(listas);
  console.log('Gravado em conteudo/listas.js · ' + L.contar(lista) + ' ' + L.unidade + ' · VERSAO ' + subirVersao());
  return 0;
}

function principal(argv) {
  const [cmd, nome, arq] = argv.filter(a => !a.startsWith('--') && !/^\d+$/.test(a));
  try {
    if (!cmd) return painel();
    if (cmd === 'ver') return ver(nome);
    if (cmd === 'pedir') return pedir(nome, argv);
    if (cmd === 'gravar') return gravar(nome, arq, argv);
  } catch (e) { console.log('ERRO: ' + e.message); return 1; }
  console.log('Comandos: (nada) | ver <lista> | pedir <lista> [--qtd N] | gravar <lista> <arquivo> [--gravar]');
  return 1;
}

module.exports = { ler, escrever, principal, caminhos: () => ({ listas: arqListas(), sw: arqSw(), pedidos: pastaPedidos() }) };
if (require.main === module) process.exit(principal(process.argv.slice(2)));
