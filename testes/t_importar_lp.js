// Teste guardado: importador de Português (build/importar-lp.js): itens recusados na linha do pedido,
// regras do roteiro de língua (--lingua), item sem texto-base e a linha de comando. Uso: node testes/t_importar_lp.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const raiz = path.join(__dirname, '..');
const IL = require(path.join(raiz, 'build/importar-lp.js'));
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
const erroDe = (item, op = { molde: 'escolha' }) => { try { IL.linhaDe(item, op); return ''; } catch (e) { return e.message; } };

// 1. Linha do pedido: itens que não dá para montar
const bom = { enunciado: 'Qual palavra está certa?', opcoes: ['casa', 'caza', 'kasa'], correta: 0, explicacao: 'Casa se escreve com S.' };
ok(erroDe({ ...bom, opcoes: ['a', 'b'] }).includes('3 opções'), 'duas opções: recusa');
ok(erroDe({ ...bom, enunciado: '' }).includes('3 opções'), 'sem enunciado: recusa');
ok(erroDe({ ...bom, correta: 3 }).includes('0, 1 ou 2') && erroDe({ ...bom, correta: '1' }).includes('0, 1 ou 2'), 'correta fora de 0 a 2: recusa');
ok(erroDe({ ...bom, explicacao: '' }).includes('falta a explicação'), 'sem explicação: recusa');
ok(erroDe({ ...bom, opcoes: ['nivel=2', 'caza', 'kasa'] }).includes('palavra='), 'opção que parece chave=valor: recusa');
ok(erroDe(bom) === '', 'item bom: monta a linha');

// 2. Conferência sem texto-base (só enunciado)
ok(Array.isArray(IL.conferirItem({ ...bom, tiposErradas: ['trecho', 'contrario'] }, 2)), 'sem texto-base: confere só o enunciado');

// 3. Regras do roteiro de língua
const lingua = { ...bom, tiposErradas: ['troca-letra', 'falta-letra'] };
ok(!IL.conferirLingua(lingua).length, 'língua: item bom passa');
const acusa = (item, msg) => ok(IL.conferirLingua(item).some(p => p.includes(msg)), 'língua acusa: ' + msg);
acusa({ ...lingua, opcoes: ['x'.repeat(61), 'caza', 'kasa'] }, 'máximo 60');
acusa({ ...lingua, opcoes: ['casa', 'Casa', 'kasa'] }, '3 opções precisam ser diferentes');
acusa({ ...lingua, enunciado: 'x'.repeat(201) }, 'enunciado comprido demais');
acusa({ ...lingua, tiposErradas: ['troca-letra'] }, 'falta "tiposErradas"');
acusa({ ...lingua, tiposErradas: ['troca-letra', 'inventado'] }, 'tipo de errada "inventado" não existe');
acusa({ ...lingua, explicacao: 'Escreva "casa".' }, 'aspas simples');

// 4. Linha de comando
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't-importar-lp-'));
const cli = (...a) => spawnSync('node', [path.join(raiz, 'build/importar-lp.js'), ...a], { encoding: 'utf8' });
const semArg = cli();
ok(semArg.status === 1 && semArg.stdout.startsWith('Uso:'), 'sem lote mostra o uso');
const json = path.join(tmp, 'lote.json');
fs.writeFileSync(json, JSON.stringify([{ textoBase: 'Lia pegou o guarda-chuva e a capa amarela antes de sair para a escola.', enunciado: 'Como estava o tempo?',
  opcoes: ['Estava chovendo', 'Estava muito quente', 'Estava de noite'], correta: 0, explicacao: 'Ela levou guarda-chuva e capa, então estava chovendo.', tiposErradas: ['contrario', 'inventado'] }]));
const r = cli(json, '--aceitar');
ok(r.status === 0 && fs.existsSync(path.join(tmp, 'lote.txt')) && /^interpretacao \| Leia: /.test(fs.readFileSync(path.join(tmp, 'lote.txt'), 'utf8').split('\n').find(l => !l.startsWith('#')) || ''),
  'sem --nivel nem --molde: confere como 2º/3º ano e usa o molde de interpretação · ' + r.stdout.trim().split('\n').pop());
fs.rmSync(tmp, { recursive: true, force: true });

// Peças comuns da importação: opção sem valor; erro na linha com --aceitar não grava
{
  const IC = require(path.join(__dirname, '../build/importar-comum.js'));
  ok(IC.opcao(['--nivel'], 'nivel') === '', 'opção sem valor: vazio');
  const tmpI = fs.mkdtempSync(path.join(require('os').tmpdir(), 'imp-comum-'));
  const ent = path.join(tmpI, 'lote.json'); fs.writeFileSync(ent, JSON.stringify([{ id: 7 }, {}]));
  const log = console.log, ditas = []; console.log = m => ditas.push(m);
  const cod = IC.importarLote({ motor: 'x.js', entrada: ent, saida: path.join(tmpI, 'lote.txt'), aceitar: true, linhaDe: () => { throw new Error('sem enunciado'); }, conferir: () => [] });
  console.log = log;
  ok(cod === 1 && ditas.includes('ERRO Questão 7: sem enunciado') && ditas.includes('ERRO Questão 2: sem enunciado') && !fs.existsSync(path.join(tmpI, 'lote.txt')), 'erro na linha, mesmo com --aceitar: nada gravado');
  fs.rmSync(tmpI, { recursive: true, force: true });
}
console.log(falhas ? falhas + ' falha(s) em t_importar_lp' : 'OK t_importar_lp: recusas da linha, regras de língua e linha de comando');
process.exit(falhas ? 1 : 0);
