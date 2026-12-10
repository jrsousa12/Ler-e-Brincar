// Regras do motor reformular.js: monta o bloco de cada história no pedido, lê a resposta do Gemini
// e confere o texto novo (parágrafos, frases, palavras e se as perguntas continuam respondidas).
'use strict';
const ficha = require('./fichas/reformular.json');

const frases = t => t.split(/(?<=[.!?…]["”]?)\s+/).map(s => s.trim()).filter(Boolean);
const palavras = f => f.split(/\s+/).filter(p => /[\wÀ-ú]/.test(p)).length;
const normal = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ');
const VAZIAS = new Set('que porque para pela pelo com sem uma uns umas dos das nos nas ele ela eles elas seu sua seus suas era foi sao estava muito mais ter tem tinha the'.split(' '));
const chaves = t => normal(t).split(/\s+/).filter(p => p.length >= 3 && !VAZIAS.has(p));
const regra = nivel => ficha.niveis[nivel] || ficha.niveis[2];
const faixa = ([a, b]) => a === b ? String(a) : a + ' a ' + b;

// Já reformulada: 3 ou mais parágrafos e todos com 2 frases ou mais
const reformulada = h => h.texto.length >= 3 && h.texto.every(p => frases(p).length >= 2);

const textoRegra = n => { const r = regra(n); return `${faixa(r.paragrafos)} parágrafo(s), cada um com ${faixa(r.frases)} frases de até ${r.palavras} palavras`; };
const regrasNivel = () => Object.keys(ficha.niveis).map(n => `- Nível ${n}: ${textoRegra(n)}.`).join('\n');

// Bloco de uma história no pedido: texto atual + perguntas (que não mudam)
function bloco(h) {
  const ps = h.perguntas.map((p, i) => {
    const erradas = p.opcoes.filter((_, j) => j !== p.correta).join('; ');
    const pista = p.tipo === 'inferencia' ? '[pista] ' : '';
    return `${i + 1}. ${pista}${p.enunciado} Certa: ${p.opcoes[p.correta]}. Erradas: ${erradas}.` + (p.explicacao ? ` (Explicação: ${p.explicacao})` : '');
  });
  return [`### ${h.id}: "${h.titulo}" (nível ${h.nivel}: ${textoRegra(h.nivel)})`, 'Texto atual:', ...h.texto,
    'Perguntas (NÃO MUDAM; o texto novo precisa continuar respondendo):', ...ps].join('\n');
}

// Resposta do Gemini → { 'historia-01': ['parágrafo', ...] }; ignora cercas ``` e negrito
function lerResposta(txt) {
  const r = {}; let atual = null;
  for (let l of txt.split('\n')) {
    l = l.replace(/\*\*/g, '').trim();
    if (!l || l.startsWith('```')) continue;
    const m = l.match(/^=\s*(historia-\d+)/);
    if (m) { atual = m[1]; r[atual] = []; continue; }
    if (atual) r[atual].push(l);
  }
  return r;
}

// Problemas do texto novo de uma história (lista vazia = pode gravar)
function conferir(h, texto) {
  const e = [], r = regra(h.nivel), [pmin, pmax] = r.paragrafos, [fmin, fmax] = r.frases;
  if (texto.length < pmin || texto.length > pmax) e.push(`${texto.length} parágrafo(s); o nível ${h.nivel} pede ${faixa(r.paragrafos)}`);
  texto.forEach((p, i) => {
    const fs = frases(p);
    if (fs.length < fmin || fs.length > fmax) e.push(`parágrafo ${i + 1} com ${fs.length} frase(s); pede ${faixa(r.frases)}`);
    fs.forEach(f => { if (palavras(f) > r.palavras) e.push(`frase com ${palavras(f)} palavras (até ${r.palavras}): "${f.slice(0, 50)}..."`); });
    if (/\||^=/.test(p)) e.push(`parágrafo ${i + 1} com "|" ou começando com "="`);
  });
  const tudo = ' ' + normal(texto.join(' ')).replace(/\s+/g, ' ') + ' ';
  h.perguntas.forEach((p, i) => {
    if (p.tipo !== 'inferencia') {
      const ch = chaves(p.opcoes[p.correta]);
      const faltam = ch.filter(c => !tudo.includes(' ' + c));
      if (ch.length && faltam.length > ch.length / 2) e.push(`pergunta ${i + 1}: a certa "${p.opcoes[p.correta]}" sumiu do texto (faltam: ${faltam.join(', ')})`);
    }
    for (const [, citado] of String(p.explicacao || '').matchAll(/"([^"]+)"/g)) {
      if (!tudo.includes(' ' + normal(citado).replace(/\s+/g, ' ').trim())) e.push(`pergunta ${i + 1}: a explicação cita "${citado}", que não está no texto novo`);
    }
  });
  return e;
}

module.exports = { ficha, frases, reformulada, regrasNivel, bloco, lerResposta, conferir };
