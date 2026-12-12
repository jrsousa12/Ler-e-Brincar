// Guarda o app no aparelho para funcionar sem internet.
// Ao mudar qualquer arquivo da lista, aumente VERSAO (o teste testes/t_offline.js confere a lista).
'use strict';
const VERSAO = 'lb-v221';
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
  'icones/ui/album.webp', 'icones/ui/alerta.webp', 'icones/ui/arcoiris.webp', 'icones/ui/brilho.webp', 'icones/ui/broto.webp', 'icones/ui/bussola.webp',
  'icones/ui/cadeado.webp', 'icones/ui/caderno.webp', 'icones/ui/calendario.webp', 'icones/ui/celular.webp', 'icones/ui/claro-escuro.webp', 'icones/ui/coelho.webp',
  'icones/ui/colorir.webp', 'icones/ui/contas.webp', 'icones/ui/coroa.webp', 'icones/ui/correto.webp', 'icones/ui/coruja.webp', 'icones/ui/creme.webp',
  'icones/ui/cuidar.webp', 'icones/ui/dica.webp', 'icones/ui/disquete.webp', 'icones/ui/ditado.webp', 'icones/ui/dourado.webp', 'icones/ui/escada.webp',
  'icones/ui/estrela.webp', 'icones/ui/festa.webp', 'icones/ui/fogo.webp', 'icones/ui/foguete.webp', 'icones/ui/formas.webp', 'icones/ui/frase.webp',
  'icones/ui/grafico.webp', 'icones/ui/historias.webp', 'icones/ui/impar.webp', 'icones/ui/impressora.webp', 'icones/ui/jornada.webp', 'icones/ui/letrafalta.webp',
  'icones/ui/lua.webp', 'icones/ui/lupa.webp', 'icones/ui/matematica.webp', 'icones/ui/medalha.webp', 'icones/ui/memoria.webp', 'icones/ui/mercado.webp',
  'icones/ui/metade.webp', 'icones/ui/missao.webp', 'icones/ui/nav-ajustes.webp', 'icones/ui/nav-brincar.webp', 'icones/ui/nav-inicio.webp', 'icones/ui/nav-premios.webp',
  'icones/ui/ordem.webp', 'icones/ui/ortografia.webp', 'icones/ui/pacote.webp', 'icones/ui/par.webp', 'icones/ui/parimpar.webp', 'icones/ui/pontuacao.webp',
  'icones/ui/portugues.webp', 'icones/ui/premios.webp', 'icones/ui/presente.webp', 'icones/ui/questoes.webp', 'icones/ui/recomecar.webp', 'icones/ui/regua.webp',
  'icones/ui/relogio.webp', 'icones/ui/reta.webp', 'icones/ui/rimas.webp', 'icones/ui/satelite.webp', 'icones/ui/silabas.webp', 'icones/ui/sol.webp',
  'icones/ui/som-figura.webp', 'icones/ui/som.webp', 'icones/ui/tartaruga.webp', 'icones/ui/tela-cheia.webp', 'icones/ui/trem.webp', 'icones/ui/vassoura.webp',
  'icones/ui/vibrar.webp', 'icones/ui/zen.webp',
  'icones/figuras/abacaxi.webp', 'icones/figuras/abelha.webp', 'icones/figuras/aguia.webp', 'icones/figuras/alface.webp', 'icones/figuras/alvo.webp', 'icones/figuras/arvore.webp',
  'icones/figuras/bala.webp', 'icones/figuras/balanca.webp', 'icones/figuras/balao.webp', 'icones/figuras/baleia.webp', 'icones/figuras/banana.webp', 'icones/figuras/bandeira-pirata.webp',
  'icones/figuras/bandeira-triangulo.webp', 'icones/figuras/barco.webp', 'icones/figuras/bicicleta.webp', 'icones/figuras/biscoito.webp', 'icones/figuras/bola.webp', 'icones/figuras/bolinho.webp',
  'icones/figuras/bolo.webp', 'icones/figuras/bone.webp', 'icones/figuras/borboleta.webp', 'icones/figuras/bule.webp', 'icones/figuras/cachecol.webp', 'icones/figuras/cachorro.webp',
  'icones/figuras/caderno-preto.webp', 'icones/figuras/cafe.webp', 'icones/figuras/caminhao-bombeiro.webp', 'icones/figuras/caranguejo.webp', 'icones/figuras/carrinho.webp', 'icones/figuras/carta.webp',
  'icones/figuras/cartola.webp', 'icones/figuras/casa.webp', 'icones/figuras/casinha-jardim.webp', 'icones/figuras/castelo.webp', 'icones/figuras/caveira.webp', 'icones/figuras/cem.webp',
  'icones/figuras/cenoura.webp', 'icones/figuras/cereja.webp', 'icones/figuras/cesta.webp', 'icones/figuras/chapeu-palha.webp', 'icones/figuras/chave-inglesa.webp', 'icones/figuras/chocolate.webp',
  'icones/figuras/chuva.webp', 'icones/figuras/circo.webp', 'icones/figuras/cisne.webp', 'icones/figuras/coelho-bicho.webp', 'icones/figuras/cogumelo.webp', 'icones/figuras/concha.webp',
  'icones/figuras/coracao.webp', 'icones/figuras/corredor.webp', 'icones/figuras/crianca.webp', 'icones/figuras/dado.webp', 'icones/figuras/detetive.webp', 'icones/figuras/dinheiro.webp',
  'icones/figuras/dinossauro.webp', 'icones/figuras/divisao.webp', 'icones/figuras/dragao.webp', 'icones/figuras/elefante.webp', 'icones/figuras/esquilo.webp', 'icones/figuras/estrela-brilhante.webp',
  'icones/figuras/estrela-cadente.webp', 'icones/figuras/fantasma.webp', 'icones/figuras/flamingo.webp', 'icones/figuras/floco.webp', 'icones/figuras/flor-rosa.webp', 'icones/figuras/folha.webp',
  'icones/figuras/formiga.webp', 'icones/figuras/galinha.webp', 'icones/figuras/gato.webp', 'icones/figuras/girafa.webp', 'icones/figuras/girassol.webp', 'icones/figuras/golfinho.webp',
  'icones/figuras/gravatinha.webp', 'icones/figuras/guarda-sol.webp', 'icones/figuras/joaninha.webp', 'icones/figuras/lagarta.webp', 'icones/figuras/laranja.webp', 'icones/figuras/leao.webp',
  'icones/figuras/leite.webp', 'icones/figuras/lhama.webp', 'icones/figuras/lobo.webp', 'icones/figuras/lotus.webp', 'icones/figuras/luva.webp', 'icones/figuras/maca.webp',
  'icones/figuras/macaco-olhos.webp', 'icones/figuras/macaco.webp', 'icones/figuras/mar.webp', 'icones/figuras/margarida.webp', 'icones/figuras/megafone.webp', 'icones/figuras/meia.webp',
  'icones/figuras/mel.webp', 'icones/figuras/melancia.webp', 'icones/figuras/microscopio.webp', 'icones/figuras/milho.webp', 'icones/figuras/mochila.webp', 'icones/figuras/moeda.webp',
  'icones/figuras/montanha.webp', 'icones/figuras/morango.webp', 'icones/figuras/multiplicacao.webp', 'icones/figuras/nuvem-sol.webp', 'icones/figuras/nuvem.webp', 'icones/figuras/oculos-escuros.webp',
  'icones/figuras/oculos-redondos.webp', 'icones/figuras/onda.webp', 'icones/figuras/ourico.webp', 'icones/figuras/palmas.webp', 'icones/figuras/palmeira.webp', 'icones/figuras/panda.webp',
  'icones/figuras/pao-baguete.webp', 'icones/figuras/pao.webp', 'icones/figuras/passaro.webp', 'icones/figuras/patinete.webp', 'icones/figuras/patinhas.webp', 'icones/figuras/pato.webp',
  'icones/figuras/peixe-tropical.webp', 'icones/figuras/peixe.webp', 'icones/figuras/pinguim.webp', 'icones/figuras/pinheiro.webp', 'icones/figuras/pipa.webp', 'icones/figuras/planeta.webp',
  'icones/figuras/polvo.webp', 'icones/figuras/porco.webp', 'icones/figuras/praia.webp', 'icones/figuras/preguica.webp', 'icones/figuras/raposa.webp', 'icones/figuras/reciclagem.webp',
  'icones/figuras/rio.webp', 'icones/figuras/robo.webp', 'icones/figuras/rosa.webp', 'icones/figuras/sapo.webp', 'icones/figuras/sol-nuvem.webp', 'icones/figuras/sorvete.webp',
  'icones/figuras/suco.webp', 'icones/figuras/tartaruga-bicho.webp', 'icones/figuras/teatro.webp', 'icones/figuras/tenis.webp', 'icones/figuras/tesoura.webp', 'icones/figuras/torta.webp',
  'icones/figuras/trator.webp', 'icones/figuras/trem-locomotiva.webp', 'icones/figuras/trevo.webp', 'icones/figuras/trex.webp', 'icones/figuras/trigo.webp', 'icones/figuras/tulipa.webp',
  'icones/figuras/ursinho.webp', 'icones/figuras/urso.webp', 'icones/figuras/uva.webp', 'icones/figuras/vaca.webp', 'icones/figuras/varinha.webp', 'icones/figuras/vaso-planta.webp',
  'icones/figuras/vela.webp', 'icones/figuras/violao.webp',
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
