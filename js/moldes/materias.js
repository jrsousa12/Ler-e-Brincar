// Molde (HTML do Vue): telas "Brincar" (Português + Matemática juntas), "Português", "Matemática" e "Prêmios" (comportamento em js/telas/materias.js).
// Botão de brincadeira nova entra antes do fim da grade da matéria (build/nova-brincadeira.js).
LB.moldes = LB.moldes || {};
LB.moldes.materias = `
    <!-- BRINCAR (09/12, layout Clau): Português e Matemática juntos na mesma tela; os dois grupos abaixo são os mesmos das telas de cada matéria -->
    <div v-if="tela === 'brincar'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
    </div>

    <!-- PORTUGUÊS -->
    <div v-if="tela === 'portugues' || tela === 'brincar'">
      <teleport to="#slot-voltar" v-if="tela === 'portugues'"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
      <h2 class="titulo-secao ler" v-if="tela === 'brincar'">📝 Português</h2>
      <div class="grade-brincadeiras grade-portugues">
        <button type="button" class="bloco-brincadeira ler" @click="irPara('ler')">
          <span class="bloco-emoji" aria-hidden="true">📖</span>Histórias
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirQuestoes('lingua-portuguesa')">
          <span class="bloco-emoji" aria-hidden="true">📝</span>Questões
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirSilabas">
          <span class="bloco-emoji" aria-hidden="true">🧩</span>Monte a Palavra<span v-if="concluidos.silabas" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirMemoria">
          <span class="bloco-emoji" aria-hidden="true">🃏</span>Memória<span v-if="concluidos.memoria" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirSomFigura">
          <span class="bloco-emoji" aria-hidden="true">🔊</span>Som e Figura<span v-if="concluidos['som-figura']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirOrdem">
          <span class="bloco-emoji" aria-hidden="true">🔢</span>Ordem dos Fatos<span v-if="concluidos['ordem']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirDitado">
          <span class="bloco-emoji" aria-hidden="true">✍️</span>Ditado<span v-if="concluidos['ditado']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirLetraFalta">
          <span class="bloco-emoji" aria-hidden="true">🔤</span>Letra que falta<span v-if="concluidos['letrafalta']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirOrtografia">
          <span class="bloco-emoji" aria-hidden="true">✏️</span>Escrever certo<span v-if="concluidos['ortografia']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirFrase">
          <span class="bloco-emoji" aria-hidden="true">💬</span>Monte a frase<span v-if="concluidos['frase']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirRimas">
          <span class="bloco-emoji" aria-hidden="true">🎵</span>Caça-rimas<span v-if="concluidos['rimas']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirPontuacao">
          <span class="bloco-emoji" aria-hidden="true">❓</span>Pontuação<span v-if="concluidos['pontuacao']" class="selo-feito">✓</span>
        </button>
      </div>
    </div>

    <!-- MATEMÁTICA -->
    <div v-if="tela === 'matematica' || tela === 'brincar'" :class="{ 'secao-seguinte': tela === 'brincar' }">
      <teleport to="#slot-voltar" v-if="tela === 'matematica'"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
      <h2 class="titulo-secao brincar" v-if="tela === 'brincar'">🧮 Matemática</h2>
      <div class="grade-brincadeiras grade-matematica">
        <button type="button" class="bloco-brincadeira brincar" @click="abrirQuestoes('matematica')">
          <span class="bloco-emoji" aria-hidden="true">➕</span>Contas
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirMercado">
          <span class="bloco-emoji" aria-hidden="true">🛒</span>Mercadinho<span v-if="concluidos.mercado" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirTrem">
          <span class="bloco-emoji" aria-hidden="true">🚂</span>Trem dos números<span v-if="concluidos.trem" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirPacote">
          <span class="bloco-emoji" aria-hidden="true">📦</span>Pacotes de contas<span v-if="concluidos['pacote']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirRelogio">
          <span class="bloco-emoji" aria-hidden="true">🕐</span>Que horas são?<span v-if="concluidos['relogio']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirRegua">
          <span class="bloco-emoji" aria-hidden="true">📏</span>Régua<span v-if="concluidos['regua']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirFormas">
          <span class="bloco-emoji" aria-hidden="true">🔺</span>Formas<span v-if="concluidos['formas']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirGrafico">
          <span class="bloco-emoji" aria-hidden="true">📊</span>Gráfico de barras<span v-if="concluidos['grafico']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirDourado">
          <span class="bloco-emoji" aria-hidden="true">🧱</span>Material dourado<span v-if="concluidos['dourado']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirMetade">
          <span class="bloco-emoji" aria-hidden="true">🍕</span>Metade e terço<span v-if="concluidos['metade']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirReta">
          <span class="bloco-emoji" aria-hidden="true">🐸</span>Reta numérica<span v-if="concluidos['reta']" class="selo-feito">✓</span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirParimpar">
          <span class="bloco-emoji" aria-hidden="true">🧦</span>Par ou ímpar<span v-if="concluidos['parimpar']" class="selo-feito">✓</span>
        </button>
      </div>
    </div>

    <!-- PRÊMIOS -->
    <div v-if="tela === 'premios'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
      <p class="texto-suave">Você tem <strong>{{ estrelas }} ⭐</strong></p>
      <div class="grade-brincadeiras grade-premios">
        <button type="button" class="bloco-brincadeira brincar" @click="irPara('recompensas')">
          <span class="bloco-emoji" aria-hidden="true">🏅</span>Meus selos
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="irPara('jornada')">
          <span class="bloco-emoji" aria-hidden="true">🗺️</span>Minha jornada
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="irPara('album')">
          <span class="bloco-emoji" aria-hidden="true">📒</span>Álbum de figurinhas
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="irPara('cuidar')">
          <span class="bloco-emoji" aria-hidden="true">🧸</span>Cuidar da capivara
        </button>
        <button type="button" class="bloco-brincadeira colorir" @click="irPara('colorir')">
          <span class="bloco-emoji" aria-hidden="true">🎨</span>Colorir
        </button>
      </div>
    </div>
`;
