// Teste guardado: motor de reformular histórias (build/reformular.js + reformular-regras.js).
// Trabalha numa CÓPIA do conteúdo, numa pasta de pedidos e num sw.js temporários. Uso: node testes/t_reformular.js
'use strict';
const fs = require('fs');
const path = require('path');
const copia = require('./_gerador');
const R = require('../build/reformular-regras');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

// Regras puras
ok(R.frases('Ela disse: "Oi." Depois saiu.').length === 2, 'frase que termina em aspas conta');
const lida = R.lerResposta('```\n= historia-01\n**Um. Dois.**\n\nTrês.\n```');
ok(lida['historia-01'].length === 2 && lida['historia-01'][0] === 'Um. Dois.', 'ignora cercas, negrito e linha vazia');
const h = { id: 'historia-x', nivel: 1, texto: ['a.', 'b.', 'c.', 'd.', 'e.'], perguntas: [
  { tipo: 'multipla', enunciado: 'Cor?', opcoes: ['Azul', 'Vermelho', 'Verde'], correta: 1, explicacao: 'O texto diz "chapéu vermelho".' },
  { tipo: 'inferencia', enunciado: 'Por quê?', opcoes: ['Porque sim', 'Porque perdeu', 'Porque não'], correta: 1, explicacao: 'Ele perdeu.' }] };
const bom = ['Tobias tinha um chapéu vermelho. Ele gostava muito.', 'Um dia, o chapéu sumiu. Tobias procurou.', 'Achou no quintal. Ficou feliz.'];
ok(R.conferir(h, bom).length === 0, 'texto bom passa');
ok(R.conferir(h, bom.slice(0, 2)).some(e => e.includes('parágrafo(s)')), 'barra poucos parágrafos');
ok(R.conferir(h, ['Tobias tinha um chapéu azul. Ele gostava.', ...bom.slice(1)]).some(e => e.includes('sumiu')), 'barra resposta que sumiu');
ok(R.conferir(h, [bom[0] + ' Um dois três quatro cinco seis sete oito nove dez onze doze treze.', ...bom.slice(1)]).some(e => e.includes('palavras')), 'barra frase longa');
ok(R.reformulada({ texto: bom }) && !R.reformulada(h), 'reconhece formato novo');

// Motor de ponta a ponta numa cópia
// Regras, casos raros: nível que a ficha não tem (usa o 2), pergunta sem explicação, parágrafo com "|"
const hx = { id: 'historia-x', titulo: 'X', nivel: 9, texto: ['a.'], perguntas: [{ enunciado: 'Quem?', opcoes: ['Tobias', 'Beto', 'Lia'], correta: 0 }] };
const bx = R.bloco(hx);
ok(bx.includes('(nível 9: ') && bx.includes('Certa: Tobias. Erradas: Beto; Lia.') && !bx.includes('Explicação'), 'nível sem regra usa o 2; pergunta sem explicação');
ok(R.conferir(hx, ['Tobias tinha | um chapéu. Era vermelho.', 'b. c.', 'd. e.']).some(e => e.includes('com "|"')), 'parágrafo com "|": recusa');
const c = copia('build/reformular.js');
const ped = path.join(c.pasta, 'pedidos'), sw = path.join(c.pasta, 'sw.js');
fs.writeFileSync(sw, "const VERSAO = 'lb-v7';\n");
process.env.REFORMULAR_PASTA = ped; process.env.SW_ARQ = sw;
const rodar = args => { const { execFileSync } = require('child_process');
  try { return execFileSync('node', [path.join(__dirname, '../build/reformular.js'), ...args], { env: { ...process.env, CONTEUDO_RAIZ: c.pasta } }).toString(); }
  catch (e) { return e.stdout.toString(); } };
// a cópia volta a historia-01 ao formato antigo, para o teste não depender do conteúdo real
const antigo = ['Era uma vez um gato cinza chamado Tobias.', 'Um dia, ele perdeu seu chapéu vermelho.', 'Tobias procurou na cozinha, no quintal e embaixo da cama.', 'Foi quando viu o chapéu na cabeça do espantalho.', 'Tobias subiu no espantalho com cuidado e pegou seu chapéu de volta.', 'E voltou para casa feliz.'];
for (let n = 1; n <= 6; n++) { // 6 histórias no formato antigo: com --qtd 2 dá 3 lotes
  const id = 'historia-0' + n;
  require('child_process').execFileSync('node', [path.join(__dirname, '../build/item.js'), id, 'texto:=' + JSON.stringify(n === 1 ? antigo : antigo.map(f => f.replace('Tobias', 'Beto')))], { env: { ...process.env, CONTEUDO_RAIZ: c.pasta } });
}
ok(rodar(['pedir', '--qtd', '2']).includes('lote-01.txt'), 'pedir cria lote-01');
const lote1 = fs.readFileSync(path.join(ped, 'lote-01.txt'), 'utf8');
ok(lote1.startsWith('# ids: historia-01,') && lote1.includes('Texto atual:') && lote1.includes('[pista]') && lote1.includes('Nível 1:') && lote1.includes('lote-01-resposta.zip'), 'pedido traz texto, perguntas e regras');
ok(fs.existsSync(path.join(ped, 'lote-03.txt')) && rodar(['pedir']).includes('Nada novo'), 'divide em lotes e não repete as já pedidas');
const tmpTxt = path.join(c.pasta, 'lote-01-resposta.txt'); // o Gemini manda em .zip
fs.writeFileSync(tmpTxt, `= historia-01
Era uma vez um gato cinza chamado Tobias. Ele usava seu chapéu vermelho.
Um dia, Tobias perdeu o chapéu. Procurou na cozinha, no quintal e embaixo da cama.
Foi quando viu o chapéu na cabeça do espantalho. Subiu com cuidado e pegou de volta.
= historia-02
Curto demais.
`);
require('child_process').execFileSync('zip', ['-j', '-q', path.join(ped, 'lote-01-resposta.zip'), tmpTxt]);
ok(rodar(['gravar', '--ver']).includes('1 passariam') && fs.readFileSync(sw, 'utf8').includes('lb-v7'), '--ver não grava');
const saida = rodar(['gravar']);
ok(saida.includes('1 gravada(s)') && fs.existsSync(path.join(ped, 'lote-01-conferencia.txt')), 'grava a boa e barra a ruim');
ok(fs.readFileSync(sw, 'utf8').includes('lb-v8'), 'sobe a VERSAO');
ok(c.ler('historias.js').includes('Ele usava seu chapéu vermelho.'), 'texto novo gravado');
ok(c.validar().cod === 0, 'validador aceita o formato novo');
ok(/reformuladas: \d+ de/.test(rodar([])), 'painel conta as reformuladas');
// Resposta corrigida (só a boa): a folha de conferência some
const respTxt = path.join(ped, 'lote-01-resposta.txt');   // o .txt já tirado do zip
fs.writeFileSync(respTxt, fs.readFileSync(respTxt, 'utf8').split('= historia-02')[0]);
// a historia-02 foi corrigida à mão (já em parágrafos): sai da conferência
require('child_process').execFileSync('node', [path.join(__dirname, '../build/item.js'), 'historia-02', 'texto:=' + JSON.stringify(['Um. Dois.', 'Tres. Quatro.', 'Cinco. Seis.'])], { env: { ...process.env, CONTEUDO_RAIZ: c.pasta } });
const r2 = rodar(['gravar']);
ok(!fs.existsSync(path.join(ped, 'lote-01-conferencia.txt')), 'resposta corrigida apaga a folha de conferência · ' + r2);
// Casos raros: resposta sem as histórias do lote e com uma de fora; lote apagado pedido de novo; painel sem lotes; erro
fs.writeFileSync(path.join(ped, 'lote-02-resposta.txt'), '= historia-99\nUm. Dois.\n\nTrês. Quatro.\n\nCinco. Seis.\n');
const r3 = rodar(['gravar']);
const conf2 = fs.readFileSync(path.join(ped, 'lote-02-conferencia.txt'), 'utf8');
ok(conf2.includes('historia-03: não veio na resposta') && conf2.includes('historia-99: não pertence a este lote'), 'resposta sem as do lote e com uma de fora · ' + r3.trim());
fs.unlinkSync(path.join(ped, 'lote-03.txt'));
ok(/lote-\d+\.txt: historia-05, historia-06/.test(rodar(['pedir', '--qtd', '2'])), 'lote apagado: pede de novo com o próximo número');
fs.rmSync(ped, { recursive: true });
ok(rodar([]).includes('Próximo passo: node build/reformular.js pedir'), 'painel sem lotes: diz o próximo passo');
const { execFileSync: ex } = require('child_process');
const so = path.join(c.pasta, 'so-uma');
fs.mkdirSync(so);
for (const f of fs.readdirSync(c.pasta).filter(f => f.endsWith('.js') && f !== 'sw.js')) fs.writeFileSync(path.join(so, f), f === 'historias.js' ? 'LB.historias = [\n' + JSON.stringify({ id: 'historia-01', titulo: 'T', nivel: 1, texto: bom, perguntas: [] }) + '\n];\n' : fs.readFileSync(path.join(c.pasta, f)));
const pronta = ex('node', [path.join(__dirname, '../build/reformular.js')], { env: { ...process.env, CONTEUDO_RAIZ: so } }).toString();
ok(pronta.includes('Todas prontas.'), 'painel com todas reformuladas · ' + pronta.trim());
let erro = '';
try { ex('node', [path.join(__dirname, '../build/reformular.js'), 'pedir'], { env: { ...process.env, CONTEUDO_RAIZ: path.join(c.pasta, 'nao-existe') } }); } catch (e) { erro = e.stdout.toString(); }
ok(erro.startsWith('ERRO: '), 'erro no motor: mostra ERRO e sai com falha · ' + erro.trim());
const semEnv = { ...process.env }; delete semEnv.REFORMULAR_PASTA; delete semEnv.SW_ARQ;
const padrao = ex('node', ['-e', "const m = require(process.argv[1]); console.log(m.pasta() + '|' + m.arqSw())", path.join(__dirname, '../build/reformular.js')], { env: semEnv }).toString().trim();
ok(padrao === path.join(__dirname, '..', 'build/pedidos/reformular') + '|' + path.join(__dirname, '..', 'sw.js'), 'sem pastas de teste: as do projeto · ' + padrao);
c.apagar();

console.log(falhas ? falhas + ' falha(s)' : 'OK: reformular histórias');
process.exitCode = falhas ? 1 : 0;
