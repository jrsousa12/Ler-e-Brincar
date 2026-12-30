// Motor 13 (09/12): exporta as questões de Português e Matemática para o formato do app irmão
// "Estude com a Clau" (repositório Projeto-5-ano), preparando a fusão dos dois (mapa em docs/FUSAO.md).
// Uso: node build/exportar-clau.js              → resumo + relatório build/previas/exportar-clau.txt
//      node build/exportar-clau.js --gravar     → também grava build/previas/exportar-clau/<materia>/<id>.json
//      node build/exportar-clau.js --clau <pasta do Projeto-5-ano>  → confere com o validador de lá
// Não muda nada em conteudo/. Um assunto por habilidade BNCC (acima de 60 questões, dividido em partes).
'use strict';
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');

const MATERIA = { 'lingua-portuguesa': 'portugues', matematica: 'matematica' };
const TIPO = { multipla: 'multipla', operacao: 'multipla', completar: 'lacuna' };
const MAX = 60, MIN = 10;   // limites de questões por assunto no app de lá (ferramentas/lib/regras.js)

// Uma questão daqui → uma questão de lá (a certa vai na 1ª posição; o app de lá embaralha).
function converterQuestao(q, idAssunto, n, indiceCorreto) {
  const i = indiceCorreto(q);
  const ops = q.opcoes.map(String);
  const nova = { id: idAssunto + '-q' + String(n).padStart(2, '0'), tipo: TIPO[q.tipo] || q.tipo,
    habilidade: q.habilidadeBNCC, nivel: q.nivel, enunciado: q.enunciado,
    alternativas: [ops[i], ...ops.filter((_, k) => k !== i)], explicacao: q.explicacao, origem: q.id };
  if (q.apoioVisual) nova.apoioVisual = q.apoioVisual;
  return nova;
}

// Regras de formato de lá, menos o "porque" (que aqui não existe; contado à parte).
function conferirQuestao(q) {
  const e = [];
  if (!['multipla', 'lacuna'].includes(q.tipo)) e.push('tipo ' + q.tipo + ' sem par lá');
  if (![1, 2, 3].includes(q.nivel)) e.push('nível fora de 1 a 3');
  if (!q.explicacao || !String(q.explicacao).trim()) e.push('sem explicação');
  const a = (q.alternativas || []).map(x => (x == null ? '' : String(x)));   // certa que não existe vem vazia
  if (a.length < 3 || a.length > 4) e.push('precisa de 3 ou 4 alternativas');
  if (new Set(a.map(x => x.trim().toLowerCase())).size !== a.length) e.push('alternativas repetidas');
  if (a.some(x => x === 'undefined' || !x.trim())) e.push('certa fora das opções');
  if (q.tipo === 'lacuna' && !/_{2,}/.test(q.enunciado)) e.push('lacuna sem ___');
  return e;
}

// Agrupa por habilidade e monta os assuntos (textos de estudo ficam vazios: aqui não existem).
function montarAssuntos(LB) {
  const grupos = {};
  for (const q of [...LB.lp, ...LB.mat]) (grupos[q.habilidadeBNCC] = grupos[q.habilidadeBNCC] || []).push(q);
  const assuntos = [];
  for (const hab of Object.keys(grupos).sort()) {
    const qs = grupos[hab];
    const partes = Math.ceil(qs.length / MAX);
    const tam = Math.ceil(qs.length / partes);
    for (let p = 0; p < partes; p++) {
      const id = 'lb-' + hab.toLowerCase() + (partes > 1 ? '-' + (p + 1) : '');
      const nome = LB.nomeHabilidade ? LB.nomeHabilidade(hab, hab) : hab;
      assuntos.push({ id, materia: MATERIA[qs[0].materia] || qs[0].materia,
        titulo: nome + (partes > 1 ? ' (' + (p + 1) + ')' : ''), habilidades: [hab], revisada: false,
        clau: '', objetivos: [], cartoes: [], fiqueDeOlho: [], palavrasChave: [], resumao: [],
        questoes: qs.slice(p * tam, (p + 1) * tam).map((q, k) => converterQuestao(q, id, k + 1, LB.respostas.indiceCorreto)) });
    }
  }
  return assuntos;
}

// Validador do próprio app de lá (opcional): devolve as mensagens contadas por tipo.
async function conferirNaClau(assuntos, pasta) {
  const { pathToFileURL } = require('url');
  const { validarAssunto } = await import(pathToFileURL(path.join(pasta, 'ferramentas/lib/regras.js')).href);
  const contagem = {};
  for (const a of assuntos) {
    const materias = [{ id: a.materia, assuntos: [{ id: a.id }] }];   // registro de faz de conta
    for (const msg of validarAssunto(a, materias)) {
      const tipo = msg.replace(/^[^:]+:\s*/, '').replace(/^[a-z0-9-]+-q\d+:\s*/, '');
      contagem[tipo] = (contagem[tipo] || 0) + 1;
    }
  }
  return contagem;
}

function relatorio(assuntos) {
  const qs = assuntos.flatMap(a => a.questoes);
  const erros = qs.flatMap(q => conferirQuestao(q).map(m => q.origem + ': ' + m));
  const poucas = assuntos.filter(a => a.questoes.length < MIN).map(a => a.id);
  const linhas = ['# Exportação para o app "Estude com a Clau" (gerado por build/exportar-clau.js; não editar)', '',
    'Assuntos: ' + assuntos.length + ' · questões: ' + qs.length + ' · erros de formato: ' + erros.length, '',
    '## Falta para entrar no app de lá',
    '- "porque" (uma frase para cada errada): falta em ' + qs.length + ' questões',
    '- textos de estudo (clau, objetivos, cartões, fique de olho, palavras-chave, resumão): faltam nos ' + assuntos.length + ' assuntos',
    '- assuntos com menos de ' + MIN + ' questões: ' + (poucas.join(', ') || 'nenhum'), '',
    '## Assuntos', ...assuntos.map(a => '- ' + a.id + ' (' + a.materia + ') ' + a.questoes.length + ' questões · ' + a.titulo)];
  if (erros.length) linhas.push('', '## Erros de formato', ...erros.map(x => '- ' + x));
  return { texto: linhas.join('\n') + '\n', erros, total: qs.length };
}

// Pasta das prévias (PREVIAS_PASTA: pasta de teste)
const pastaPrevias = () => process.env.PREVIAS_PASTA || path.join(raiz, 'build/previas');

async function principal(args) {
  global.LB = require('./carregar')();
  require(path.join(raiz, 'js/nomeshab.js'));
  const assuntos = montarAssuntos(LB);
  const r = relatorio(assuntos);
  const previas = pastaPrevias();
  fs.mkdirSync(previas, { recursive: true });
  fs.writeFileSync(path.join(previas, 'exportar-clau.txt'), r.texto);
  if (args.includes('--gravar')) {
    for (const a of assuntos) {
      const pasta = path.join(previas, 'exportar-clau', a.materia);
      fs.mkdirSync(pasta, { recursive: true });
      fs.writeFileSync(path.join(pasta, a.id + '.json'), JSON.stringify(a, null, 2) + '\n');
    }
    console.log('Gravado em build/previas/exportar-clau/<materia>/');
  }
  const iClau = args.indexOf('--clau');
  if (iClau >= 0) {
    const c = await conferirNaClau(assuntos, path.resolve(args[iClau + 1] || ''));
    console.log('Validador de lá:', Object.entries(c).sort((a, b) => b[1] - a[1]).map(([m, n]) => n + '× ' + m).join(' | ') || 'sem erros');
  }
  console.log((r.erros.length ? 'FALHOU' : 'OK') + ': ' + assuntos.length + ' assuntos, ' + r.total + ' questões, ' +
    r.erros.length + ' erro(s) de formato; falta "porque" e textos de estudo (build/previas/exportar-clau.txt)');
  if (r.erros.length) process.exitCode = 1;
}

if (require.main === module) principal(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
module.exports = { converterQuestao, conferirQuestao, montarAssuntos, relatorio, pastaPrevias };
