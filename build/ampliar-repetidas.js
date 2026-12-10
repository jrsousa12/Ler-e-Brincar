// Conferidor de repetidas do motor build/ampliar.js: tira da resposta da outra IA as questões iguais ou quase iguais
// a uma que já existe no tema (ou a outra do mesmo lote). Regrava o JSON sem elas e lista as tiradas em <código>-repetidas.txt.
// Igual: mesmo texto (sem acento, maiúscula e pontuação). Quase igual: 85% das palavras em comum e a mesma resposta certa.
'use strict';
const fs = require('fs');

const PARECIDO = 0.85;
const limpo = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();
const palavras = s => new Set(limpo(s).split(' ').filter(Boolean));
function semelhanca(a, b) {
  if (!a.size || !b.size) return 0;
  let comum = 0;
  for (const p of a) if (b.has(p)) comum++;
  return comum / (a.size + b.size - comum);
}

// Texto e certa de uma questão nova (formato da outra IA) ou já gravada (formato do app)
function chave(q) {
  const certa = Array.isArray(q.opcoes) && q.opcoes[q.correta] != null ? q.opcoes[q.correta] : q.conta != null ? q.conta : q.resposta;
  const texto = [q.textoBase, q.enunciado].filter(Boolean).join(' ');
  return { texto: limpo(texto), pal: palavras(texto), certa: limpo(certa) };
}
const repete = (a, b) => a.texto === b.texto || (a.certa === b.certa && semelhanca(a.pal, b.pal) >= PARECIDO);

// existentes: questões do app no mesmo tema. Devolve quantas tirou.
function filtrar(json, existentes) {
  const lote = JSON.parse(fs.readFileSync(json, 'utf8'));
  if (!Array.isArray(lote)) return 0;
  const vistos = existentes.map(chave), fica = [], tiradas = [];
  for (const q of lote) {
    const k = chave(q);
    if (vistos.some(v => repete(k, v))) { tiradas.push(q); continue; }
    vistos.push(k);
    fica.push(q);
  }
  if (!tiradas.length) return 0;
  fs.writeFileSync(json, JSON.stringify(fica, null, 2) + '\n');
  const folha = json.replace(/\.json$/, '-repetidas.txt');
  fs.writeFileSync(folha, '# Questões tiradas por repetir uma que já existe (o tema volta numa próxima rodada com o que faltar)\n' +
    tiradas.map(q => '- ' + [q.textoBase, q.enunciado].filter(Boolean).join(' ')).join('\n') + '\n');
  return tiradas.length;
}

module.exports = { filtrar, repete, chave };
