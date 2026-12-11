// Molde (HTML do Vue): Telas "Atividades" (lista de Questões ou Contas, conforme filtroMateria) e "Atividade" (resolver).
LB.moldes = LB.moldes || {};
LB.moldes.atividades = `
    <!-- ATIVIDADES (lista) -->
    <div v-if="tela === 'atividades'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara(filtroMateria === 'matematica' ? 'matematica' : 'portugues')">← Voltar</button></teleport>
      <div class="grade-cartoes">
        <div class="card cartao-atividade" :class="g.materia" v-for="g in gruposAtividades" :key="g.chave" @click="abrirGrupo(g)" tabindex="0">
          <div class="cartao-emoji" aria-hidden="true">{{ g.materia === 'matematica' ? '🧮' : '📝' }}</div>
          <div class="card-titulo">{{ g.titulo }}</div>
          <div class="prog-bloco cartao"><span class="prog" aria-hidden="true"><i :style="{ width: g.pct + '%' }"></i></span><span class="prog-pct">{{ g.pct }}%</span></div>
          <div class="selo-feito" v-if="g.feitos === g.itens.length">✓</div>
        </div>
      </div>
    </div>

    <!-- ATIVIDADE (resolver) -->
    <div v-if="tela === 'atividade' && atividadeAtual">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('atividades')">← Voltar</button></teleport>
      <h2>{{ atividadeAtual.materia === 'matematica' ? '🧮' : '📝' }} {{ atividadeAtual.titulo }}</h2>
      <div class="card-meta" v-if="progressoRodada">{{ progressoRodada }}</div>
      <div class="enunciado" :class="{ longo: atividadeAtual.enunciado.length > 160 }">
        <button class="btn-ouvir redondo" @click="ouvir(textoPergunta(atividadeAtual))" aria-label="Ouvir a pergunta">🔊</button>
        <strong>{{ atividadeAtual.enunciado }}</strong>
      </div>
      <div v-if="atividadeAtual.figura" class="apoio-visual figura-atividade" aria-hidden="true">{{ atividadeAtual.figura }}</div>
      <div v-if="atividadeAtual.apoioVisual" class="apoio-visual">
        <div>{{ atividadeAtual.apoioVisual.esquerda }}</div>
        <div style="margin:8px 0">{{ atividadeAtual.apoioVisual.operador }} {{ atividadeAtual.apoioVisual.direita }}</div>
      </div>
      <button v-for="(op, i) in atividadeAtual.opcoes" :key="i" class="opcao"
        :class="ra.classe(i)" :disabled="ra.bloqueada(i)" @click="ra.responder(i)">{{ op }}</button>
      <div v-if="ra.mensagem" class="feedback" :class="ra.acertou ? 'correto' : 'errado'">
        <span v-if="ra.acertou" class="mascote-mini" v-html="mascote('feliz')"></span><template v-else>💡</template> {{ ra.mensagem }} <span v-if="ra.terminou">{{ atividadeAtual.explicacao }}</span>
      </div>
      <button v-if="ra.terminou" class="btn-primario btn-gigante mt" @click="concluirAtividade">Continuar →</button>
    </div>
`;
