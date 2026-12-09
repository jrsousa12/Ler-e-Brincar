// Regras da brincadeira "Pontuação" (EF02LP09): frase sem o sinal do fim; ouvir (a voz lê com a entonação) e escolher . ? ou !
// Sem tela: testado em testes/t_pontuacao.js.
// Nível 1: ponto ou interrogação · 2: ponto ou exclamação · 3: os três sinais.
LB.pontuacaoRegras = (function () {
  'use strict';
  const embaralhar = lista => LB.rodada.embaralhar(lista);
  const POR_RODADA = 5;

  // Nome e para que serve cada sinal (dito depois do acerto e do erro).
  const SINAIS = {
    '.': { nome: 'ponto final', serve: 'O ponto final termina a frase que conta alguma coisa.' },
    '?': { nome: 'ponto de interrogação', serve: 'O ponto de interrogação é para fazer uma pergunta.' },
    '!': { nome: 'ponto de exclamação', serve: 'O ponto de exclamação mostra emoção: alegria, susto, surpresa ou um aviso.' }
  };

  // [frase com o sinal, emoji]
  const FRASES = [
    ['O gato dormiu no sofá.', '🐱'], ['Eu gosto de banana.', '🍌'], ['A escola fica perto de casa.', '🏫'], ['Hoje está chovendo.', '🌧️'],
    ['Meu irmão tem sete anos.', '👦'], ['A vovó fez pão.', '🍞'], ['O cachorro late para o carteiro.', '🐶'], ['Nós fomos à praia.', '🏖️'],
    ['A lua apareceu no céu.', '🌙'], ['O sorvete é de morango.', '🍦'], ['Ana desenhou uma flor.', '🌸'], ['O ônibus chegou atrasado.', '🚌'],
    ['Quem comeu o bolo?', '🍰'], ['Onde está o meu sapato?', '👟'], ['Que horas são?', '🕐'], ['Você quer brincar comigo?', '🧸'],
    ['Como é o seu nome?', '🙋'], ['Quando vamos ao parque?', '🌳'], ['Qual é a sua cor favorita?', '🎨'], ['Por que o céu é azul?', '🌤️'],
    ['Você viu o meu gato?', '🐈'], ['Quantos anos você tem?', '🎈'], ['Posso beber água?', '💧'], ['Onde mora o passarinho?', '🐦'],
    ['Que susto!', '😱'], ['Oba, hoje tem festa!', '🎉'], ['Cuidado com o fogo!', '🔥'], ['Que bolo delicioso!', '🎂'],
    ['Socorro!', '🆘'], ['Parabéns pra você!', '🥳'], ['Uau, que lindo!', '🌈'], ['Viva, ganhamos o jogo!', '🏆'],
    ['Que dia lindo!', '☀️'], ['Corra, o ônibus vai sair!', '🏃'], ['Que medo!', '👻'], ['Ai, que dor!', '🤕']
  ].map(([frase, emoji]) => ({ frase, emoji, texto: frase.slice(0, -1), certa: frase.slice(-1) }));

  const OPCOES = { 1: ['.', '?'], 2: ['.', '!'], 3: ['.', '?', '!'] };

  function desafio(f, nivel) {
    return { ...f, nivel, enunciado: f.texto, opcoes: [...OPCOES[nivel]], nome: SINAIS[f.certa].nome, serve: SINAIS[f.certa].serve,
      fala: f.frase };
  }

  // Rodada de 5 frases sem repetir, nos níveis dados (js/nivel.js); sem níveis: 1, 2, 3, 3, 3.
  // Cada nível só sorteia frases cujo sinal está entre as opções; o nível 3 mistura os três.
  function sortearRodada(niveis = [1, 2, 3, 3, 3]) {
    const usadas = new Set();
    return niveis.map(n => {
      const f = embaralhar(FRASES.filter(x => OPCOES[n].includes(x.certa) && !usadas.has(x.frase)))[0];
      usadas.add(f.frase);
      return desafio(f, n);
    });
  }

  return { sortearRodada, desafio, FRASES, SINAIS, OPCOES, POR_RODADA };
})();
