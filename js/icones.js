// Figuras e ícones de UI em SVG (arquivos em icones/figuras e icones/ui): LB.icones.figura(emoji, tam) e LB.icones.texto(str, tam).
// Emoji sem arquivo vira desenho de js/figuras.js; sem nenhum dos dois, fica o próprio emoji.
LB.icones = (function () {
  'use strict';
  const ARQUIVO = {
    '🍎': 'icones/figuras/maca.svg', '🍌': 'icones/figuras/banana.svg', '🍇': 'icones/figuras/uva.svg', '🍉': 'icones/figuras/melancia.svg',
    '🍓': 'icones/figuras/morango.svg', '🍍': 'icones/figuras/abacaxi.svg', '🍒': 'icones/figuras/cereja.svg', '🥕': 'icones/figuras/cenoura.svg',
    '🍞': 'icones/figuras/pao.svg', '🍦': 'icones/figuras/sorvete.svg', '🍪': 'icones/figuras/biscoito.svg', '🍫': 'icones/figuras/chocolate.svg',
    '🍬': 'icones/figuras/bala.svg', '🥛': 'icones/figuras/leite.svg', '🧁': 'icones/figuras/bolinho.svg', '🧃': 'icones/figuras/suco.svg',
    '🧢': 'icones/figuras/bone.svg', '🎀': 'icones/figuras/gravatinha.svg', '🕶': 'icones/figuras/oculos-escuros.svg', '👒': 'icones/figuras/chapeu-palha.svg',
    '🧣': 'icones/figuras/cachecol.svg', '👓': 'icones/figuras/oculos-redondos.svg', '🧦': 'icones/figuras/meia.svg', '👟': 'icones/figuras/tenis.svg',
    '🧤': 'icones/figuras/luva.svg', '⚽': 'icones/figuras/bola.svg', '🧸': 'icones/figuras/ursinho.svg', '🚗': 'icones/figuras/carrinho.svg',
    '🪁': 'icones/figuras/pipa.svg', '🎈': 'icones/figuras/balao.svg', '🌸': 'icones/figuras/flor-rosa.svg', '🌷': 'icones/figuras/tulipa.svg',
    '🌹': 'icones/figuras/rosa.svg', '🌻': 'icones/figuras/girassol.svg', '🌼': 'icones/figuras/margarida.svg', '🐞': 'icones/figuras/joaninha.svg',
    '🐟': 'icones/figuras/peixe.svg', '🐰': 'icones/figuras/coelho-bicho.svg', '🐱': 'icones/figuras/gato.svg', '🐶': 'icones/figuras/cachorro.svg',
    '🧒': 'icones/figuras/crianca.svg', '✏': 'icones/ui/ditado.svg', '📒': 'icones/ui/caderno.svg', '👑': 'icones/ui/coroa.svg', '🏅': 'icones/ui/medalha.svg',
    '☁': 'icones/figuras/nuvem.svg', '⛰': 'icones/figuras/montanha.svg', '⛱': 'icones/figuras/guarda-sol.svg', '❄': 'icones/figuras/floco.svg',
    '🌲': 'icones/figuras/pinheiro.svg', '🌳': 'icones/figuras/arvore.svg', '🌴': 'icones/figuras/palmeira.svg', '🌽': 'icones/figuras/milho.svg',
    '🍄': 'icones/figuras/cogumelo.svg', '🏖': 'icones/figuras/praia.svg', '🏞': 'icones/figuras/rio.svg', '🐄': 'icones/figuras/vaca.svg',
    '🐔': 'icones/figuras/galinha.svg', '🐚': 'icones/figuras/concha.svg', '🐸': 'icones/figuras/sapo.svg', '🦀': 'icones/figuras/caranguejo.svg',
    '🦅': 'icones/figuras/aguia.svg', '🦆': 'icones/figuras/pato.svg', '🦋': 'icones/figuras/borboleta.svg', '🪷': 'icones/figuras/lotus.svg',
    '⚖': 'icones/figuras/balanca.svg', '✂': 'icones/figuras/tesoura.svg', '✖': 'icones/figuras/multiplicacao.svg', '➗': 'icones/figuras/divisao.svg',
    '🎩': 'icones/figuras/cartola.svg', '🎲': 'icones/figuras/dado.svg', '🏃': 'icones/figuras/corredor.svg', '🐾': 'icones/figuras/patinhas.svg',
    '👏': 'icones/figuras/palmas.svg', '💯': 'icones/figuras/cem.svg', '🕵': 'icones/figuras/detetive.svg', '🥧': 'icones/figuras/torta.svg',
    '🦊': 'icones/figuras/raposa.svg', '🦙': 'icones/figuras/lhama.svg', '🪙': 'icones/figuras/moeda.svg', '〰': 'icones/figuras/onda.svg',
    '📢': 'icones/figuras/megafone.svg', '🌠': 'icones/figuras/estrela-cadente.svg',
    '🌈': 'icones/ui/arcoiris.svg', '🎁': 'icones/ui/presente.svg', '⭐': 'icones/ui/estrela.svg', '🧩': 'icones/ui/silabas.svg',
    '📖': 'icones/ui/historias.svg', '📚': 'icones/ui/historias.svg', '📝': 'icones/ui/questoes.svg', '❗': 'icones/ui/pontuacao.svg',
    '🔁': 'icones/ui/caderno.svg', '🎵': 'icones/ui/rimas.svg', '💡': 'icones/ui/dica.svg', '💬': 'icones/ui/frase.svg',
    '🔤': 'icones/ui/letrafalta.svg', '🍕': 'icones/ui/metade.svg', '➕': 'icones/ui/contas.svg', '🛒': 'icones/ui/mercado.svg',
    '🔍': 'icones/ui/lupa.svg', '🔈': 'icones/ui/som.svg', '📅': 'icones/ui/calendario.svg', '🧱': 'icones/ui/dourado.svg', '🧮': 'icones/ui/matematica.svg',
    '☕': 'icones/figuras/cafe.svg', '♻': 'icones/figuras/reciclagem.svg', '⛅': 'icones/figuras/nuvem-sol.svg', '🌤': 'icones/figuras/sol-nuvem.svg',
    '🌧': 'icones/figuras/chuva.svg', '🌊': 'icones/figuras/mar.svg', '🌾': 'icones/figuras/trigo.svg', '🌿': 'icones/figuras/folha.svg',
    '🍀': 'icones/figuras/trevo.svg', '🪐': 'icones/figuras/planeta.svg', '🪴': 'icones/figuras/vaso-planta.svg', '🍊': 'icones/figuras/laranja.svg',
    '🍯': 'icones/figuras/mel.svg', '🎂': 'icones/figuras/bolo.svg', '🥖': 'icones/figuras/pao-baguete.svg', '🥬': 'icones/figuras/alface.svg',
    '✉': 'icones/figuras/carta.svg', '❤': 'icones/figuras/coracao.svg', '🎒': 'icones/figuras/mochila.svg', '🎪': 'icones/figuras/circo.svg',
    '🎭': 'icones/figuras/teatro.svg', '🎯': 'icones/figuras/alvo.svg', '🎸': 'icones/figuras/violao.svg', '🏠': 'icones/figuras/casa.svg',
    '🏡': 'icones/figuras/casinha-jardim.svg', '🏰': 'icones/figuras/castelo.svg', '🕯': 'icones/figuras/vela.svg', '🫖': 'icones/figuras/bule.svg',
    '🧺': 'icones/figuras/cesta.svg', '🪄': 'icones/figuras/varinha.svg', '📓': 'icones/figuras/caderno-preto.svg', '💵': 'icones/figuras/dinheiro.svg',
    '🔧': 'icones/figuras/chave-inglesa.svg', '🔬': 'icones/figuras/microscopio.svg', '⛵': 'icones/figuras/barco.svg', '🚂': 'icones/figuras/trem-locomotiva.svg',
    '🚒': 'icones/figuras/caminhao-bombeiro.svg', '🚜': 'icones/figuras/trator.svg', '🚲': 'icones/figuras/bicicleta.svg', '🛴': 'icones/figuras/patinete.svg',
    '🤖': 'icones/figuras/robo.svg', '👻': 'icones/figuras/fantasma.svg', '☠': 'icones/figuras/caveira.svg', '🏴': 'icones/figuras/bandeira-pirata.svg',
    '🚩': 'icones/figuras/bandeira-triangulo.svg', '🌟': 'icones/figuras/estrela-brilhante.svg', '🐉': 'icones/figuras/dragao.svg', '🦕': 'icones/figuras/dinossauro.svg',
    '🦖': 'icones/figuras/trex.svg', '🐒': 'icones/figuras/macaco.svg', '🐘': 'icones/figuras/elefante.svg', '🐙': 'icones/figuras/polvo.svg',
    '🐛': 'icones/figuras/lagarta.svg', '🐜': 'icones/figuras/formiga.svg', '🐝': 'icones/figuras/abelha.svg', '🐠': 'icones/figuras/peixe-tropical.svg',
    '🐢': 'icones/figuras/tartaruga-bicho.svg', '🐦': 'icones/figuras/passaro.svg', '🐧': 'icones/figuras/pinguim.svg', '🐬': 'icones/figuras/golfinho.svg',
    '🐳': 'icones/figuras/baleia.svg', '🐷': 'icones/figuras/porco.svg', '🐺': 'icones/figuras/lobo.svg', '🐻': 'icones/figuras/urso.svg',
    '🐼': 'icones/figuras/panda.svg', '🐿': 'icones/figuras/esquilo.svg', '🦁': 'icones/figuras/leao.svg', '🦒': 'icones/figuras/girafa.svg',
    '🦔': 'icones/figuras/ourico.svg', '🦢': 'icones/figuras/cisne.svg', '🦥': 'icones/figuras/preguica.svg', '🦩': 'icones/figuras/flamingo.svg',
    '🙈': 'icones/figuras/macaco-olhos.svg',
    '☀': 'icones/ui/sol.svg', '🌙': 'icones/ui/lua.svg', '🚀': 'icones/ui/foguete.svg', '🛰': 'icones/ui/satelite.svg',
    '🦉': 'icones/ui/coruja.svg', '✨': 'icones/ui/brilho.svg', '🌱': 'icones/ui/broto.svg',
  };
  const renderArquivo = (arq, tam) => '<img class="ui-icone" src="' + arq + '" width="' + (tam || 28) + '" height="' + (tam || 28) + '" alt="">';

  return {
    figura(emoji, tam) {
      const norm = String(emoji || '').replace(/\uFE0F/g, '');
      const arq = ARQUIVO[emoji] || ARQUIVO[norm];
      if (arq) return renderArquivo(arq, tam);
      return LB.figuras.tem(emoji) ? LB.figuras.svg(emoji, tam) : emoji;
    },
    texto(str, tam) {
      const limpo = String(str || '').replace(/\uFE0F/g, '');
      if (ARQUIVO[limpo]) return renderArquivo(ARQUIVO[limpo], tam);
      const partes = limpo.match(/[\s\S](?:\u200D[\s\S])*/gu) || [];
      if (partes.some(x => ARQUIVO[x])) {
        return partes.map(x => ARQUIVO[x] ? renderArquivo(ARQUIVO[x], tam) : LB.figuras.texto(x, tam)).join('');
      }
      return LB.figuras.texto(str, tam);
    }
  };
})();
