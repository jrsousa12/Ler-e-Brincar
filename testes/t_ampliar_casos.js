// Teste guardado: casos raros do motor de ampliação (build/ampliar.js) que o t_ampliar não passa:
// erros de uso, painel sem nada a pedir, onda por soma, pedidos sem teto por pedido, respostas recusadas e sw.js sem VERSAO.
// Uso: node testes/t_ampliar_casos.js. Tudo numa cópia (conteúdo, pedidos, registro e sw.js); nada real é gravado.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const copia = require('./_gerador');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

const c = copia('build/ampliar.js');
const pedidos = path.join(c.pasta, 'pedidos'), sw = path.join(c.pasta, 'sw.js');
fs.writeFileSync(sw, '// sw.js de mentira, sem a linha da VERSAO\n');
const env = { ...process.env, CONTEUDO_RAIZ: c.pasta, PEDIDOS_RAIZ: pedidos, AMPLIAR_REGISTRO: path.join(c.pasta, 'ampliar.json'), SW_ARQ: sw, CATALOGO_SAIDA: path.join(c.pasta, 'CATALOGO.md') };
const rodar = args => {
  try { return { cod: 0, saida: execFileSync('node', [path.join(raiz, 'build/ampliar.js'), ...args], { env }).toString() }; }
  catch (e) { return { cod: e.status, saida: e.stdout.toString() }; }
};
const lerReg = () => JSON.parse(fs.readFileSync(env.AMPLIAR_REGISTRO, 'utf8'));
const mexer = f => { const g = lerReg(); f(g); fs.writeFileSync(env.AMPLIAR_REGISTRO, JSON.stringify(g)); };
const fechar = g => g.rodadas.forEach(x => x.temas.forEach(b => { if (x.gravados[b] == null) x.gravados[b] = 0; }));
const linhaDo = (r, b) => r.saida.split('\n').find(l => l.startsWith(b + ':')) || '';
const pastaDa = n => path.join(pedidos, 'ampliar-' + n);
const textoDo = (n, b) => fs.readFileSync(path.join(pastaDa(n), fs.readdirSync(pastaDa(n)).find(f => f.startsWith('pedido-') && f.includes(b))), 'utf8');

// Erros de uso e de ordem
let r = rodar(['qualquer']);
ok(r.cod === 1 && r.saida.startsWith('Uso:'), 'comando desconhecido mostra o uso');
ok(rodar(['gravar']).saida.includes('Nenhuma rodada aberta'), 'gravar sem rodada aberta avisa');
r = rodar(['onda']);
ok(r.cod === 1 && r.saida.includes('--alvo 100 | --soma 50'), 'onda sem --alvo nem --soma mostra o uso');
r = rodar(['pedir', '--temas', 'EF99XX99']);
ok(r.cod === 1 && r.saida.includes('Erro: tema EF99XX99 não está na ampliação'), 'tema desconhecido, sem rodada aberta: erro explicado');

// Resposta salva mas ainda não gravada aparece no painel
r = rodar(['pedir', '--temas', 'EF02MA06']);
ok(r.cod === 0, 'rodada 1 aberta');
fs.writeFileSync(path.join(pastaDa(1), 'EF02MA06.json'), JSON.stringify([
  { id: 1, conta: '13 - 5', resposta: 9, emoji: '🪁', enunciado: 'Rafa tinha 13 pipas no varal. O vento levou 5. Quantas pipas ficaram no varal?', fraseFinal: 'Ficaram 9 pipas.' }
]));
ok(rodar([]).saida.includes('EF02MA06: resposta salva, falta gravar'), 'painel: resposta salva, falta gravar');

// Resposta fora do roteiro (conta errada), sem --aceitar: o importar recusa e nada é gravado
r = rodar(['gravar']);
ok(r.cod === 1 && /EF02MA06: não gravado · /.test(linhaDo(r, 'EF02MA06')), 'importar recusa: não gravado · ' + linhaDo(r, 'EF02MA06'));
ok(!r.saida.includes('Versão do app'), 'nada gravado: a versão não muda');

// Resposta só com repetidas: tira todas e não grava
const pipas = { id: 1, conta: '17 - 9', resposta: 8, emoji: '🪁', enunciado: 'Bia tinha 17 pipas na loja. Vendeu 9. Quantas pipas sobraram na loja?', fraseFinal: 'Sobraram 8 pipas.' };
fs.writeFileSync(path.join(pastaDa(1), 'EF02MA06.json'), JSON.stringify([pipas]));
r = rodar(['gravar']);
ok(/EF02MA06: 1 gravadas/.test(linhaDo(r, 'EF02MA06')), 'conta certa grava · ' + linhaDo(r, 'EF02MA06'));
ok(r.saida.includes('Versão do app: lb-v?'), 'sw.js sem VERSAO: avisa com ? e não quebra');
mexer(g => { g.rodadas[0].gravados = {}; });   // reabre a rodada na cópia
fs.writeFileSync(path.join(pastaDa(1), 'EF02MA06.json'), JSON.stringify([pipas]));
r = rodar(['gravar']);
ok(/EF02MA06: não gravado · todas repetidas · 1 repetida/.test(linhaDo(r, 'EF02MA06')), 'só repetidas: não gravado · ' + linhaDo(r, 'EF02MA06'));

// Conta de vezes pedida num tema de mais e menos: a regra da BNCC põe noutro tema e o resumo avisa
mexer(g => { g.rodadas[0].gravados = {}; });
fs.writeFileSync(path.join(pastaDa(1), 'EF02MA06.json'), JSON.stringify([
  { id: 1, conta: '3 x 4', resposta: 12, emoji: '🍎', enunciado: 'Lia pôs 4 maçãs em cada um dos 3 pratos. Quantas maçãs ela pôs nos pratos?', fraseFinal: 'Ela pôs 12 maçãs.' }
]));
r = rodar(['gravar', '--aceitar']);
ok(/a regra da BNCC pôs 1 em EF\w+/.test(linhaDo(r, 'EF02MA06')), 'questão que caiu noutro tema é avisada · ' + linhaDo(r, 'EF02MA06'));

// Onda por soma (sem alvo), difícil e sem --por-rodada/--max: usa os padrões
mexer(fechar);
r = rodar(['onda', '--soma', '5', '--dificil']);
ok(r.cod === 0 && r.saida.includes('cada tema ganha 5') && r.saida.includes('só níveis 2 e 3'), 'onda por soma e difícil: ' + r.saida.split('\n')[0]);
const g1 = lerReg();
ok(g1.meta === 5 && g1.alvo === 0 && g1.maxPedido === 75 && g1.porRodada === 6, 'onda por soma: meta 5 e padrões (75 por pedido, 6 por rodada)');
ok(/Ampliação: \d+ temas, \+5 em cada/.test(rodar([]).saida), 'painel da onda por soma (sem alvo)');

// Onda difícil num tema de Matemática: o texto da dificuldade vai no fim do pedido
r = rodar(['pedir', '--temas', 'EF02MA06']);
ok(r.cod === 0 && /nível 3/.test(textoDo(2, 'EF02MA06')) && /"nivel"/.test(textoDo(2, 'EF02MA06')), 'Matemática difícil: o pedido traz a dificuldade e o campo nivel');

// Tema já completo pedido de propósito: sem alvo, pede a meta da onda
mexer(g => { fechar(g); g.inicio.EF35LP04 = -10; });
r = rodar(['pedir', '--temas', 'EF35LP04']);
ok(/EF35LP04 \(lp, 5 questões\)/.test(r.saida), 'tema completo pedido à mão: pede a meta · ' + r.saida.split('\n')[0]);

// Registro antigo com alvo e sem maxPedido: o teto por pedido é a meta
mexer(g => { fechar(g); g.alvo = 400; delete g.maxPedido; g.meta = 20; g.dificil = false; });
ok(/faltam \d+ questões em \d+ pedido\(s\)/.test(rodar([]).saida), 'painel com alvo e sem maxPedido');
r = rodar(['pedir', '--temas', 'EF02MA06']);
ok(/EF02MA06 \(mat, 20 questões\)/.test(r.saida), 'pedido com alvo e sem maxPedido usa a meta · ' + r.saida.split('\n')[0]);

// Todos os temas completos: o painel diz e não sugere rodada
mexer(g => { fechar(g); g.alvo = 1; });
ok(rodar([]).saida.includes('Todos os temas completos.'), 'painel: todos os temas completos');

// Dados da ampliação no mesmo processo: conteúdo vazio, rodadas e registro antigos (sem "onda"), pastas padrão
const D = require(path.join(raiz, 'build/ampliar-dados'));
const vazio = path.join(c.pasta, 'vazio');
fs.mkdirSync(vazio);
for (const f of ['historias', 'lp', 'mat', 'colorir', 'silabas']) fs.writeFileSync(path.join(vazio, f + '.js'), 'LB.' + f + ' = [];');
const antesRaiz = process.env.CONTEUDO_RAIZ;
process.env.CONTEUDO_RAIZ = vazio;
const regV = { meta: 25, porRodada: 6, inicio: { EF02MA06: 3 }, rodadas: [{ temas: ['EF02MA06'], gravados: { EF02MA06: 0 } }] };
ok(D.temas(regV)[0].agora === 0, 'tema sem nenhuma questão no conteúdo: agora 0');
ok(D.rodadasDaOnda(regV).length === 1, 'registro antigo sem "onda": a rodada é da onda 1');
D.novaOnda(regV, 100, 7, 75);
ok(regV.onda === 2 && regV.ondas[0].rodadas === 1 && regV.inicio.EF02MA06 === 0, 'nova onda a partir de registro antigo, com tema sem questões');
if (antesRaiz === undefined) delete process.env.CONTEUDO_RAIZ; else process.env.CONTEUDO_RAIZ = antesRaiz;
const antesP = process.env.PEDIDOS_RAIZ, antesR = process.env.AMPLIAR_REGISTRO;
delete process.env.PEDIDOS_RAIZ; delete process.env.AMPLIAR_REGISTRO;
ok(D.pastaRodada(1) === path.join(raiz, 'build/pedidos/ampliar-1') && Array.isArray(D.registro().rodadas), 'sem pastas de teste: pedidos e registro do projeto (só leitura)');
if (antesP !== undefined) process.env.PEDIDOS_RAIZ = antesP;
if (antesR !== undefined) process.env.AMPLIAR_REGISTRO = antesR;

// Gravar um tema com motores de mentira (AMPLIAR_MOTORES): o gerador falha depois do importador aceitar,
// ou responde sem número e sem contagem por tema; item sem nível conta como nível 1; sw.js padrão
{
  const A = require(path.join(raiz, 'build/ampliar'));
  const mot = path.join(c.pasta, 'motores');
  fs.mkdirSync(mot);
  fs.writeFileSync(path.join(mot, 'importar-lp.js'), "console.log('importado');");
  const guarda = { CONTEUDO_RAIZ: process.env.CONTEUDO_RAIZ, AMPLIAR_MOTORES: process.env.AMPLIAR_MOTORES, SW_ARQ: process.env.SW_ARQ };
  Object.assign(process.env, { CONTEUDO_RAIZ: c.pasta, AMPLIAR_MOTORES: mot });
  const json = path.join(c.pasta, 'tema.json');
  fs.writeFileSync(json, '[]');
  const tema = { tipo: 'lp', bncc: 'EF99LP99', nivel: 2, nome: 'Tema de mentira' };
  fs.writeFileSync(path.join(mot, 'gerar-lp.js'), "console.log('linha 1: erro de teste'); console.log('linha 2: outro'); process.exit(1);");
  const r1 = A.gravarTema(tema, json, false, { gravados: {} });
  ok(r1 === 'não gravado · 2 problema(s): linha 1: erro de teste', 'gerador falha depois do importador: não grava · ' + r1);
  fs.writeFileSync(path.join(mot, 'gerar-lp.js'), 'process.exit(1);');
  ok(A.gravarTema(tema, json, false, { gravados: {} }) === 'não gravado · 0 problema(s): ', 'gerador falha sem dizer nada: não grava');
  fs.writeFileSync(path.join(mot, 'gerar-lp.js'), "console.log('muitas atividade(s): a · sem contagem');");
  const reg = { gravados: {} };
  const r2 = A.gravarTema(tema, json, false, reg);
  ok(r2.startsWith('0 gravadas · a') && reg.gravados.EF99LP99 === 0, 'resposta sem número nem contagem por tema · ' + r2);
  require('child_process').execFileSync('node', [path.join(raiz, 'build/item.js'), 'lp-001', '-x', 'nivel'], { env: { ...process.env, CONTEUDO_RAIZ: c.pasta } });
  const lp1 = require(path.join(raiz, 'build/carregar'))().lp.find(q => q.id === 'lp-001');
  ok(A.niveisDe({ tipo: 'lp', bncc: lp1.habilidadeBNCC })[1] >= 1, 'item sem nível conta como nível 1');
  delete process.env.SW_ARQ;
  ok(A.arqSw() === path.join(raiz, 'sw.js'), 'sem SW_ARQ: o sw.js do projeto');
  const AP = require(path.join(raiz, 'build/ampliar-pedido'));
  ok(AP.soEscolha('Pedido sem a linha da conta.', { bncc: 'EF02MA99' }).startsWith('Pedido sem a linha da conta.\n- Neste lote use SOMENTE'), 'pedido sem a linha da conta: o aviso vai no fim');
  for (const [k, v] of Object.entries(guarda)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
}
c.apagar();
console.log(falhas ? falhas + ' falha(s) em t_ampliar_casos' : 'OK t_ampliar_casos: uso, painel, onda por soma, respostas recusadas e sw.js sem VERSAO');
process.exit(falhas ? 1 : 0);
