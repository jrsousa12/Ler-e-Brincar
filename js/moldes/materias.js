// Molde (HTML do Vue): telas "Brincar" (Português + Matemática juntas), "Português", "Matemática" e "Prêmios" (comportamento em js/telas/materias.js).
// Brincadeiras em grupos por assunto (10/12): título do grupo (.titulo-grupo) + grade. Botão de brincadeira nova
// entra no fim do último grupo da matéria (build/nova-brincadeira.js); depois, mover para o grupo certo.
LB.moldes = LB.moldes || {};
LB.moldes.materias = `
    <!-- BRINCAR (09/12, layout Clau): Português e Matemática juntos na mesma tela; os dois grupos abaixo são os mesmos das telas de cada matéria -->
    <div v-if="tela === 'brincar'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
    </div>

    <!-- PORTUGUÊS -->
    <div v-if="tela === 'portugues' || tela === 'brincar'">
      <teleport to="#slot-voltar" v-if="tela === 'portugues'"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
      <h2 class="titulo-secao ler" v-if="tela === 'brincar'"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/portugues.webp" width="34" height="34" alt=""></span>Português</h2>
      <h3 class="titulo-grupo ler"><span class="titulo-com-icone" aria-hidden="true"><img class="ui-icone" src="icones/ui/historias.webp" width="24" height="24" alt=""></span>Ler e entender</h3>
      <div class="grade-brincadeiras grade-portugues">
        <button type="button" class="bloco-brincadeira ler" @click="irPara('ler')">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/historias.webp" width="34" height="34" alt=""></span>Histórias<span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: pctHistorias + '%' }"></i></span><span class="prog-pct">{{ pctHistorias }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirQuestoes('lingua-portuguesa')">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/questoes.webp" width="34" height="34" alt=""></span>Questões<span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: pctQuestoes + '%' }"></i></span><span class="prog-pct">{{ pctQuestoes }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirOrdem">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/ordem.webp" width="34" height="34" alt=""></span>Ordem dos Fatos<span v-if="concluidos['ordem']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('ordem') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('ordem') }}%</span></span>
        </button>
      </div>
      <h3 class="titulo-grupo ler"><span class="titulo-com-icone" aria-hidden="true"><img class="ui-icone" src="icones/ui/letrafalta.webp" width="24" height="24" alt=""></span>Sons, letras e sílabas</h3>
      <div class="grade-brincadeiras grade-portugues">
        <button type="button" class="bloco-brincadeira ler" @click="abrirSilabas">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/silabas.webp" width="34" height="34" alt=""></span>Monte a Palavra<span v-if="concluidos.silabas" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('silabas') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('silabas') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirSomFigura">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/som-figura.webp" width="34" height="34" alt=""></span>Som e Figura<span v-if="concluidos['som-figura']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('som-figura') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('som-figura') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirLetraFalta">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/letrafalta.webp" width="34" height="34" alt=""></span>Letra que falta<span v-if="concluidos['letrafalta']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('letrafalta') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('letrafalta') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirRimas">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/rimas.webp" width="34" height="34" alt=""></span>Caça-rimas<span v-if="concluidos['rimas']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('rimas') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('rimas') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirMemoria">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/memoria.webp" width="34" height="34" alt=""></span>Memória<span v-if="concluidos.memoria" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('memoria') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('memoria') }}%</span></span>
        </button>
      </div>
      <h3 class="titulo-grupo ler"><span class="titulo-com-icone" aria-hidden="true"><img class="ui-icone" src="icones/ui/ditado.webp" width="24" height="24" alt=""></span>Escrever certo</h3>
      <div class="grade-brincadeiras grade-portugues">
        <button type="button" class="bloco-brincadeira ler" @click="abrirDitado">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/ditado.webp" width="34" height="34" alt=""></span>Ditado<span v-if="concluidos['ditado']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('ditado') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('ditado') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirOrtografia">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/ortografia.webp" width="34" height="34" alt=""></span>Escrever certo<span v-if="concluidos['ortografia']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('ortografia') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('ortografia') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirFrase">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/frase.webp" width="34" height="34" alt=""></span>Monte a frase<span v-if="concluidos['frase']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('frase') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('frase') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="abrirPontuacao">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/pontuacao.webp" width="34" height="34" alt=""></span>Pontuação<span v-if="concluidos['pontuacao']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('pontuacao') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('pontuacao') }}%</span></span>
        </button>
      </div>
    </div>

    <!-- MATEMÁTICA -->
    <div v-if="tela === 'matematica' || tela === 'brincar'" :class="{ 'secao-seguinte': tela === 'brincar' }">
      <teleport to="#slot-voltar" v-if="tela === 'matematica'"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
      <h2 class="titulo-secao brincar" v-if="tela === 'brincar'"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/matematica.webp" width="34" height="34" alt=""></span>Matemática</h2>
      <h3 class="titulo-grupo brincar"><span class="titulo-com-icone" aria-hidden="true"><img class="ui-icone" src="icones/ui/dourado.webp" width="24" height="24" alt=""></span>Números</h3>
      <div class="grade-brincadeiras grade-matematica">
        <button type="button" class="bloco-brincadeira brincar" @click="abrirTrem">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/trem.webp" width="34" height="34" alt=""></span>Trem dos números<span v-if="concluidos.trem" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('trem') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('trem') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirReta">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/reta.webp" width="34" height="34" alt=""></span>Reta numérica<span v-if="concluidos['reta']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('reta') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('reta') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirParimpar">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/parimpar.webp" width="34" height="34" alt=""></span>Par ou ímpar<span v-if="concluidos['parimpar']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('parimpar') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('parimpar') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirDourado">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/dourado.webp" width="34" height="34" alt=""></span>Material dourado<span v-if="concluidos['dourado']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('dourado') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('dourado') }}%</span></span>
        </button>
      </div>
      <h3 class="titulo-grupo brincar"><span class="titulo-com-icone" aria-hidden="true"><img class="ui-icone" src="icones/ui/contas.webp" width="24" height="24" alt=""></span>Contas</h3>
      <div class="grade-brincadeiras grade-matematica">
        <button type="button" class="bloco-brincadeira mercado" @click="abrirQuestoes('matematica')">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/contas.webp" width="34" height="34" alt=""></span>Contas<span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: pctContas + '%' }"></i></span><span class="prog-pct">{{ pctContas }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirPacote">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/pacote.webp" width="34" height="34" alt=""></span>Pacotes de contas<span v-if="concluidos['pacote']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('pacote') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('pacote') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="abrirMetade">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/metade.webp" width="34" height="34" alt=""></span>Metade e terço<span v-if="concluidos['metade']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('metade') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('metade') }}%</span></span>
        </button>
      </div>
      <h3 class="titulo-grupo brincar"><span class="titulo-com-icone" aria-hidden="true"><img class="ui-icone" src="icones/ui/regua.webp" width="24" height="24" alt=""></span>Dinheiro, horas, medidas e formas</h3>
      <div class="grade-brincadeiras grade-matematica">
        <button type="button" class="bloco-brincadeira brincar" @click="abrirMercado">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/mercado.webp" width="34" height="34" alt=""></span>Mercadinho<span v-if="concluidos.mercado" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('mercado') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('mercado') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirRelogio">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/relogio.webp" width="34" height="34" alt=""></span>Que horas são?<span v-if="concluidos['relogio']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('relogio') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('relogio') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirRegua">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/regua.webp" width="34" height="34" alt=""></span>Régua<span v-if="concluidos['regua']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('regua') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('regua') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirFormas">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/formas.webp" width="34" height="34" alt=""></span>Formas<span v-if="concluidos['formas']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('formas') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('formas') }}%</span></span>
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="abrirGrafico">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/grafico.webp" width="34" height="34" alt=""></span>Gráfico de barras<span v-if="concluidos['grafico']" class="selo-feito">✓</span><span class="prog-bloco"><span class="prog" aria-hidden="true"><i :style="{ width: progressoDe('grafico') + '%' }"></i></span><span class="prog-pct">{{ progressoDe('grafico') }}%</span></span>
        </button>
      </div>
    </div>

    <!-- PRÊMIOS -->
    <div v-if="tela === 'premios'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
      <p class="texto-suave">Você tem <strong>{{ estrelas }} <img class="ui-icone" src="icones/ui/estrela.webp" width="20" height="20" alt="estrelas"></strong></p>
      <div class="grade-brincadeiras grade-premios">
        <button type="button" class="bloco-brincadeira brincar" @click="irPara('recompensas')">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/medalha.webp" width="34" height="34" alt=""></span>Meus selos
        </button>
        <button type="button" class="bloco-brincadeira ler" @click="irPara('jornada')">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/jornada.webp" width="34" height="34" alt=""></span>Minha jornada
        </button>
        <button type="button" class="bloco-brincadeira mercado" @click="irPara('album')">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/album.webp" width="34" height="34" alt=""></span>Álbum de figurinhas
        </button>
        <button type="button" class="bloco-brincadeira brincar" @click="irPara('cuidar')">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/cuidar.webp" width="34" height="34" alt=""></span>Cuidar da capivara
        </button>
        <button type="button" class="bloco-brincadeira colorir" @click="irPara('colorir')">
          <span class="bloco-emoji" aria-hidden="true"><img class="ui-icone" src="icones/ui/colorir.webp" width="34" height="34" alt=""></span>Colorir
        </button>
      </div>
    </div>
`;
