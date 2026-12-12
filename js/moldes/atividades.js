// Molde (HTML do Vue): Telas "Atividades" (lista de Questões ou Contas, conforme filtroMateria) e "Atividade" (resolver).
LB.moldes = LB.moldes || {};
LB.moldes.atividades = `
    <!-- ATIVIDADES (lista) -->
    <div v-if="tela === 'atividades'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara(filtroMateria === 'matematica' ? 'matematica' : 'portugues')">← Voltar</button></teleport>
      <div class="grade-cartoes">
        <div class="card cartao-atividade" :class="g.materia" v-for="g in gruposAtividades" :key="g.chave" role="button" tabindex="0" @click="abrirGrupo(g)" @keydown.enter.prevent="abrirGrupo(g)" @keydown.space.prevent="abrirGrupo(g)">
          <div class="cartao-emoji" aria-hidden="true"><img class="ui-icone" :src="g.materia === 'matematica' ? 'icones/ui/matematica.webp' : 'icones/ui/portugues.webp'" width="38" height="38" alt=""></div>
          <div class="card-titulo">{{ g.titulo }}</div>
          <div class="prog-bloco cartao"><span class="prog" aria-hidden="true"><i :style="{ width: g.pct + '%' }"></i></span><span class="prog-pct">{{ g.pct }}%</span></div>
          <div class="selo-feito" v-if="g.feitos === g.itens.length">✓</div>
        </div>
      </div>
    </div>

    <!-- ATIVIDADE (resolver) -->
    <div v-if="tela === 'atividade' && atividadeAtual">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('atividades')">← Voltar</button></teleport>
      <h2><span class="titulo-com-icone"><img class="ui-icone" :src="atividadeAtual.materia === 'matematica' ? 'icones/ui/matematica.webp' : 'icones/ui/portugues.webp'" width="28" height="28" alt=""></span>{{ atividadeAtual.titulo }}</h2>
      <div class="card-meta" v-if="progressoRodada">{{ progressoRodada }}</div>
      <div class="enunciado" :class="{ longo: atividadeAtual.enunciado.length > 160 }">
        <button class="btn-ouvir redondo" @click="ouvir(textoPergunta(atividadeAtual))" aria-label="Ouvir a pergunta"><span ><img class="ui-icone" src="icones/ui/som.webp" width="24" height="24" alt=""></span></button>
        <strong>{{ atividadeAtual.enunciado }}</strong>
      </div>
      <div v-if="atividadeAtual.figura" class="apoio-visual figura-atividade" aria-hidden="true"><span v-html="figura(atividadeAtual.figura, 56)"></span><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)">{{ atividadeAtual.figura }}</span></div>
      <div v-if="atividadeAtual.apoioVisual" class="apoio-visual" role="img" :aria-label="descreverApoio(atividadeAtual.apoioVisual)">
        <div v-html="figurasTexto(atividadeAtual.apoioVisual.esquerda, 28)"></div>
        <div style="margin:8px 0">{{ atividadeAtual.apoioVisual.operador }} <span v-html="figurasTexto(atividadeAtual.apoioVisual.direita, 28)"></span></div>
      </div>
      <button v-for="(op, i) in atividadeAtual.opcoes" :key="i" class="opcao"
        :class="ra.classe(i)" :disabled="ra.bloqueada(i)" @click="ra.responder(i)">{{ op }}</button>
      <div v-if="ra.mensagem" class="feedback" :class="ra.acertou ? 'correto' : 'errado'">
        <span v-if="ra.acertou" class="mascote-mini" v-html="mascote('feliz')"></span><span v-else class="titulo-com-icone"><img class="ui-icone" src="icones/ui/dica.webp" width="24" height="24" alt=""></span> {{ ra.mensagem }} <span v-if="ra.terminou">{{ atividadeAtual.explicacao }}</span>
      </div>
      <button v-if="ra.terminou" class="btn-primario btn-gigante mt" @click="concluirAtividade">Continuar →</button>
    </div>
`;
