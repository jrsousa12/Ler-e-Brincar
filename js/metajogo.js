// Meta de cada jogo (barra de % e ✓ dos cartões). Dois tipos:
//  • jogo com BANCO fechado (Ditado, Letra que falta, Monte a Palavra, Ordem dos Fatos): conta os itens da lista já
//    acertados de primeira; 100% só quando acabou o banco inteiro (o ✓ fica para sempre).
//  • jogo que inventa desafios sem fim (Relógio, Régua, Mercadinho…): meta de 3 desafios por dia acertados de primeira;
//    ao virar o dia o ✓ sai e a contagem zera. Cumprida a meta, o jogo não trava: a criança pode jogar de novo.
// Guarda em ctx.progresso[id]: { ok: [ids] } (banco) ou { dia: 'AAAA-MM-DD', n: 2 } (por dia). Teste: testes/t_metajogo.js
LB.metaJogo = (function () {
  'use strict';
  const META_DIA = 3;
  const jogos = {};   // id -> função que dá o tamanho do banco (ou null = meta por dia)

  const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const registrar = (id, tamanho) => { jogos[id] = tamanho || null; };
  const total = id => jogos[id] ? jogos[id]() : META_DIA;

  // Virou o dia (ou é um progresso antigo): tira o ✓ e zera a contagem dos jogos por dia.
  function virarDia(ctx) {
    let progresso = ctx.progresso.value, concluidos = ctx.concluidos.value, mudou = false;
    Object.keys(jogos).forEach(id => {
      const p = progresso[id];
      const velho = !p || typeof p !== 'object' || (!jogos[id] && p.dia !== hoje());
      if (velho && (concluidos[id] || p !== undefined)) {
        if (progresso === ctx.progresso.value) progresso = { ...progresso };
        if (concluidos === ctx.concluidos.value) concluidos = { ...concluidos };
        delete progresso[id]; delete concluidos[id]; mudou = true;
      }
    });
    if (mudou) { ctx.progresso.value = progresso; ctx.concluidos.value = concluidos; }
  }

  // Um desafio acertado de primeira. Devolve { n, total, feito, novo } (novo = a meta foi cumprida agora).
  function anotar(ctx, id, chave) {
    virarDia(ctx);
    const p = ctx.progresso.value[id];
    let nova;
    if (jogos[id]) {
      const ok = (p && p.ok) || [];
      nova = { ok: ok.includes(chave) ? ok : [...ok, chave] };
    } else {
      nova = { dia: hoje(), n: ((p && p.dia === hoje() && p.n) || 0) + 1 };
    }
    ctx.progresso.value = { ...ctx.progresso.value, [id]: nova };
    const n = jogos[id] ? nova.ok.length : nova.n, t = total(id);
    const feito = n >= t, novo = feito && !ctx.concluidos.value[id];
    if (feito) ctx.marcarConcluido(id);
    return { n, total: t, feito, novo };
  }

  // % da barra (0 a 100).
  function pct(ctx, id) {
    const p = ctx.progresso.value[id], t = total(id);
    if (!p || typeof p !== 'object' || !t) return 0;
    if (jogos[id]) return Math.min(100, Math.round(100 * (p.ok || []).length / t));
    return p.dia === hoje() ? Math.min(100, Math.round(100 * (p.n || 0) / t)) : 0;
  }

  // Banco fechado: o que ainda não foi acertado vem primeiro; completa com o resto se faltar para a rodada.
  function pendentes(ctx, id, lista, minimo) {
    const p = ctx.progresso.value[id], ok = (p && p.ok) || [];
    const novos = lista.filter(x => !ok.includes(x.id));
    if (novos.length >= minimo) return novos;
    return [...novos, ...LB.rodada.embaralhar(lista.filter(x => ok.includes(x.id))).slice(0, minimo - novos.length)];
  }

  return { META_DIA, registrar, virarDia, anotar, pct, pendentes, hoje, total };
})();
