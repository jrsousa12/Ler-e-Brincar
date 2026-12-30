// Guarda o app no aparelho para funcionar sem internet.
// Ao mudar qualquer arquivo da lista, aumente VERSAO (o teste testes/t_offline.js confere a lista).
'use strict';
const VERSAO = 'lb-v239';
const ARQUIVOS = [
  './', 'index.html', 'manifest.json',
  'css/fontes.css', 'css/base.css', 'css/pecas/cabecalho.css', 'css/pecas/botoes.css', 'css/pecas/cartao.css', 'css/pecas/opcao.css', 'css/pecas/etiquetas.css', 'css/pecas/janelas.css', 'css/pecas/mascote.css', 'css/pecas/progresso.css', 'css/telas/inicio.css', 'css/telas/missao.css', 'css/telas/historias.css', 'css/telas/listas.css', 'css/telas/colorir.css', 'css/telas/selos.css', 'css/telas/jornada.css', 'css/telas/album.css', 'css/telas/cuidar.css', 'css/telas/responsavel.css', 'css/telas/silabas.css', 'css/telas/memoria.css', 'css/telas/somfigura.css', 'css/telas/mercado.css', 'css/telas/trem.css', 'css/telas/ordem.css', 'css/telas/pacote.css', 'css/telas/relogio.css', 'css/telas/regua.css', 'css/telas/formas.css', 'css/telas/grafico.css', 'css/telas/ditado.css', 'css/telas/letrafalta.css', 'css/telas/ortografia.css', 'css/telas/frase.css', 'css/telas/rimas.css', 'css/telas/pontuacao.css', 'css/telas/dourado.css', 'css/telas/metade.css', 'css/telas/reta.css', 'css/telas/parimpar.css', 'css/tema-creme.css', 'css/tema-clau.css', 'css/escuro.css', 'css/impressao.css', 'css/tablet.css', 'css/movimento.css',
  'vendor/vue.global.prod.js', 'vendor/dexie.min.js',
  'conteudo/historias.js', 'conteudo/lp.js', 'conteudo/mat.js', 'conteudo/colorir.js', 'conteudo/silabas.js', 'conteudo/mercado.js', 'conteudo/ordem.js', 'conteudo/listas.js',
  'js/avisoerro.js', 'js/respostas.js', 'js/equilibrio.js', 'js/metajogo.js', 'js/sorteio.js', 'js/banco.js', 'js/registrar-sw.js',
  'js/backup.js', 'js/voz.js', 'js/escritacerta.js', 'js/elogios.js', 'js/festa.js', 'js/tentativas.js', 'js/evolucao.js', 'js/resumosemana.js', 'js/impressao.js', 'js/nomeshab.js', 'js/nivel.js', 'js/caderno.js', 'js/pergunta.js', 'js/missao.js', 'js/capivara-pelo.js', 'js/capivara-patas.js', 'js/capivara-rosto.js', 'js/capivara-roupas.js', 'js/capivara.js', 'js/mascote.js', 'js/svg-defs.js', 'js/icones.js', 'js/figuras.js', 'js/figuras-moldes.js', 'js/figuras-natureza.js', 'js/figuras-comidas.js', 'js/figuras-animais.js', 'js/figuras-objetos.js', 'js/figuras-pessoas.js', 'js/figuras-extras.js', 'js/rodada.js', 'js/rolagem.js', 'js/voltar.js', 'js/ondeparou.js', 'js/jornada.js', 'js/telas/jornada.js', 'js/moldes/jornada.js', 'js/cuidar.js', 'js/telas/cuidar.js', 'js/moldes/cuidar.js', 'js/album.js', 'js/telas/album.js', 'js/moldes/album.js', 'js/sequencia.js', 'js/telas/sequencia.js',
  'js/telas/responsavel.js', 'js/moldes/missao.js', 'js/moldes/responsavel.js',
  'js/telas/historias.js', 'js/telas/atividades.js', 'js/telas/materias.js', 'js/telas/topo.js', 'js/telas/colorir.js', 'js/telas/silabas.js', 'js/moldes/abas.js', 'js/moldes/silabas.js',
  'js/telas/memoria.js', 'js/telas/somfigura.js', 'js/moldes/memoria.js', 'js/moldes/somfigura.js', 'js/mercadoregras.js', 'js/telas/mercado.js', 'js/moldes/mercado.js', 'js/tremregras.js', 'js/telas/trem.js', 'js/moldes/trem.js',
  'js/ordemregras.js', 'js/telas/ordem.js', 'js/moldes/ordem.js',
  'js/pacoteregras.js', 'js/telas/pacote.js', 'js/moldes/pacote.js',
  'js/relogioregras.js', 'js/relogiodesenho.js', 'js/telas/relogio.js', 'js/moldes/relogio.js',
  'js/reguaregras.js', 'js/reguadesenho.js', 'js/telas/regua.js', 'js/moldes/regua.js',
  'js/formasregras.js', 'js/formasdesenho.js', 'js/telas/formas.js', 'js/moldes/formas.js',
  'js/graficoregras.js', 'js/graficodesenho.js', 'js/telas/grafico.js', 'js/moldes/grafico.js',
  'js/ditadoregras.js', 'js/telas/ditado.js', 'js/moldes/ditado.js',
  'js/letrafaltaregras.js', 'js/telas/letrafalta.js', 'js/moldes/letrafalta.js',
  'js/ortografiaregras.js', 'js/telas/ortografia.js', 'js/moldes/ortografia.js',
  'js/fraseregras.js', 'js/telas/frase.js', 'js/moldes/frase.js',
  'js/rimasregras.js', 'js/telas/rimas.js', 'js/moldes/rimas.js',
  'js/pontuacaoregras.js', 'js/telas/pontuacao.js', 'js/moldes/pontuacao.js',
  'js/douradoregras.js', 'js/telas/dourado.js', 'js/moldes/dourado.js',
  'js/metadedesenho.js', 'js/metaderegras.js', 'js/telas/metade.js', 'js/moldes/metade.js',
  'js/retaregras.js', 'js/telas/reta.js', 'js/moldes/reta.js',
  'js/parimparregras.js', 'js/telas/parimpar.js', 'js/moldes/parimpar.js',
  'js/telas/selos.js', 'js/telas/selonovo.js', 'js/telas/ajustes.js', 'js/telas/confirmar.js', 'js/telas/backup.js', 'js/telas/aparelho.js', 'js/app.js',
  'js/moldes/cabecalho.js', 'js/moldes/inicio.js', 'js/moldes/materias.js', 'js/moldes/historias.js', 'js/moldes/atividades.js', 'js/moldes/colorir.js', 'js/moldes/selos.js', 'js/moldes/ajustes.js', 'js/moldes/portao.js',
  'js/moldes/navegacao.js', 'js/moldes/confirmar.js', 'js/moldes/selonovo.js', 'js/moldes/backup.js', 'js/moldes/versao.js',
  'icones/ui/album.svg', 'icones/ui/alerta.svg', 'icones/ui/arcoiris.svg', 'icones/ui/brilho.svg', 'icones/ui/broto.svg', 'icones/ui/bussola.svg',
  'icones/ui/cadeado.svg', 'icones/ui/caderno.svg', 'icones/ui/calendario.svg', 'icones/ui/celular.svg', 'icones/ui/claro-escuro.svg', 'icones/ui/coelho.svg',
  'icones/ui/colorir.svg', 'icones/ui/contas.svg', 'icones/ui/coroa.svg', 'icones/ui/correto.svg', 'icones/ui/coruja.svg', 'icones/ui/creme.svg',
  'icones/ui/cuidar.svg', 'icones/ui/dica.svg', 'icones/ui/disquete.svg', 'icones/ui/ditado.svg', 'icones/ui/dourado.svg', 'icones/ui/escada.svg',
  'icones/ui/estrela.svg', 'icones/ui/festa.svg', 'icones/ui/fogo.svg', 'icones/ui/foguete.svg', 'icones/ui/formas.svg', 'icones/ui/frase.svg',
  'icones/ui/grafico.svg', 'icones/ui/historias.svg', 'icones/ui/impar.svg', 'icones/ui/impressora.svg', 'icones/ui/jornada.svg', 'icones/ui/letrafalta.svg',
  'icones/ui/lua.svg', 'icones/ui/lupa.svg', 'icones/ui/matematica.svg', 'icones/ui/medalha.svg', 'icones/ui/memoria.svg', 'icones/ui/mercado.svg',
  'icones/ui/metade.svg', 'icones/ui/missao.svg', 'icones/ui/nav-ajustes.svg', 'icones/ui/nav-brincar.svg', 'icones/ui/nav-inicio.svg', 'icones/ui/nav-premios.svg',
  'icones/ui/ordem.svg', 'icones/ui/ortografia.svg', 'icones/ui/pacote.svg', 'icones/ui/par.svg', 'icones/ui/parimpar.svg', 'icones/ui/pontuacao.svg',
  'icones/ui/portugues.svg', 'icones/ui/premios.svg', 'icones/ui/presente.svg', 'icones/ui/questoes.svg', 'icones/ui/recomecar.svg', 'icones/ui/regua.svg',
  'icones/ui/relogio.svg', 'icones/ui/reta.svg', 'icones/ui/rimas.svg', 'icones/ui/satelite.svg', 'icones/ui/silabas.svg', 'icones/ui/sol.svg',
  'icones/ui/som-figura.svg', 'icones/ui/som.svg', 'icones/ui/tartaruga.svg', 'icones/ui/tela-cheia.svg', 'icones/ui/trem.svg', 'icones/ui/vassoura.svg',
  'icones/ui/vibrar.svg', 'icones/ui/zen.svg',
  'icones/figuras/abacaxi.svg', 'icones/figuras/abelha.svg', 'icones/figuras/aguia.svg', 'icones/figuras/alface.svg', 'icones/figuras/alvo.svg', 'icones/figuras/arvore.svg',
  'icones/figuras/bala.svg', 'icones/figuras/balanca.svg', 'icones/figuras/balao.svg', 'icones/figuras/baleia.svg', 'icones/figuras/banana.svg', 'icones/figuras/bandeira-pirata.svg',
  'icones/figuras/bandeira-triangulo.svg', 'icones/figuras/barco.svg', 'icones/figuras/bicicleta.svg', 'icones/figuras/biscoito.svg', 'icones/figuras/bola.svg', 'icones/figuras/bolinho.svg',
  'icones/figuras/bolo.svg', 'icones/figuras/bone.svg', 'icones/figuras/borboleta.svg', 'icones/figuras/bule.svg', 'icones/figuras/cachecol.svg', 'icones/figuras/cachorro.svg',
  'icones/figuras/caderno-preto.svg', 'icones/figuras/cafe.svg', 'icones/figuras/caminhao-bombeiro.svg', 'icones/figuras/caranguejo.svg', 'icones/figuras/carrinho.svg', 'icones/figuras/carta.svg',
  'icones/figuras/cartola.svg', 'icones/figuras/casa.svg', 'icones/figuras/casinha-jardim.svg', 'icones/figuras/castelo.svg', 'icones/figuras/caveira.svg', 'icones/figuras/cem.svg',
  'icones/figuras/cenoura.svg', 'icones/figuras/cereja.svg', 'icones/figuras/cesta.svg', 'icones/figuras/chapeu-palha.svg', 'icones/figuras/chave-inglesa.svg', 'icones/figuras/chocolate.svg',
  'icones/figuras/chuva.svg', 'icones/figuras/circo.svg', 'icones/figuras/cisne.svg', 'icones/figuras/coelho-bicho.svg', 'icones/figuras/cogumelo.svg', 'icones/figuras/concha.svg',
  'icones/figuras/coracao.svg', 'icones/figuras/corredor.svg', 'icones/figuras/crianca.svg', 'icones/figuras/dado.svg', 'icones/figuras/detetive.svg', 'icones/figuras/dinheiro.svg',
  'icones/figuras/dinossauro.svg', 'icones/figuras/divisao.svg', 'icones/figuras/dragao.svg', 'icones/figuras/elefante.svg', 'icones/figuras/esquilo.svg', 'icones/figuras/estrela-brilhante.svg',
  'icones/figuras/estrela-cadente.svg', 'icones/figuras/fantasma.svg', 'icones/figuras/flamingo.svg', 'icones/figuras/floco.svg', 'icones/figuras/flor-rosa.svg', 'icones/figuras/folha.svg',
  'icones/figuras/formiga.svg', 'icones/figuras/galinha.svg', 'icones/figuras/gato.svg', 'icones/figuras/girafa.svg', 'icones/figuras/girassol.svg', 'icones/figuras/golfinho.svg',
  'icones/figuras/gravatinha.svg', 'icones/figuras/guarda-sol.svg', 'icones/figuras/joaninha.svg', 'icones/figuras/lagarta.svg', 'icones/figuras/laranja.svg', 'icones/figuras/leao.svg',
  'icones/figuras/leite.svg', 'icones/figuras/lhama.svg', 'icones/figuras/lobo.svg', 'icones/figuras/lotus.svg', 'icones/figuras/luva.svg', 'icones/figuras/maca.svg',
  'icones/figuras/macaco-olhos.svg', 'icones/figuras/macaco.svg', 'icones/figuras/mar.svg', 'icones/figuras/margarida.svg', 'icones/figuras/megafone.svg', 'icones/figuras/meia.svg',
  'icones/figuras/mel.svg', 'icones/figuras/melancia.svg', 'icones/figuras/microscopio.svg', 'icones/figuras/milho.svg', 'icones/figuras/mochila.svg', 'icones/figuras/moeda.svg',
  'icones/figuras/montanha.svg', 'icones/figuras/morango.svg', 'icones/figuras/multiplicacao.svg', 'icones/figuras/nuvem-sol.svg', 'icones/figuras/nuvem.svg', 'icones/figuras/oculos-escuros.svg',
  'icones/figuras/oculos-redondos.svg', 'icones/figuras/onda.svg', 'icones/figuras/ourico.svg', 'icones/figuras/palmas.svg', 'icones/figuras/palmeira.svg', 'icones/figuras/panda.svg',
  'icones/figuras/pao-baguete.svg', 'icones/figuras/pao.svg', 'icones/figuras/passaro.svg', 'icones/figuras/patinete.svg', 'icones/figuras/patinhas.svg', 'icones/figuras/pato.svg',
  'icones/figuras/peixe-tropical.svg', 'icones/figuras/peixe.svg', 'icones/figuras/pinguim.svg', 'icones/figuras/pinheiro.svg', 'icones/figuras/pipa.svg', 'icones/figuras/planeta.svg',
  'icones/figuras/polvo.svg', 'icones/figuras/porco.svg', 'icones/figuras/praia.svg', 'icones/figuras/preguica.svg', 'icones/figuras/raposa.svg', 'icones/figuras/reciclagem.svg',
  'icones/figuras/rio.svg', 'icones/figuras/robo.svg', 'icones/figuras/rosa.svg', 'icones/figuras/sapo.svg', 'icones/figuras/sol-nuvem.svg', 'icones/figuras/sorvete.svg',
  'icones/figuras/suco.svg', 'icones/figuras/tartaruga-bicho.svg', 'icones/figuras/teatro.svg', 'icones/figuras/tenis.svg', 'icones/figuras/tesoura.svg', 'icones/figuras/torta.svg',
  'icones/figuras/trator.svg', 'icones/figuras/trem-locomotiva.svg', 'icones/figuras/trevo.svg', 'icones/figuras/trex.svg', 'icones/figuras/trigo.svg', 'icones/figuras/tulipa.svg',
  'icones/figuras/ursinho.svg', 'icones/figuras/urso.svg', 'icones/figuras/uva.svg', 'icones/figuras/vaca.svg', 'icones/figuras/varinha.svg', 'icones/figuras/vaso-planta.svg',
  'icones/figuras/vela.svg', 'icones/figuras/violao.svg',
  'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-mascara-512.png'
];
// Fontes (vendor/fontes/, baixadas pelo robô do GitHub): guardadas se existirem; se faltarem, o app usa a fonte comum.
const FONTES = ['baloo-2-600', 'baloo-2-700', 'baloo-2-800', 'lexend-400', 'lexend-600', 'lexend-700', 'nunito-400', 'nunito-700', 'nunito-800']
  .map(n => 'vendor/fontes/' + n + '.woff2');

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)
    .then(() => Promise.all(FONTES.map(f => c.add(f).catch(() => null))))));
});

// A versão nova espera o aviso do app (botão "Atualizar") para não trocar no meio de uma atividade.
self.addEventListener('message', e => { if (e.data && e.data.tipo === 'ativar') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ns => Promise.all(ns.filter(n => n !== VERSAO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Arquivos do app: do aparelho primeiro. Fontes: guarda na 1ª vez e reusa depois.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(guardado => {
      if (guardado) return guardado;
      return fetch(e.request).then(resp => {
        const ehFonte = /fonts\.(googleapis|gstatic)\.com|vendor\/fontes\//.test(e.request.url);
        if (ehFonte && resp && (resp.ok || resp.type === 'opaque')) {
          const copia = resp.clone();
          caches.open(VERSAO).then(c => c.put(e.request, copia));
        }
        return resp;
      }).catch(() => (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()));
    })
  );
});
