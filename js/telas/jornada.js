// Tela "Minha jornada" (em Prêmios): a capivara anda pela trilha conforme ganha estrelas (regras em js/jornada.js).
// Ao abrir, a capivara sai da última casinha que a criança viu e anda até a de agora.
// A última casinha vista fica só neste aparelho (localStorage): é só para a animação.
// Teste: testes/t_jornada.js
LB.usarJornada = function (ctx) {
  'use strict';
  const { ref, computed, watch, reactive } = Vue;
  const J = LB.jornada;
  const CHAVE = 'lb-jornada-vista';

  const pos = computed(() => J.posicao(ctx.estrelas.value));
  const casaCapivara = ref(0);   // casinha onde a capivara aparece agora (anda até pos.casa)

  const lerVista = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || null; } catch (e) { return null; } };
  const guardarVista = (v) => { try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) { /* sem guardar: só perde a animação */ } };

  function chegar() {
    const { trecho, casa } = pos.value;
    const vista = lerVista();
    // Mesmo trecho: sai da casinha vista; trecho novo: sai do começo
    casaCapivara.value = vista && vista.trecho === trecho ? Math.min(vista.casa, casa) : (vista ? 0 : casa);
    guardarVista({ trecho, casa });
    if (casaCapivara.value !== casa) setTimeout(() => { casaCapivara.value = casa; }, 450);
    const p = pos.value;
    ctx.falarSozinho(p.casa === J.CASAS - 1
      ? 'Faltam ' + p.faltamPresente + ' estrelas para o presente!'
      : 'Faltam ' + p.faltamCasa + ' estrelas para a próxima casinha.');
  }
  watch(() => ctx.tela.value, t => { if (t === 'jornada') chegar(); });

  // Casinhas (0 a 9) e o presente (10), cada uma com seu estado
  const casas = computed(() => J.PONTOS.map((pt, i) => ({
    ...pt, i, presente: i === J.CASAS,
    estado: i < pos.value.casa ? 'feita' : i === pos.value.casa ? 'aqui' : 'falta'
  })));
  const trilha = J.PONTOS.map(pt => pt.x + ',' + pt.y).join(' ');
  const capivaraEm = computed(() => J.PONTOS[casaCapivara.value]);
  // Enfeites da paisagem nos cantos livres da trilha
  const LUGARES = [[6, 80], [90, 72], [8, 48], [92, 40], [10, 16], [88, 10]];
  const enfeites = computed(() => LUGARES.map(([x, y], k) =>
    ({ x, y, emoji: pos.value.paisagem.enfeites[k % pos.value.paisagem.enfeites.length] })));
  const paisagensDaVolta = computed(() => J.PAISAGENS.map((p, k) => {
    const atual = pos.value.trecho % J.PAISAGENS.length;
    return { ...p, feita: k < atual, atual: k === atual };
  }));

  return {
    jornada: reactive({ pos, casas, trilha, capivaraEm, enfeites, paisagensDaVolta, POR_CASA: J.POR_CASA })
  };
};
