// Sequência de dias (Fase 14, etapa 12): regras puras, sem tela. Cartão no Início (js/telas/sequencia.js).
// Usa ctx.diasMissao (datas 'AAAA-MM-DD' com missão completa). Sem castigo: dia que faltou fica só clarinho,
// o recorde nunca se perde e a frase sempre convida, nunca cobra.
// Teste: testes/t_sequencia.js
LB.sequencia = (function () {
  'use strict';
  const LETRAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const dataDe = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  // Os últimos 7 dias, terminando hoje
  function semana(dias, hoje) {
    const feitos = new Set(dias || []);
    return Array.from({ length: 7 }, (_, k) => {
      const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - (6 - k));
      const data = dataDe(d);
      return { data, letra: LETRAS[d.getDay()], nome: NOMES[d.getDay()], feito: feitos.has(data), hoje: k === 6 };
    });
  }

  // Maior sequência de dias seguidos que já aconteceu
  function recorde(dias) {
    const lista = [...new Set(dias || [])].sort();
    let maior = 0, atual = 0, antes = null;
    for (const data of lista) {
      const [a, m, d] = data.split('-').map(Number);
      const ontem = dataDe(new Date(a, m - 1, d - 1));
      atual = antes === ontem ? atual + 1 : 1;
      maior = Math.max(maior, atual);
      antes = data;
    }
    return maior;
  }

  function frase(seguidos, feitoHoje, rec) {
    if (feitoHoje) return 'Foguinho de hoje aceso! Volte amanhã para somar mais um.';
    if (seguidos > 0) return 'Faça a missão de hoje para chegar a ' + (seguidos + 1) + ' dias!';
    if (rec > 0) return 'Que bom te ver! Cada missão acende um foguinho novo.';
    return 'Complete a missão de hoje e acenda o primeiro foguinho!';
  }

  return { semana, recorde, frase, dataDe };
})();
