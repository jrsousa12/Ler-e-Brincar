// Elogios do acerto: palavras e frases curtas sorteadas, sem repetir as últimas (pedido do dono, 10/12:
// "Isso!" sempre ficava enfadonho). Uso: LB.elogio() → 'Mandou bem!'.
// Chamadas seguidas no mesmo instante (texto na tela + fala) recebem o mesmo elogio.
// Teste: testes/t_elogios.js
(function () {
  'use strict';
  const LISTA = [
    'Isso!', 'Muito bem!', 'Acertou!', 'Mandou bem!', 'Boa!', 'Show!', 'Demais!', 'Perfeito!', 'Uau!',
    'Excelente!', 'Arrasou!', 'Incrível!', 'Certinho!', 'Que legal!', 'Fantástico!', 'Maravilha!',
    'Você é fera!', 'Que cabecinha boa!', 'Você pensou direitinho!', 'Continue assim!',
    'Você está aprendendo muito!', 'A capivara ficou feliz!', 'Acertou em cheio!', 'Você está ficando craque!',
    'Assim que se faz!', 'Você conseguiu!', 'Que orgulho de você!', 'Você é demais!', 'Olha só, acertou!',
    'Bateu um bolão!'
  ];
  const SEM_REPETIR = 10;   // as últimas 10 não voltam
  const MESMO_INSTANTE = 400; // ms
  const ultimos = [];
  let atual = '', quando = 0;

  function elogio() {
    const agora = Date.now();
    if (atual && agora - quando < MESMO_INSTANTE) return atual;
    const livres = LISTA.filter(e => !ultimos.includes(e));
    atual = livres[Math.floor(Math.random() * livres.length)];
    ultimos.push(atual);
    if (ultimos.length > SEM_REPETIR) ultimos.shift();
    quando = agora;
    return atual;
  }
  elogio.LISTA = LISTA;
  LB.elogio = elogio;
})();
