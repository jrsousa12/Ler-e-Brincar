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
c.apagar();

console.log(falhas ? falhas + ' falha(s)' : 'OK: reformular histórias');
process.exitCode = falhas ? 1 : 0;
