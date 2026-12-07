// Motor "ampliar os temas": soma 25 questões a cada tema (habilidade da BNCC), em rodadas de 6 temas, pedindo à outra IA.
// Uso:
//   node build/ampliar.js                    painel: cada tema com início, agora, quanto falta; rodada aberta; próximos 4
//   node build/ampliar.js pedir [--temas A,B] abre a rodada: 4 textos em build/pedidos/ampliar-N/pedido-*.txt
//                                            (um por tema; colar na outra IA e salvar a resposta em <código>.json na mesma pasta)
//   node build/ampliar.js gravar [--aceitar] confere e grava as respostas salvas (importar → gerar --gravar), sobe a VERSAO
//                                            do sw.js, roda validador e catálogo; uma linha por tema
// Registro: build/fichas/ampliar.json. Dados e escolha: build/ampliar-dados.js. Teste: testes/t_ampliar.js.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const D = require('./ampliar-dados');
const P = require('./pedir');
const { opcao } = require('./importar-comum.js');
const rel = f => path.relative(D.raiz, f);
const MISTURA = 'Misture: umas 10 questões fáceis (texto de 2 ou 3 frases curtas, resposta escrita no texto), ' +
  'umas 10 médias (3 ou 4 frases) e umas 5 um pouco mais difíceis (4 ou 5 frases, juntando duas informações).';
const arqSw = () => process.env.SW_ARQ || path.join(D.raiz, 'sw.js');

// Roda um motor de build/ e devolve o código e as linhas da saída
function motor(arq, args) {
  const r = spawnSync(process.execPath, [path.join(__dirname, arq), ...args], { env: process.env, encoding: 'utf8' });
  return { cod: r.status, linhas: (r.stdout + r.stderr).trim().split('\n').filter(Boolean) };
}

function painel(reg) {
  const lista = D.temas(reg);
  const feitos = lista.filter(t => t.falta === 0).length;
  console.log('Ampliação: ' + lista.length + ' temas, +' + reg.meta + ' em cada · ' + feitos + ' completos · ' +
    reg.rodadas.length + ' rodada(s) até hoje');
  for (const t of lista) console.log((t.falta ? '  ' : '✔ ') + t.bncc + ' (' + t.tipo + ') ' + t.inicio + ' → ' + t.agora +
    (t.falta ? ' · faltam ' + t.falta : '') + ' · ' + t.tema);
  const r = D.aberta(reg);
  if (r) return situacao(r);
  const prox = D.proximos(reg, lista, reg.porRodada);
  console.log(prox.length ? 'Próxima rodada: ' + prox.map(t => t.bncc).join(', ') + ' → node build/ampliar.js pedir' : 'Todos os temas completos.');
}

// Quais respostas da rodada aberta já foram salvas ou gravadas
function situacao(r) {
  console.log('Rodada ' + r.n + ' aberta (pasta ' + rel(D.pastaRodada(r.n)) + '):');
  for (const b of r.temas) {
    const salvo = fs.existsSync(path.join(D.pastaRodada(r.n), b + '.json'));
    console.log('  ' + b + ': ' + (r.gravados[b] != null ? r.gravados[b] + ' gravadas' : salvo ? 'resposta salva, falta gravar' : 'falta salvar a resposta em ' + b + '.json'));
  }
  console.log('Depois de salvar as respostas: node build/ampliar.js gravar');
}

// Lista do que já existe no tema, para a outra IA não repetir
function existentes(t) {
  const LB = require('./carregar')();
  const curto = s => String(s).replace(/\s+/g, ' ').slice(0, 90);
  const certa = q => Array.isArray(q.opcoes) && q.opcoes[q.correta] != null ? ' → ' + curto(q.opcoes[q.correta]).slice(0, 40) : '';
  const lista = LB[t.tipo].filter(q => q.habilidadeBNCC === t.bncc).map(q => '- ' + curto(q.enunciado) + certa(q));
  return lista.slice(-40);
}

// Tema sem regra para contas (a BNCC põe a conta noutro tema): pede só questões de escolha (tipo 2)
const LINHA_CONTA = '- Use problemas com conta (tipo 1) sempre que der; o tipo 2 só para o que não é uma conta só.';
function soEscolha(texto, t) {
  const aviso = '- Neste lote use SOMENTE questões de escolha (tipo 2), nenhuma do tipo 1 (conta): ' +
    'uma conta seria posta pelo programa em outro tema. Em toda questão: "bncc": "' + t.bncc + '", 3 opções e "tiposErradas".\n' +
    '- Não escreva os sinais ÷ e ×, nem as palavras reais, moeda, dinheiro, troco, dividir e repartir, nem "cada ... tem" ' +
    '(o programa leria como outro tema). Use "grupos de", "vezes", "fileiras", "pacotes".';
  return texto.includes(LINHA_CONTA) ? texto.replace(LINHA_CONTA, aviso) : texto + '\n' + aviso;
}

function pedir(reg, args) {
  const r = D.aberta(reg);
  if (r) { console.log('Já há uma rodada aberta; termine-a antes de abrir outra.'); return situacao(r), 1; }
  const lista = D.temas(reg);
  const dados = opcao(args, 'temas');
  const escolha = dados ? dados.split(',').map(b => lista.find(t => t.bncc === b.trim()) || (() => { throw new Error('tema ' + b + ' não está na ampliação'); })())
    : D.proximos(reg, lista, reg.porRodada);
  if (!escolha.length) { console.log('Todos os temas já estão completos.'); return 0; }
  const n = reg.rodadas.length + 1, pasta = D.pastaRodada(n);
  fs.mkdirSync(pasta, { recursive: true });
  escolha.forEach((t, i) => {
    const qtd = t.falta || reg.meta;
    const { v } = P.preencher(t.roteiro, { qtd, bncc: t.bncc, serie: t.serie, nivel: t.roteiro === 'lp' ? t.nivel : 0 });
    if (t.roteiro === 'lp' && t.bncc !== 'EF35LP03') v.DIFICULDADE = MISTURA;   // os níveis da ficha são de ideia principal
    const extra = ['', 'Atenção: todas as ' + qtd + ' questões são deste tema (BNCC ' + t.bncc + ').' +
      (t.tipo === 'mat' ? ' Nas questões de escolha, use "bncc": "' + t.bncc + '".' : ''),
      'Não repita nem copie estas, que já existem no app:', ...existentes(t)];
    let corpo = P.trocar(P.trecho(t.roteiro), v);
    if (t.soEscolha) corpo = soEscolha(corpo, t);
    fs.writeFileSync(path.join(pasta, 'pedido-' + (i + 1) + '-' + t.bncc + '.txt'), corpo + '\n' + extra.join('\n') + '\n');
    console.log('Pedido ' + (i + 1) + ': ' + t.bncc + ' (' + t.tipo + ', ' + qtd + ' questões) · ' + t.tema);
  });
  reg.rodadas.push({ n, data: new Date().toISOString().slice(0, 10), temas: escolha.map(t => t.bncc), gravados: {} });
  D.salvar(reg);
  console.log('Cole cada ' + rel(pasta) + '/pedido-*.txt na outra IA e salve a resposta (só o JSON) como ' + rel(pasta) + '/<código>.json.');
  console.log('Depois: node build/ampliar.js gravar');
  return 0;
}

// Importa e grava um tema; devolve a linha do resumo
function gravarTema(t, json, aceitar, r) {
  const args = t.tipo === 'lp' ? [json, '--nivel', String(t.nivel), '--bncc', t.bncc, '--titulo', t.nome, ...(t.roteiro === 'lingua' ? ['--lingua'] : [])]
    : [json, '--serie', String(t.serie)];
  const imp = motor('importar-' + t.tipo + '.js', aceitar ? [...args, '--aceitar'] : args);
  if (imp.cod) return 'não gravado · ' + imp.linhas[imp.linhas.length - 1];
  const ger = motor('gerar-' + t.tipo + '.js', [json.replace(/\.json$/, '.txt'), '--gravar']);
  const linha = ger.linhas.find(l => / atividade\(s\): /.test(l)) || '';
  if (ger.cod) return 'não gravado · ' + ger.linhas.filter(l => /^linha \d+:/.test(l)).length + ' problema(s): ' + (ger.linhas[0] || '');
  const qtd = +linha.split(' ')[0] || 0;
  r.gravados[t.bncc] = qtd;
  let conta = {};
  try { conta = JSON.parse(linha.slice(linha.indexOf('{'))); } catch (e) { /* sem contagem por tema */ }
  const fora = Object.entries(conta).filter(([b]) => b !== t.bncc).map(([b, n]) => n + ' em ' + b);
  return qtd + ' gravadas · ' + linha.split(': ')[1].split(' · ')[0] +
    (fora.length ? ' · atenção: a regra da BNCC pôs ' + fora.join(', ') + ' (o tema volta numa próxima rodada)' : '');
}

function gravar(reg, args) {
  const r = D.aberta(reg);
  if (!r) { console.log('Nenhuma rodada aberta. Para abrir: node build/ampliar.js pedir'); return 1; }
  const lista = D.temas(reg);
  let gravou = 0, falha = 0;
  for (const b of r.temas.filter(x => r.gravados[x] == null)) {
    const json = path.join(D.pastaRodada(r.n), b + '.json');
    if (!fs.existsSync(json)) { console.log(b + ': falta salvar a resposta em ' + rel(json)); falha++; continue; }
    const res = gravarTema(lista.find(t => t.bncc === b), json, args.includes('--aceitar'), r);
    if (r.gravados[b] != null) gravou++; else falha++;
    console.log(b + ': ' + res);
  }
  D.salvar(reg);
  if (gravou) {
    const sw = fs.readFileSync(arqSw(), 'utf8'), m = sw.match(/const VERSAO = 'lb-v(\d+)';/);
    if (m) fs.writeFileSync(arqSw(), sw.replace(m[0], "const VERSAO = 'lb-v" + (+m[1] + 1) + "';"));
    console.log('Versão do app: lb-v' + (m ? +m[1] + 1 : '?'));
    for (const [arq, a] of [['validar.js', []], ['catalogo.js', []]]) { const s = motor(arq, a); console.log(arq + ': ' + s.linhas[s.linhas.length - 1]); }
  }
  const novos = D.temas(reg).filter(t => r.temas.includes(t.bncc));
  console.log('Rodada ' + r.n + ': ' + novos.map(t => t.bncc + ' ' + t.inicio + '→' + t.agora).join(' · ') +
    (falha ? ' · ' + falha + ' tema(s) pendente(s): corrija e rode gravar de novo (folha <código>-conferencia.txt na pasta)' : ' · rodada fechada'));
  return falha ? 1 : 0;
}

function principal(argv) {
  const reg = D.registro();
  try {
    if (argv[0] === 'pedir') return pedir(reg, [...argv]);
    if (argv[0] === 'gravar') return gravar(reg, argv);
    if (argv[0]) { console.log('Uso: node build/ampliar.js [pedir [--temas A,B] | gravar [--aceitar]]'); return 1; }
    D.salvar(reg);   // na primeira vez, fixa o ponto de partida de cada tema
    painel(reg);
    return 0;
  } catch (e) { console.log('Erro: ' + e.message); return 1; }
}

if (require.main === module) process.exitCode = principal(process.argv.slice(2));
module.exports = { principal };
