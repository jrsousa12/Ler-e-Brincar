// Motor "ampliar os temas": 1ª onda somou 25 questões a cada tema (habilidade da BNCC); as ondas seguintes levam cada tema
// até um alvo (ex.: 100), um pedido por tema com até maxPedido questões, pedindo à outra IA.
// Uso:
//   node build/ampliar.js                    painel: cada tema com início, agora, quanto falta; rodada aberta; próxima rodada
//   node build/ampliar.js onda --alvo 100 [--por-rodada 7] [--max 75]   fecha a onda atual e abre outra
//   node build/ampliar.js pedir [--temas A,B] abre a rodada: um texto por tema em build/pedidos/ampliar-N/pedido-*.txt
//                                            (colar na outra IA e salvar a resposta em <código>.json ou <código>.zip na mesma pasta)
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
const R = require('./ampliar-repetidas');
const { soEscolha, dificuldade } = require('./ampliar-pedido');
// Mistura de dificuldade da leitura: 40% fáceis, 40% médias, 20% um pouco mais difíceis (25 → 10, 10, 5)
function mistura(qtd) {
  const f = Math.round(qtd * 0.4), d = Math.max(1, qtd - 2 * f);
  return 'Misture: umas ' + f + ' questões fáceis (texto de 2 ou 3 frases curtas, resposta escrita no texto), ' +
    'umas ' + f + ' médias (3 ou 4 frases) e umas ' + d + ' um pouco mais difíceis (4 ou 5 frases, juntando duas informações).';
}
const arqSw = () => process.env.SW_ARQ || path.join(D.raiz, 'sw.js');

// Roda um motor de build/ e devolve o código e as linhas da saída
function motor(arq, args) {
  const r = spawnSync(process.execPath, [path.join(process.env.AMPLIAR_MOTORES || __dirname, arq), ...args], { env: process.env, encoding: 'utf8' });   // AMPLIAR_MOTORES: motores de mentira (teste)
  return { cod: r.status, linhas: (r.stdout + r.stderr).trim().split('\n').filter(Boolean) };
}

// Quantas rodadas ainda faltam: cada tema entra uma vez por rodada, com até maxPedido questões
function previsao(reg, lista) {
  const max = reg.maxPedido || reg.meta, ped = lista.map(t => Math.ceil(t.falta / max));
  const total = ped.reduce((a, b) => a + b, 0);
  return { questoes: lista.reduce((a, t) => a + t.falta, 0), pedidos: total, rodadas: Math.max(0, ...ped, Math.ceil(total / reg.porRodada)) };
}

function painel(reg) {
  const lista = D.temas(reg);
  const feitos = lista.filter(t => t.falta === 0).length;
  if (reg.alvo) {
    const p = previsao(reg, lista);
    console.log('Ampliação, onda ' + reg.onda + ': levar cada um dos ' + lista.length + ' temas até ' + reg.alvo + ' · ' + feitos +
      ' completos · faltam ' + p.questoes + ' questões em ' + p.pedidos + ' pedido(s), umas ' + p.rodadas + ' rodada(s) de ' +
      reg.porRodada + ' · ' + D.rodadasDaOnda(reg).length + ' rodada(s) nesta onda');
  } else console.log('Ampliação: ' + lista.length + ' temas, +' + reg.meta + ' em cada · ' + feitos + ' completos · ' +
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

// Quantas questões o tema já tem em cada nível ({ 1: n, 2: n, 3: n })
function niveisDe(t) {
  const c = {};
  for (const q of require('./carregar')()[t.tipo]) if (q.habilidadeBNCC === t.bncc) c[q.nivel || 1] = (c[q.nivel || 1] || 0) + 1;
  return c;
}

// Lista do que já existe no tema, para a outra IA não repetir
function existentes(t) {
  const LB = require('./carregar')();
  const curto = s => String(s).replace(/\s+/g, ' ').slice(0, 90);
  const certa = q => Array.isArray(q.opcoes) && q.opcoes[q.correta] != null ? ' → ' + curto(q.opcoes[q.correta]).slice(0, 40) : '';
  const lista = LB[t.tipo].filter(q => q.habilidadeBNCC === t.bncc).map(q => '- ' + curto(q.enunciado) + certa(q));
  return lista.slice(-120);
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
    const qtd = reg.alvo ? Math.min(t.falta, reg.maxPedido || reg.meta) : t.falta || reg.meta;
    const { v } = P.preencher(t.roteiro, { qtd, bncc: t.bncc, serie: t.serie, nivel: t.roteiro === 'lp' ? t.nivel : 0 });
    if (t.roteiro === 'lp' && t.bncc !== 'EF35LP03') v.DIFICULDADE = mistura(qtd);   // os níveis da ficha são de ideia principal
    const dif = reg.dificil ? dificuldade(t, qtd, niveisDe(t)) : null;
    if (dif && v.DIFICULDADE != null) v.DIFICULDADE = dif.texto;
    let corpo = P.trocar(P.trecho(t.roteiro), v);
    if (t.soEscolha) corpo = soEscolha(corpo, t);
    // Roteiro sem lugar para a dificuldade (língua, matemática): o texto dela vai no fim, junto com o campo "nivel"
    const extra = ['', ...(dif ? [...(corpo.includes(dif.texto) ? [] : [dif.texto]), dif.campo] : []),
      'Atenção: todas as ' + qtd + ' questões são deste tema (BNCC ' + t.bncc + ').' +
      (t.tipo === 'mat' ? ' Nas questões de escolha, use "bncc": "' + t.bncc + '".' : ''),
      ...(reg.alvo || (reg.onda || 1) > 1 ? ['A lista é longa: entregue o JSON num arquivo ' + t.bncc + '.zip, com ' + t.bncc + '.json dentro ' +
        '(se não puder mandar arquivo, responda só com o JSON).'] : []),
      'Não repita nem copie estas, que já existem no app (nem com outras palavras):', ...existentes(t)];
    fs.writeFileSync(path.join(pasta, 'pedido-' + (i + 1) + '-' + t.bncc + '.txt'), corpo + '\n' + extra.join('\n') + '\n');
    console.log('Pedido ' + (i + 1) + ': ' + t.bncc + ' (' + t.tipo + ', ' + qtd + ' questões) · ' + t.tema);
  });
  reg.rodadas.push({ n, onda: reg.onda || 1, data: new Date().toISOString().slice(0, 10), temas: escolha.map(t => t.bncc), gravados: {} });
  D.salvar(reg);
  console.log('Cole cada ' + rel(pasta) + '/pedido-*.txt na outra IA e salve a resposta como ' + rel(pasta) + '/<código>.zip (ou só o JSON em <código>.json).');
  console.log('Depois: node build/ampliar.js gravar');
  return 0;
}

// Importa e grava um tema; devolve a linha do resumo
function gravarTema(t, json, aceitar, r) {
  const LB = require('./carregar')();
  const tiradas = R.filtrar(json, LB[t.tipo].filter(q => q.habilidadeBNCC === t.bncc));
  const aviso = tiradas ? ' · ' + tiradas + ' repetida(s) tirada(s) (lista em ' + t.bncc + '-repetidas.txt)' : '';
  if (tiradas && !JSON.parse(fs.readFileSync(json, 'utf8')).length) return 'não gravado · todas repetidas' + aviso;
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
  return qtd + ' gravadas · ' + linha.split(': ')[1].split(' · ')[0] + aviso +
    (fora.length ? ' · atenção: a regra da BNCC pôs ' + fora.join(', ') + ' (o tema volta numa próxima rodada)' : '');
}

function gravar(reg, args) {
  const r = D.aberta(reg);
  if (!r) { console.log('Nenhuma rodada aberta. Para abrir: node build/ampliar.js pedir'); return 1; }
  const lista = D.temas(reg);
  let gravou = 0, falha = 0;
  for (const b of r.temas.filter(x => r.gravados[x] == null)) {
    const json = path.join(D.pastaRodada(r.n), b + '.json'), zip = json.replace(/\.json$/, '.zip');
    // a outra IA manda em .zip: tira o .json de dentro (ou o .txt, se vier assim)
    if (fs.existsSync(zip) && !fs.existsSync(json)) {
      const u = ['*.json', '*.txt'].map(m => spawnSync('unzip', ['-p', zip, m])).find(x => x.status === 0 && x.stdout.length);
      if (u) fs.writeFileSync(json, u.stdout);
    }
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

// Fecha a onda atual e abre outra que leva cada tema até o alvo
function onda(reg, args) {
  const alvo = +opcao(args, 'alvo'), soma = +opcao(args, 'soma');   // --soma 50: cada tema ganha 50, sem teto
  if (!alvo && !soma) { console.log('Uso: node build/ampliar.js onda --alvo 100 | --soma 50 [--por-rodada 7] [--max 75] [--dificil]'); return 1; }
  if (D.aberta(reg)) { console.log('Há uma rodada aberta; termine-a antes de abrir outra onda.'); return 1; }
  D.novaOnda(reg, alvo || 0, +opcao(args, 'por-rodada') || reg.porRodada, +opcao(args, 'max') || 75);
  if (soma) reg.meta = soma;
  reg.dificil = args.includes('--dificil');   // pede nível 2 e 3, cada questão com o próprio "nivel" (build/ampliar-pedido.js)
  D.salvar(reg);
  console.log('Onda ' + reg.onda + ' aberta: cada tema ' + (alvo ? 'até ' + alvo : 'ganha ' + soma) + ', ' + reg.porRodada + ' temas por rodada, até ' + reg.maxPedido + ' por pedido' + (reg.dificil ? ', só níveis 2 e 3' : '') + '.');
  painel(reg);
  return 0;
}

function principal(argv) {
  const reg = D.registro();
  try {
    if (argv[0] === 'pedir') return pedir(reg, [...argv]);
    if (argv[0] === 'gravar') return gravar(reg, argv);
    if (argv[0] === 'onda') return onda(reg, argv);
    if (argv[0]) { console.log('Uso: node build/ampliar.js [onda --alvo N | pedir [--temas A,B] | gravar [--aceitar]]'); return 1; }
    D.salvar(reg);   // na primeira vez, fixa o ponto de partida de cada tema
    painel(reg);
    return 0;
  } catch (e) { console.log('Erro: ' + e.message); return 1; }
}

if (require.main === module) process.exitCode = principal(process.argv.slice(2));
module.exports = { principal, gravarTema, niveisDe, arqSw };
