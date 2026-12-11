// Sorteio equilibrado da posição da resposta certa: em vez de deixar só o acaso decidir (que pode jogar a certa
// várias vezes no mesmo botão), escolhe sempre o lugar MENOS usado até agora e nunca repete o mesmo lugar em seguida.
// As outras opções continuam embaralhadas. Usado em js/sorteio.js (Questões e Contas) e em js/rodada.js (jogos).
// Teste: testes/t_equilibrio.js
LB.equilibrio = (function () {
  'use strict';
  const usos = {};      // por número de opções: quantas vezes a certa caiu em cada lugar
  const ultimo = {};    // por número de opções: o último lugar usado

  const embaralhar = (lista, aleatorio) => {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(aleatorio() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Lugar (0 a n-1) onde a certa deve cair agora.
  function lugar(n, aleatorio) {
    aleatorio = aleatorio || Math.random;
    const cont = usos[n] || (usos[n] = Array(n).fill(0));
    const menor = Math.min(...cont);
    let candidatos = cont.map((c, i) => i).filter(i => cont[i] === menor && (n < 3 || i !== ultimo[n]));
    if (!candidatos.length) candidatos = cont.map((c, i) => i).filter(i => cont[i] === menor);
    const escolhido = candidatos[Math.floor(aleatorio() * candidatos.length)];
    cont[escolhido] += 1;
    ultimo[n] = escolhido;
    return escolhido;
  }

  // Devolve uma CÓPIA da lista com a certa (posição `indiceCerta`) no lugar equilibrado e as outras embaralhadas.
  function colocar(lista, indiceCerta, aleatorio) {
    aleatorio = aleatorio || Math.random;
    if (lista.length < 2 || indiceCerta < 0 || indiceCerta >= lista.length) return lista.slice();
    const outras = embaralhar(lista.filter((_, i) => i !== indiceCerta), aleatorio);
    outras.splice(lugar(lista.length, aleatorio), 0, lista[indiceCerta]);
    return outras;
  }

  function zerar() { Object.keys(usos).forEach(k => delete usos[k]); Object.keys(ultimo).forEach(k => delete ultimo[k]); }

  return { lugar, colocar, zerar };
})();
