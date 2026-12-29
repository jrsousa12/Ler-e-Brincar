// Molde (HTML do Vue): Área do responsável — progresso, onde errou mais e impressão.
LB.moldes = LB.moldes || {};
LB.moldes.responsavel = `
    <div v-if="tela === 'responsavel'">
      <button class="btn-voltar sobrio" @click="irPara('home')">← Sair da área dos adultos</button>

      <div class="card sem-clique card-semana">
        <div class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/calendario.svg" width="22" height="22" alt="">Resumo da semana</span> <small class="card-meta">({{ resumoSemana.periodo }})</small></div>
        <p class="semana-frase">{{ resumoSemana.frase }}</p>
        <template v-if="resumoSemana.dias">
          <p class="card-meta" v-if="resumoSemana.brincadeiras.length"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/nav-brincar.svg" width="18" height="18" alt="">Brincadeiras:</span> {{ resumoSemana.brincadeiras.join(', ') }}</p>
          <div class="semana-bloco">
            <strong><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/historias.webp" width="18" height="18" alt="">O que praticou</span></strong>
            <div class="linha-resumo" v-for="h in resumoSemana.praticou" :key="'p' + h.habilidade">
              <span>{{ h.nome }}</span><span>{{ h.perguntas }} pergunta(s)</span></div>
          </div>
          <div class="semana-bloco">
            <strong><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/correto.svg" width="18" height="18" alt="">Onde acertou mais</span></strong>
            <p class="card-meta" v-if="!resumoSemana.melhores.length">Ainda nenhuma habilidade com 70% ou mais (e {{ resumoSemana.MIN }} perguntas).</p>
            <div class="linha-resumo" v-for="h in resumoSemana.melhores" :key="'m' + h.habilidade">
              <span>{{ h.nome }}</span><span>{{ h.taxa }}% de {{ h.perguntas }}</span></div>
          </div>
          <div class="semana-bloco">
            <strong><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/alerta.svg" width="18" height="18" alt="">Onde trava</span></strong>
            <p class="card-meta" v-if="!resumoSemana.trava.length">Nenhuma habilidade abaixo de 60% esta semana. <img class="ui-icone" src="icones/ui/festa.svg" width="22" height="22" alt=""></p>
            <div class="linha-resumo" v-for="h in resumoSemana.trava" :key="'t' + h.habilidade">
              <span>{{ h.nome }}</span><span>{{ h.taxa }}% de {{ h.perguntas }}</span></div>
            <p class="card-meta" v-if="resumoSemana.noCaderno"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/caderno.webp" width="18" height="18" alt=""></span> {{ resumoSemana.noCaderno }} pergunta(s) no caderno de revisão.</p>
          </div>
        </template>
        <div class="linha-botoes">
          <button class="btn-secundario btn-copiar-resumo" @click="copiarResumo"><template v-if="resumoCopiado">✓ Copiado!</template><span v-else class="titulo-com-icone"><img class="ui-icone" src="icones/ui/questoes.webp" width="18" height="18" alt="">Copiar resumo</span></button>
        </div>
        <p class="card-meta">Conta só a 1ª tentativa de cada pergunta; habilidade com menos de {{ resumoSemana.MIN }} perguntas fica de fora do acerto.</p>
      </div>

      <div class="card sem-clique card-foco">
        <div class="card-titulo"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/missao.webp" width="24" height="24" alt=""></span>Foco da missão</div>
        <p class="card-meta">Escolha uma habilidade para treinar mais: a missão do dia traz sempre uma atividade dela e sorteia mais vezes.</p>
        <select class="campo-select campo-foco" v-model="foco" aria-label="Habilidade em foco">
          <option value="">Sem foco (o app escolhe pelas dificuldades)</option>
          <optgroup v-for="g in opcoesFoco" :key="g.nome" :label="g.nome">
            <option v-for="o in g.habs" :key="o.h" :value="o.h">{{ o.nome }}</option>
          </optgroup>
        </select>
        <p class="card-meta" v-if="foco">Se a missão de hoje ainda não começou, ela já vem com o foco novo.</p>
      </div>

      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/grafico.webp" width="24" height="24" alt=""></span>Progresso</div>
        <p class="card-meta"><img class="ui-icone" src="icones/ui/estrela.svg" width="18" height="18" alt=""> {{ estrelas }} estrelas · <img class="ui-icone" src="icones/ui/foguete.svg" width="18" height="18" alt=""> {{ missoesFeitas }} missões · <img class="ui-icone" src="icones/ui/fogo.webp" width="18" height="18" alt=""> {{ diasSeguidos }} dias seguidos</p>
        <div class="linha-resumo" v-for="a in feitosPorArea" :key="a.nome">
          <span>{{ a.nome }}</span><span>{{ a.feitos }} de {{ a.total }}</span>
        </div>
      </div>

      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/medalha.webp" width="24" height="24" alt=""></span>Acerto na 1ª tentativa</div>
        <div class="linha-resumo" v-for="m in porMateria" :key="m.materia">
          <span>{{ m.nome }}</span>
          <span>{{ m.taxa === null ? 'ainda sem respostas' : m.taxa + '% (' + m.respondidas + ' perguntas)' }}</span>
        </div>
      </div>

      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/grafico.webp" width="22" height="22" alt="">Evolução</span></div>
        <p class="card-meta">Acerto na 1ª tentativa, semana a semana (últimas 6). Esta semana ela usou o app em {{ evolucao.diasEstaSemana }} dia(s).</p>
        <div class="evo-bloco" v-for="l in evolucao.linhas" :key="l.nome">
          <div class="linha-resumo"><span>{{ l.nome }}</span>
            <span v-if="l.resumo">de {{ l.resumo.de }}% para {{ l.resumo.para }}%</span>
            <span v-else class="card-meta">ainda poucas semanas</span></div>
          <div class="evo-barras">
            <div class="evo-col" v-for="s in l.semanas" :key="s.rotulo"
                 :title="s.taxa === null ? 'sem uso' : s.taxa + '% de ' + s.perguntas + ' perguntas'">
              <div class="evo-num">{{ s.taxa === null ? '–' : s.taxa + '%' }}</div>
              <div class="evo-trilho"><div class="evo-barra" :style="{height: (s.taxa || 0) + '%'}"></div></div>
              <div class="evo-sem">{{ s.rotulo }}</div>
            </div>
          </div>
        </div>
        <div class="linha-erro" v-for="h in evolucao.mudancas.melhoraram" :key="'m' + h.habilidade">
          <img class="ui-icone" src="icones/ui/correto.svg" width="18" height="18" alt=""> <strong>{{ h.habilidade }}</strong> melhorou: {{ h.antes }}% → {{ h.agora }}%
        </div>
        <div class="linha-erro" v-for="h in evolucao.mudancas.pioraram" :key="'p' + h.habilidade">
          <img class="ui-icone" src="icones/ui/alerta.svg" width="18" height="18" alt=""> <strong>{{ h.habilidade }}</strong> precisa de atenção: {{ h.antes }}% → {{ h.agora }}%
        </div>
        <p class="card-meta">Habilidades: comparo as 2 últimas semanas com as 2 anteriores (só com 5 perguntas ou mais em cada). Semana sem uso aparece como “–”.</p>
      </div>

      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/lupa.svg" width="22" height="22" alt="">Onde errou mais</span></div>
        <p class="card-meta" v-if="!ondeErrou.length">Nenhum erro registrado até agora.</p>
        <div class="linha-erro" v-for="g in ondeErrou" :key="g.habilidade">
          <div><strong>{{ g.habilidade }}</strong> · {{ g.materia }} — {{ g.erros }} erro(s)</div>
          <div class="card-meta">{{ g.exemplos }}</div>
        </div>
        <p class="card-meta"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/caderno.webp" width="18" height="18" alt=""></span> No caderno de revisão: {{ noCaderno }} pergunta(s). Elas voltam na missão até ela acertar 2 vezes seguidas de primeira.</p>
      </div>

      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/escada.svg" width="22" height="22" alt="">Nível de cada habilidade</span></div>
        <p class="card-meta" v-if="!niveis.length">Ainda sem respostas.</p>
        <div class="linha-erro" v-for="h in niveis" :key="h.habilidade">
          <div><strong>{{ h.nome }}</strong> ({{ h.codigo }}) — nível {{ h.nivel }}<span v-if="h.menor !== h.maior"> (de {{ h.menor }} a {{ h.maior }})</span><span v-else> (só existe este)</span></div>
          <div class="card-meta" v-if="h.ultimas">Desde a última mudança: {{ h.ultimas }}</div>
        </div>
        <p class="card-meta">Sobe com 4 acertos de primeira nas últimas 5; desce com 2 erros seguidos. As atividades novas da missão e dos pacotes, e as rodadas das brincadeiras, saem desse nível.</p>
      </div>

      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/impressora.svg" width="20" height="20" alt="">Imprimir</span></div>
        <p class="card-meta">Atividades: primeiro as que ela errou, depois as que ainda não fez.</p>
        <div class="linha-botoes">
          <button class="btn-secundario" @click="imprimirAtividades('lingua-portuguesa')"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/portugues.webp" width="22" height="22" alt=""></span>Português</button>
          <button class="btn-secundario" @click="imprimirAtividades('matematica')"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/matematica.webp" width="22" height="22" alt=""></span>Matemática</button>
        </div>
        <p class="card-meta mt">Desenho para colorir:</p>
        <div class="linha-botoes">
          <select class="campo-select" v-model="desenhoParaImprimir" aria-label="Desenho para imprimir">
            <option v-for="c in conteudo.colorir" :key="c.id" :value="c.id">{{ c.emoji }} {{ c.titulo }}</option>
          </select>
          <button class="btn-secundario" @click="imprimirDesenho"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/impressora.svg" width="20" height="20" alt="">Imprimir</span></button>
        </div>
      </div>
    </div>
`;
