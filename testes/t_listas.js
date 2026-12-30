// Teste guardado: motor das listas das brincadeiras (build/listas.js + build/listas-regras.js) e o banco conteudo/listas.js.
// Uso: node testes/t_listas.js. Grava só em cópias (lista, sw.js e pedidos numa pasta temporária).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const raiz = path.join(__dirname, '..');
const R = require(path.join(raiz, 'build/listas-regras'));
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

// Cópias: lista, sw.js e pasta de pedidos
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'listas-'));
const env = { ...process.env, LISTAS_ARQ: path.join(tmp, 'listas.js'), SW_ARQ: path.join(tmp, 'sw.js'), LISTAS_PEDIDOS: path.join(tmp, 'pedidos') };
fs.copyFileSync(path.join(raiz, 'conteudo/listas.js'), env.LISTAS_ARQ);
// As palavras do teste de gravar não podem já estar no banco: tira da cópia (o teste não depende do conteúdo real)
{ const LB = {}; new Function('LB', fs.readFileSync(env.LISTAS_ARQ, 'utf8'))(LB);
  LB.listas.rimas = LB.listas.rimas.map(g => g.filter(p => !/^(PIÃO|FESTA|CESTA) /.test(p))).filter(g => g[0] !== 'ESTA');
  fs.writeFileSync(env.LISTAS_ARQ, 'LB.listas = ' + JSON.stringify(LB.listas) + ';\n'); }
fs.writeFileSync(env.SW_ARQ, "const VERSAO = 'lb-v10';\n");
const rodar = (...a) => { try { return execFileSync(process.execPath, [path.join(raiz, 'build/listas.js'), ...a], { env, encoding: 'utf8' }); } catch (e) { return e.stdout + 'SAIU ' + e.status; } };
const ler = () => { const LB = {}; new Function('LB', fs.readFileSync(env.LISTAS_ARQ, 'utf8'))(LB); return LB.listas; };

// O banco real: as 4 listas carregam e todo item passa pelas regras (o que entra pelo motor, sai igual)
const real = ler();
for (const nome of Object.keys(R.LISTAS)) {
  const L = R.lista(nome);
  ok(Array.isArray(real[nome]) && real[nome].length > 10, nome + ': lista carregada');
  const ruins = real[nome].filter(x => { try { L.ler(L.linha(x)); return false; } catch (e) { return true; } });
  ok(!ruins.length, nome + ': itens fora das regras: ' + ruins.slice(0, 3).map(L.linha).join(' / '));
}

// Painel e pedido
ok(/rimas: \d+ palavras/.test(rodar()), 'painel mostra as listas');
const ped = rodar('pedir', 'ortografia', '--qtd', '12');
const txtPed = fs.readFileSync(path.join(env.LISTAS_PEDIDOS, 'pedido-ortografia.txt'), 'utf8');
ok(/mais 12 palavras/.test(ped) && /Crie 12 palavras/.test(txtPed) && /CA\[RR\]O \| 🚗 \| r/.test(txtPed), 'pedido de ortografia com a quantidade e o que já existe');

// Regras: o que a outra IA pode errar
const erro = (nome, linha) => { try { R.lista(nome).ler(linha); return ''; } catch (e) { return e.message; } };
ok(/M só antes de P e B/.test(erro('ortografia', 'CA[N]PO | ⛺ | m')), 'N antes de P é recusado');
ok(/M só antes de P e B/.test(erro('ortografia', 'PO[M]TE | 🌉 | m')), 'M antes de T é recusado');
ok(/QU antes de E e I/.test(erro('ortografia', '[QU]ARTO | 🛏️ | c')), 'QU antes de A é recusado');
ok(/RR só entre duas vogais/.test(erro('ortografia', '[RR]ATO | 🐭 | r')), 'RR no começo é recusado');
ok(erro('ortografia', 'CA[M]PO | ⛺ | m') === '' && erro('ortografia', 'FO[GU]ETE | 🚀 | g') === '', 'palavras certas passam');
ok(/não termina em ÃO/.test(erro('rimas', 'ÃO | MÃO ✋ | GATO 🐱')), 'rima que não termina com o final é recusada');
ok(/um só sinal/.test(erro('pontuacao', 'Que susto! Corra! | 😱')), 'dois sinais na frase é recusado');
ok(/de 2 a 7 palavras/.test(erro('frases', 'Sol. | ☀️')), 'frase de 1 palavra é recusada no Monte a frase');
ok(/emoji/.test(erro('frases', 'O sapo pula. | sapo')), 'emoji com letras é recusado');
const recusas = [['pontuacao', 'Só a frase.', 'precisa de 2 campos'], ['rimas', 'ÃO', 'precisa de 2 a 30 campos'], ['frases', 'o sapo pula. | 🐸', 'letra maiúscula'],
  ['ortografia', 'PA[SS] | 🐾 | s', 'SS só entre duas vogais'], ['ortografia', 'CA[N]A | 🛶 | m', 'só no fim da sílaba'], ['ortografia', '[GU]ATO | 🐱 | g', 'GU antes de E e I'],
  ['rimas', 'ao | MÃO ✋ | PÃO 🍞', 'o 1º campo é o final'], ['rimas', 'ÃO | MÃO | PÃO 🍞', 'cada palavra'], ['rimas', 'ÃO |  | PÃO 🍞', 'cada palavra'],
  ['ortografia', 'CARRO | 🚗 | r', 'entre colchetes'], ['ortografia', 'CA[RR]O | 🚗 | x', 'regra deve ser'], ['ortografia', 'CA[S]A | 🏠 | r', 'o que falta é R ou RR'],
  ['ortografia', 'CA[RR]O | carro | r', 'falta um emoji']];
for (const [nome, linha, msg] of recusas) ok(erro(nome, linha).includes(msg), nome + ' recusa "' + linha + '": ' + msg + ' · ' + erro(nome, linha));
ok(/lista desconhecida: nada/.test((() => { try { R.lista('nada'); } catch (e) { return e.message; } })()), 'lista desconhecida dá erro');

// Gravar: junta no grupo que já existe, cria grupo novo, tira repetidas, recusa linha ruim
const resp = path.join(tmp, 'rimas.txt');
fs.writeFileSync(resp, ['ÃO | PIÃO 🪀 | MÃO ✋', 'ESTA | FESTA 🎉 | CESTA 🧺', 'ÃO | GATO 🐱', '# comentário'].join('\n'));
const previa = rodar('gravar', 'rimas', resp);
ok(/3 novo\(s\) · 1 repetido\(s\) tirado\(s\) · 1 problema/.test(previa) && /SAIU 1/.test(previa), 'prévia: 3 novas, 1 repetida, 1 problema: ' + previa.split('\n')[0]);
ok(ler().rimas.length === real.rimas.length, 'prévia não grava');
const gravou = rodar('gravar', 'rimas', resp, '--gravar');
const depois = ler();
ok(/VERSAO lb-v11/.test(gravou) && fs.readFileSync(env.SW_ARQ, 'utf8').includes("'lb-v11'"), 'gravar sobe a VERSAO');
ok(depois.rimas.find(g => g[0] === 'ÃO').includes('PIÃO 🪀') && depois.rimas.some(g => g[0] === 'ESTA' && g.length === 3), 'palavra entra no grupo certo e grupo novo nasce');
ok(depois.pontuacao.length === real.pontuacao.length, 'as outras listas ficam iguais');

// ver mostra os itens; comando desconhecido mostra a ajuda e falha
ok(rodar('ver', 'rimas').split('\n').length > 5, 'ver lista os itens');
ok(/Comandos:[\s\S]*SAIU 1/.test(rodar('qualquer')), 'comando desconhecido mostra a ajuda');

// Juntar direto nas regras: frases e ortografia sem repetir; rima com final novo de uma só palavra não entra
const RL = require(path.join(raiz, 'build/listas-regras.js'));
const jf = RL.lista('frases').juntar([['O gato pula.', '🐱']], [['o gato  pula', '🐱'], ['A vaca muge.', '🐮']]);
ok(jf.somados === 1 && jf.repetidos === 1, 'frases: junta sem repetir');
const jo = RL.lista('ortografia').juntar([['CA[RR]O', '🚗', 'r', 1]], [['CA[RR]O', '🚗', 'r', 1], ['PÁ[SS]ARO', '🐦', 's', 2]]);
ok(jo.somados === 1 && jo.repetidos === 1, 'ortografia: junta sem repetir');
const jr = RL.lista('rimas').juntar([], [['ÃO', 'MÃO ✋']]);
ok(jr.somados === 0 && jr.repetidos === 1, 'rima de uma palavra só não vira grupo');

// Casos raros da linha de comando, noutra pasta: listas vazias, sw.js sem VERSAO, arquivo que falta, nada novo
const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), 'listas2-'));
const env2 = { ...process.env, LISTAS_ARQ: path.join(tmp2, 'listas.js'), SW_ARQ: path.join(tmp2, 'sw.js'), LISTAS_PEDIDOS: path.join(tmp2, 'pedidos') };
fs.writeFileSync(env2.LISTAS_ARQ, 'LB.listas = { rimas: [], pontuacao: [], frases: [], ortografia: [] };\n');
fs.writeFileSync(env2.SW_ARQ, '// sem VERSAO\n');
const rodar2 = (...a) => { try { return execFileSync(process.execPath, [path.join(raiz, 'build/listas.js'), ...a], { env: env2, encoding: 'utf8' }); } catch (e) { return e.stdout + 'SAIU ' + e.status; } };
ok(/^pontuacao: 0 frases$/m.test(rodar2()), 'painel com lista vazia: sem contagem por nível');
ok(/mais \d+ frases/.test(rodar2('pedir', 'frases')), 'pedir sem --qtd usa a quantidade da ficha');
ok(/Arquivo não encontrado: .*SAIU 1/s.test(rodar2('gravar', 'frases', path.join(tmp2, 'nada.txt'))), 'gravar sem a resposta: arquivo não encontrado');
const resp2 = path.join(tmp2, 'frases.txt');
fs.writeFileSync(resp2, 'O gato pula alto. | 🐱\n');
ok(!/SAIU/.test(rodar2('gravar', 'frases', resp2)), 'prévia sem problema termina bem');
ok(/VERSAO $/m.test(rodar2('gravar', 'frases', resp2, '--gravar')), 'sw.js sem VERSAO: grava e não inventa versão');
ok(/Nada novo para gravar.*SAIU 1/s.test(rodar2('gravar', 'frases', resp2, '--gravar')), 'gravar de novo: nada novo');
ok(/ERRO: lista desconhecida.*SAIU 1/s.test(rodar2('ver', 'nada')), 'lista desconhecida: erro explicado');
const cam = require(path.join(raiz, 'build/listas.js')).caminhos();
ok(cam.listas === path.join(raiz, 'conteudo/listas.js') && cam.sw === path.join(raiz, 'sw.js') && cam.pedidos === path.join(raiz, 'build/pedidos/listas'), 'sem pastas de teste: usa as do projeto');
fs.rmSync(tmp2, { recursive: true, force: true });

fs.rmSync(tmp, { recursive: true, force: true });
console.log(falhas ? falhas + ' falha(s) em t_listas' : 't_listas: OK');
process.exit(falhas ? 1 : 0);
