// Textos extras do pedido do "ampliar" (build/ampliar.js): só questões de escolha e a dificuldade por nível.
// Onda difícil (onda --dificil, 10/12): cada questão traz o próprio "nivel" (2 ou 3), e o importar respeita esse nível.
'use strict';

// Tema sem regra para contas (a BNCC põe a conta noutro tema): pede só questões de escolha (tipo 2)
const LINHA_CONTA = '- Use problemas com conta (tipo 1) sempre que der; o tipo 2 só para o que não é uma conta só.';
function soEscolha(texto, t) {
  const aviso = '- Neste lote use SOMENTE questões de escolha (tipo 2), nenhuma do tipo 1 (conta): ' +
    'uma conta seria posta pelo programa em outro tema. Em toda questão: "bncc": "' + t.bncc + '", 3 opções e "tiposErradas".\n' +
    '- Não escreva os sinais ÷ e ×, nem as palavras reais, moeda, dinheiro, troco, dividir e repartir, nem "cada ... tem" ' +
    '(o programa leria como outro tema). Use "grupos de", "vezes", "fileiras", "pacotes".';
  return texto.includes(LINHA_CONTA) ? texto.replace(LINHA_CONTA, aviso) : texto + '\n' + aviso;
}

// Como é cada nível, por tipo de tema (sempre dentro do que a BNCC pede para a série)
const NIVEIS = {
  leitura: {
    2: 'nível 2 (médio): texto de 3 ou 4 frases; a resposta junta duas informações do texto',
    3: 'nível 3 (mais difícil): texto de 4 ou 5 frases; a resposta pede entender o que não está escrito com todas as letras, e as erradas parecem certas à primeira vista'
  },
  lingua: {
    2: 'nível 2 (médio): palavras de 3 sílabas ou com encontro de consoantes (BR, CL, PR) e dígrafos (LH, NH, CH); a pergunta pode trazer uma frase curta',
    3: 'nível 3 (mais difícil): palavras maiores (3 ou 4 sílabas) dentro de uma frase; as erradas trocam letras ou sons que a criança confunde (S/Z, C/Ç, M/N, R/RR, L/U), sem pegadinha de regra que a série não estudou'
  },
  mat: {
    2: 'nível 2 (médio): números até 50 no 2º ano e até 500 no 3º ano; uma etapa só',
    3: 'nível 3 (mais difícil): números maiores dentro do ano (até 100 no 2º ano, até 1000 no 3º ano), ou problema de duas etapas curtas, ou comparar e completar quanto falta'
  }
};

// Quantas de cada nível pedir: equilibra o tema (o nível com menos questões recebe mais)
function divisao(qtd, jaTem) {
  const n2 = jaTem[2] || 0, n3 = jaTem[3] || 0;
  const parte3 = n2 > n3 + 20 ? 0.7 : 0.5;
  const tres = Math.round(qtd * parte3);
  return { 2: qtd - tres, 3: tres };
}

// Texto da dificuldade (troca a "Misture: ..." da onda normal) e a linha que pede o campo "nivel"
function dificuldade(t, qtd, jaTem) {
  const d = divisao(qtd, jaTem);
  const tipo = t.tipo === 'mat' ? 'mat' : t.roteiro === 'lingua' ? 'lingua' : 'leitura';
  return {
    texto: 'Faça questões MAIS DIFÍCEIS que as que já existem (as fáceis já estão no app): umas ' + d[2] + ' de ' +
      NIVEIS[tipo][2] + '; e umas ' + d[3] + ' de ' + NIVEIS[tipo][3] + '.',
    campo: 'Em TODA questão, acrescente o campo "nivel": 2 ou "nivel": 3 (número), conforme a dificuldade dela.'
  };
}

// Nível de um item da resposta: o "nivel" dele (1 a 3), se válido; senão, o padrão
const nivelDoItem = (item, padrao) => ([1, 2, 3].includes(+item.nivel) ? +item.nivel : padrao);

module.exports = { LINHA_CONTA, soEscolha, dificuldade, divisao, nivelDoItem, NIVEIS };
