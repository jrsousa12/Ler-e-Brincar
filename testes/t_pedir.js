// Teste guardado: motor de pedidos para outra IA (build/pedir.js + build/pedir-dados.js). Uso: node testes/t_pedir.js
// Confere: cada tipo monta o texto sem colchete sobrando, escolhe tema/níveis, avisa erros, e os EXEMPLOS
// dos roteiros passam nos geradores (se a outra IA copiar o molde, o motor aceita). Nada real é gravado.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const copia = require('./_gerador');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lb-pedir-'));
const pedidos = path.join(tmp, 'pedidos');
fs.mkdirSync(pedidos);
fs.writeFileSync(path.join(pedidos, 'silabas-lote1.txt'), '');
const env = { ...process.env, PREVIAS_RAIZ: tmp, PEDIDOS_RAIZ: pedidos };
const rodar = args => {
  try { return { cod: 0, saida: execFileSync('node', [path.join(raiz, 'build/pedir.js'), ...args], { env }).toString() }; }
  catch (e) { return { cod: e.status, saida: e.stdout.toString() }; }
};
const texto = tipo => fs.readFileSync(path.join(tmp, 'pedido-' + tipo + '.txt'), 'utf8');

// Cada tipo monta o texto, sem colchete sobrando e com a quantidade
for (const tipo of ['lp', 'mat', 'silabas', 'ordem', 'historia', 'ideia', 'desenho']) {
  const r = rodar([tipo, '--qtd', '7']);
  ok(r.cod === 0, tipo + ' roda: ' + r.saida.trim().split('\n')[0]);
  if (r.cod !== 0) continue;
  const t = texto(tipo);
  ok(!/\[[A-ZÀ-Ú][^\]\n]*\]/.test(t), tipo + ': sem colchete sobrando');
  ok(t.includes(' 7 '), tipo + ': pede 7 itens');
  ok(!t.includes('INÍCIO') && !t.includes('Como usar'), tipo + ': só o trecho para colar');
  ok(r.saida.includes('salvar em ') && r.saida.includes('Depois 1:'), tipo + ': diz onde salvar a resposta');
}
ok(texto('silabas').includes('BOLA,'), 'silabas: manda as palavras que já existem');
ok(rodar(['silabas']).saida.includes('silabas-lote2.txt'), 'silabas: próximo lote livre (já existe lote1)');
ok(texto('ordem').includes('- Preparando o café da manhã'), 'ordem: manda os títulos que já existem');
ok(texto('ideia').includes('Mercadinho') && texto('ideia').includes('Monte a Palavra'), 'ideia: lista as brincadeiras do app');
ok(rodar(['ideia', '--materia', 'lp']).cod === 0 && texto('ideia').includes('de Língua Portuguesa'), 'ideia: --materia lp');

// desenho: lista só o que ainda não tem imagem em pedidos/imagens (número do arquivo = número do desenho)
rodar(['desenho', '--qtd', '3']);
ok(texto('desenho').includes('1. 🐱 O gato Tobias') && texto('desenho').includes('3. ❤️ Coração'), 'desenho: sem imagens, começa pelo 01');
fs.mkdirSync(path.join(pedidos, 'imagens'));
for (const f of ['01-gato.jpg', '02-estrela.jpg']) fs.writeFileSync(path.join(pedidos, 'imagens', f), '');
const dz = rodar(['desenho', '--qtd', '3']);
ok(dz.saida.includes('Coração') && !texto('desenho').includes('Tobias') && !texto('desenho').includes('Estrela de Lia'), 'desenho: pula os que já têm imagem');
ok(texto('desenho').includes('Estilo') && texto('desenho').includes('traço preto') && texto('desenho').includes('FECHADAS'), 'desenho: leva o estilo do livro de colorir');
const totalDesenhos = require('../build/carregar')().colorir.length;
ok(dz.saida.includes((totalDesenhos - 2) + ' desenhos ainda sem imagem'), 'desenho: conta quantos faltam (total menos 2 com imagem)');

// lp/mat: tema e série
const m3 = rodar(['mat', '--serie', '3']);
ok(m3.saida.includes('--serie 3') && texto('mat').includes('3º ano'), 'mat --serie 3 vai para o texto e para o comando');
const lp = rodar(['lp', '--bncc', 'EF15LP03']);
ok(lp.saida.includes('--bncc EF15LP03') && texto('lp').includes('localizar informações'), 'lp --bncc escolhe o tema');
ok(rodar(['lp', '--tema', 'rimas', '--lote', 'teste']).saida.includes('lp-teste.json') && texto('lp').includes('Tema do lote: rimas'), '--tema e --lote');

// --nivel: dificuldade no texto, série do nível e nível no comando de importar
const n1 = rodar(['lp', '--bncc', 'EF35LP03', '--nivel', '1']);
ok(n1.saida.includes('--nivel 1 --bncc EF35LP03') && texto('lp').includes('Nível 1, o mais fácil') && texto('lp').includes('2º ano'), 'lp --nivel 1: texto fácil, 2º ano, importa no nível 1');
const n2 = rodar(['lp', '--bncc', 'EF35LP03', '--nivel', '2']);
ok(n2.saida.includes('--nivel 2') && texto('lp').includes('Nível 2, médio') && texto('lp').includes('3º ano'), 'lp --nivel 2: texto médio, 3º ano');
ok(rodar(['lp', '--nivel', '4']).cod === 1, 'nível 4 recusa');

// Erros
ok(rodar(['xx']).cod === 1, 'tipo desconhecido recusa');
ok(rodar(['mat', '--serie', '4']).cod === 1, 'série 4 recusa');
ok(rodar(['lp', '--bncc', 'EF99LP99']).saida.includes('Erro'), 'código fora da ficha recusa');

// Divisão dos níveis soma a quantidade e dá mais ao nível com menos itens
const D = require('../build/pedir-dados');
const rep = D.repartir(15, { 1: 13, 2: 12, 3: 15 });
ok(rep.reduce((s, x) => s + x.qtd, 0) === 15 && rep[0].nivel === 2, 'repartir: soma 15 e começa pelo nível 2');

// Os exemplos dos roteiros passam nos geradores
const roteiro = arq => fs.readFileSync(path.join(raiz, 'build/roteiros', arq), 'utf8');
const exemplos = {
  'build/gerar-silabas.js': roteiro('lote-silabas.md').split('\n').filter(l => /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]+(-[A-ZÁÉÍÓÚÂÊÔÃÕÇ]+)+ \| /.test(l)),
  'build/gerar-ordem.js': roteiro('lote-ordem.md').split('\n').filter(l => /^[A-ZÀ-Ú][^|]* \| .* \| .* \| /.test(l)),
  'build/gerar-historia.js': (roteiro('lote-historia.md').match(/^= [\s\S]*?\n\n/m) || [''])[0].replace(/\[NÍVEL\]/g, '3').trim().split('\n')
};
for (const [motor, linhas] of Object.entries(exemplos)) {
  const c = copia(motor);
  const r = c.rodar([c.pedido(linhas.join('\n') + '\n')]);
  ok(linhas.length >= 2 && r.cod === 0, 'exemplo do roteiro passa em ' + motor + ': ' + r.saida.trim().split('\n').pop());
  c.apagar();
}

// Casos raros dos dados: tema sem questões, série sem tema, níveis vazios, histórias sem nível, tela com mais Matemática
{
  const Dd = require('../build/pedir-dados');
  ok(Dd.pastaPedidos() === (process.env.PEDIDOS_RAIZ || path.join(__dirname, '..', 'build/pedidos')), 'sem PEDIDOS_RAIZ: pasta build/pedidos');
  const antes = process.env.CONTEUDO_RAIZ;
  process.env.CONTEUDO_RAIZ = tmp;   // pasta sem ordem.js
  ok(Dd.ordem().length === 0, 'sem ordem.js: lista vazia');
  if (antes === undefined) delete process.env.CONTEUDO_RAIZ; else process.env.CONTEUDO_RAIZ = antes;
  const semItens = Dd.ficha.temas.mat.find(x => !require('../build/carregar')().mat.some(q => q.habilidadeBNCC === x.bncc));
  if (semItens) ok(Dd.tema('mat', { bncc: semItens.bncc }).tem === 0, 'tema sem questões: tem 0');
  ok(/nenhum tema de mat da série 9/.test((() => { try { Dd.tema('mat', { serie: 9 }); } catch (e) { return e.message; } })()), 'série sem tema: erro explicado');
  ok(Dd.repartir(10, {}).reduce((a, x) => a + x.qtd, 0) === 10, 'repartir sem itens em nenhum nível');
  ok(Dd.historias({ nivel: 1 }).serie === 2, 'histórias do nível 1: 2º ano');
  const ch = copia('build/pedir.js');
  fs.writeFileSync(path.join(ch.pasta, 'historias.js'), 'LB.historias = [];\n');
  const rh = (() => { try { return execFileSync('node', [path.join(raiz, 'build/pedir.js'), 'historia'], { env: { ...env, CONTEUDO_RAIZ: ch.pasta } }).toString(); } catch (e) { return 'SAIU ' + e.stdout; } })();
  ok(/0 histórias já existem; pedido: nível 3 /.test(rh), 'sem nenhuma história: pede o nível 3 primeiro · ' + rh.split('\n')[0]);
  ch.apagar();
  const tela = path.join(tmp, 'materias.js');
  fs.writeFileSync(tela, ['<!-- PORTUGUÊS -->', '<button class="bloco-brincadeira" @click="abrirSilabas"><span aria-hidden="true">🧩</span>Monte a Palavra</button>',
    '<!-- MATEMÁTICA -->', '<button class="bloco-brincadeira" @click="abrirTrem"><span aria-hidden="true">🚂</span>Trem</button>',
    '<button class="bloco-brincadeira" @click="abrirMercado"><span aria-hidden="true">🛒</span>Mercado</button>'].join('\n'));
  const br = Dd.brincadeiras(tela);
  ok(br.existem.length === 3 && br.materia === 'lp', 'tela com mais Matemática: sugere Português');
  fs.writeFileSync(tela, fs.readFileSync(tela, 'utf8').split('\n').slice(0, 4).join('\n'));
  ok(Dd.brincadeiras(tela).materia === 'mat', 'empate: sugere Matemática');
}


// Casos raros: um nível só, ideia de Matemática, desenhos todos com imagem, cena do desenho, roteiro sem INÍCIO/FIM, pasta padrão
ok(rodar(['silabas', '--qtd', '1']).cod === 0 && /1 do tipo \d/.test(texto('silabas')) && !/ e 1 do/.test(texto('silabas')), 'sílabas com 1 palavra: um nível só, sem "e"');
ok(rodar(['ideia', '--materia', 'mat']).cod === 0 && texto('ideia').includes('Matemática'), 'ideia de brincadeira de Matemática');
ok(rodar(['desenho', '--qtd', '999']).cod === 0 && / \(uma nuvem fofa/.test(texto('desenho')), 'desenho com cena da ficha');
const imgs = path.join(pedidos, 'imagens');
fs.mkdirSync(imgs, { recursive: true });
const jaHavia = new Set(fs.readdirSync(imgs));
{ const LBc = {}; new Function('LB', fs.readFileSync(path.join(raiz, 'conteudo', 'colorir.js'), 'utf8'))(LBc); LBc.colorir.forEach(c => fs.writeFileSync(path.join(imgs, c.id.split('-')[1] + '-x.png'), '')); }
ok(/todos os desenhos já têm imagem/.test(rodar(['desenho']).saida), 'todos os desenhos com imagem: erro');
fs.readdirSync(imgs).filter(f => !jaHavia.has(f)).forEach(f => fs.unlinkSync(path.join(imgs, f)));
{
  const P = require(path.join(raiz, 'build/pedir.js')), Df = require(path.join(raiz, 'build/pedir-dados.js')).ficha;
  const antes = Df.roteiros.lp;
  Df.roteiros.lp = '../CLAUDE.md';
  let erro = '';
  try { P.trecho('lp'); } catch (e) { erro = e.message; }
  Df.roteiros.lp = antes;
  ok(/sem as linhas INÍCIO e FIM/.test(erro), 'roteiro sem INÍCIO/FIM: erro');
  ok(/colchete sem valor no roteiro: \[SOBRA\]/.test((() => { try { P.trocar('Texto [SOBRA] aqui', {}); } catch (e) { return e.message; } })()), 'colchete sem valor: erro');
  const pr = process.env.PREVIAS_RAIZ; delete process.env.PREVIAS_RAIZ;
  ok(P.pastaPrevias() === path.join(raiz, 'build/previas'), 'sem PREVIAS_RAIZ: build/previas');
  if (pr !== undefined) process.env.PREVIAS_RAIZ = pr;
}
fs.rmSync(tmp, { recursive: true });
console.log(falhas ? falhas + ' falha(s)' : 'OK: pedidos para outra IA conferidos');
process.exitCode = falhas ? 1 : 0;
