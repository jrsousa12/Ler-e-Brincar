// Molde (HTML do Vue): Brincadeira "Som e Figura" (ouvir e tocar na figura).
LB.moldes = LB.moldes || {};
LB.moldes.somfigura = `
    <section v-if="tela === 'som-figura' && alvoSom" class="brincadeira-silabas" aria-label="Brincadeira Som e Figura">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('portugues')">← Voltar</button></teleport>
${LB.moldes.abasPalavras}
      <div class="topo-jogo">
        <span class="badge-fase">Rodada {{ indiceSom + 1 }} de {{ rodadasSom.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(alvoSom.palavra)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir de novo</button>
      </div>
      <p class="dica-texto">Ouça a palavra e toque na figura certa.</p>
      <div class="grade-figuras">
        <button v-for="op in alvoSom.opcoes" :key="op.palavra" type="button" class="btn-silaba-3d carta-figura"
                :class="{ acertou: estadoSom === 'correto' && escolhaSom === op.palavra, quase: estadoSom === 'tentar-novamente' && escolhaSom === op.palavra }"
                @click="escolherFigura(op)" :aria-label="'Figura ' + op.palavra">
          <span class="carta-emoji" aria-hidden="true" v-html="figura(op.emoji, 52)"></span>
          <span v-if="escolhaSom === op.palavra" class="carta-palavra">{{ op.palavra }}</span>
        </button>
      </div>
      <div v-if="mensagemSom" class="feedback-jogo" :class="estadoSom" role="status">
        <span>{{ mensagemSom }}</span>
        <button v-if="estadoSom === 'correto' && indiceSom < rodadasSom.length - 1"
                type="button" class="btn-silaba-3d btn-proximo" @click="proximaSom">Próxima →</button>
        <button v-else-if="estadoSom === 'correto'"
                type="button" class="btn-silaba-3d btn-proximo" @click="concluirSomFigura">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
      </div>
    </section>
`;
