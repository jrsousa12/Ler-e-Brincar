// Resumo da semana para o responsável (Fase 14, etapa 13): só contas, sem tela.
// Olha os últimos 7 dias (hoje e os 6 anteriores) das respostas guardadas (js/tentativas.js).
// Só a 1ª tentativa de cada pergunta conta para o acerto (como em js/evolucao.js).
// Teste: testes/t_resumosemana.js
(function () {
  'use strict';
  const MIN = 3;          // perguntas mínimas para a habilidade entrar em "acertou mais" ou "trava"
  const BOM = 70;         // % a partir do qual é "acertou mais"
  const TRAVA = 60;       // % abaixo do qual é "onde trava"
  const dataDe = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const rotulo = d => d.getDate() + '/' + (d.getMonth() + 1);
  const pct = (c, t) => t ? Math.round(c / t * 100) : null;
  const nome = h => (LB.nomeHabilidade ? LB.nomeHabilidade(h) : h);

  // registros: respostas guardadas; diasMissao: datas com missão completa; noCaderno: total no caderno
  function calcular(registros, hoje, diasMissao, noCaderno) {
    const ini = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 6);
    const fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1);
    const dias = new Set(), hab = {}, brinc = new Set();
    let perguntas = 0, certas = 0;
    for (const r of registros || []) {
      const d = new Date(r.data);
      if (isNaN(d) || d < ini || d >= fim) continue;
      dias.add(dataDe(d));
      if ((LB.materiaDe || {})[r.id]) brinc.add(r.titulo || r.id);
      if (r.tentativa !== 1) continue;
      perguntas++;
      if (r.acertou) certas++;
      if (!r.habilidade) continue;
      const h = hab[r.habilidade] || (hab[r.habilidade] = { habilidade: r.habilidade, perguntas: 0, certas: 0 });
      h.perguntas++;
      if (r.acertou) h.certas++;
    }
    const lista = Object.values(hab).map(h => ({ ...h, nome: nome(h.habilidade), taxa: pct(h.certas, h.perguntas) }));
    const contaveis = lista.filter(h => h.perguntas >= MIN);
    const missoes = (diasMissao || []).filter(d => d >= dataDe(ini) && d <= dataDe(hoje)).length;
    const r = {
      periodo: rotulo(ini) + ' a ' + rotulo(hoje), dias: dias.size, perguntas, taxa: pct(certas, perguntas), missoes,
      brincadeiras: [...brinc].sort(),
      praticou: [...lista].sort((a, b) => b.perguntas - a.perguntas).slice(0, 5),
      melhores: contaveis.filter(h => h.taxa >= BOM).sort((a, b) => b.taxa - a.taxa || b.perguntas - a.perguntas).slice(0, 3),
      trava: contaveis.filter(h => h.taxa < TRAVA).sort((a, b) => a.taxa - b.taxa || b.perguntas - a.perguntas).slice(0, 3),
      noCaderno: noCaderno || 0, MIN
    };
    r.frase = frase(r);
    r.texto = texto(r);
    return r;
  }

  function frase(r) {
    if (!r.dias) return 'Nenhum uso nos últimos 7 dias.';
    const n = (k, um, varios) => k === 1 ? '1 ' + um : k + ' ' + varios;
    return 'Nos últimos 7 dias, usou o app em ' + n(r.dias, 'dia', 'dias') + ', respondeu ' + n(r.perguntas, 'pergunta', 'perguntas') +
      (r.taxa !== null ? ' (' + r.taxa + '% certas de primeira)' : '') + ' e completou ' + n(r.missoes, 'missão', 'missões') + '.';
  }

  // Texto puro para copiar e mandar (WhatsApp, e-mail)
  function texto(r) {
    const linhas = ['Ler & Brincar — resumo de ' + r.periodo, r.frase];
    const item = h => '• ' + h.nome + ' (' + h.taxa + '% de ' + h.perguntas + ')';
    if (r.brincadeiras.length) linhas.push('Brincadeiras: ' + r.brincadeiras.join(', ') + '.');
    if (r.melhores.length) linhas.push('Acertou mais:', ...r.melhores.map(item));
    if (r.trava.length) linhas.push('Onde trava:', ...r.trava.map(item));
    if (r.noCaderno) linhas.push('No caderno de revisão: ' + r.noCaderno + ' pergunta(s).');
    return linhas.join('\n');
  }

  LB.resumoSemana = { calcular, MIN, BOM, TRAVA };
})();
