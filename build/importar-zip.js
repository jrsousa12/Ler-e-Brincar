// Motor importar-zip: traz para o app um ou mais zips do projeto completo (feitos em outra conversa).
// Uso: node build/importar-zip.js a.zip [b.zip ...]          -> prévia (não muda nada)
//      node build/importar-zip.js a.zip ... --gravar         -> copia o que é novo ou mudou
//      node build/importar-zip.js a.zip ... --gravar --testar -> e roda catalogo + tudo.js
// Com vários zips, usa só o mais novo (maior VERSAO do sw.js). Nunca apaga arquivo do app.
// Arquivo do zip igual a uma versão antiga no git fica de fora (o app já tem a mais nova).
// Zip de VERSAO menor que a do app: nada que difere do app é copiado (o app já está adiante).
// Lista completa em build/previas/importar-zip.txt. Regras: build/importar-zip-regras.js
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const R = require('./importar-zip-regras');

function importar(zips, { raiz = path.join(__dirname, '..'), gravar = false } = {}) {
  const pastas = zips.map((z) => ({ zip: z, ...R.extrair(z) }));
  pastas.forEach((p) => { p.versao = R.versao(p.pasta); });
  pastas.sort((a, b) => b.versao - a.versao);
  const novo = pastas[0];
  const cmp = R.comparar(novo.pasta, raiz, novo.versao, R.versao(raiz));
  const faltam = R.soNosAntigos(novo.pasta, pastas.slice(1).map((p) => p.pasta));
  if (gravar) R.copiar([...cmp.novos, ...cmp.mudados], novo.pasta, raiz);
  for (const p of pastas) fs.rmSync(p.temp, { recursive: true, force: true });
  return { pastas, novo, cmp, faltam };
}

// Raiz do app que recebe os arquivos (PROJETO_RAIZ: app de mentira, nos testes)
const raizProjeto = () => process.env.PROJETO_RAIZ || path.join(__dirname, '..');

function relatorio(r, gravar) {
  const nome = (z) => path.basename(z);
  const linhas = [];
  linhas.push(`Zips: ${r.pastas.length} → usado: ${nome(r.novo.zip)} (versão ${r.novo.versao || '?'})`);
  if (r.pastas.length > 1) linhas.push('  ignorados (mais antigos): ' + r.pastas.slice(1).map((p) => `${nome(p.zip)} (${p.versao || '?'})`).join(', '));
  linhas.push(`Novos: ${r.cmp.novos.length}${r.cmp.novos.length ? ' (' + R.porPasta(r.cmp.novos) + ')' : ''}`);
  linhas.push(`Mudados: ${r.cmp.mudados.length}${r.cmp.mudados.length ? ' (' + R.porPasta(r.cmp.mudados) + ')' : ''}`);
  linhas.push(`Iguais: ${r.cmp.iguais}`);
  if (r.cmp.antigos.length) linhas.push('Protegidos (o zip traz versão antiga; fica a do app): ' + r.cmp.antigos.join(', '));
  if (r.faltam.length) linhas.push(`Aviso: ${r.faltam.length} arquivo(s) só nos zips mais antigos (não copiados): ` + r.faltam.slice(0, 5).join(', ') + (r.faltam.length > 5 ? '...' : ''));
  linhas.push(gravar ? 'Gravado.' : 'Prévia (nada mudou). Para aplicar: --gravar (e --testar para rodar os testes).');
  const lista = ['NOVOS', ...r.cmp.novos, '', 'MUDADOS', ...r.cmp.mudados, '', 'PROTEGIDOS', ...r.cmp.antigos, '', 'SÓ NOS ANTIGOS', ...r.faltam].join('\n');
  return { resumo: linhas.join('\n'), lista };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const zips = args.filter((a) => !a.startsWith('--'));
  const gravar = args.includes('--gravar');
  if (!zips.length) { console.log('Uso: node build/importar-zip.js arquivo.zip [outro.zip ...] [--gravar] [--testar]'); process.exit(1); }
  const faltando = zips.filter((z) => !fs.existsSync(z));
  if (faltando.length) { console.log('Zip não encontrado: ' + faltando.join(', ')); process.exit(1); }
  const raiz = raizProjeto();
  const { resumo, lista } = relatorio(importar(zips, { raiz, gravar }), gravar);
  fs.mkdirSync(path.join(raiz, 'build/previas'), { recursive: true });
  fs.writeFileSync(path.join(raiz, 'build/previas/importar-zip.txt'), resumo + '\n\n' + lista + '\n');
  console.log(resumo);
  if (gravar && args.includes('--testar')) {
    for (const cmd of [['build/catalogo.js'], ['build/tudo.js']]) {
      try { console.log(execFileSync('node', cmd, { cwd: raiz, encoding: 'utf8' }).trim().split('\n').slice(-1)[0]); }
      catch (e) { console.log(String(e.stdout || '').trim().split('\n').filter((l) => /✗|FALH/.test(l)).join('\n')); process.exitCode = 1; }
    }
  }
}

module.exports = { importar, relatorio, raizProjeto };
