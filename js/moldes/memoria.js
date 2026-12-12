// Molde (HTML do Vue): Brincadeira "Memória" (par figura + palavra).
LB.moldes = LB.moldes || {};
LB.moldes.memoria = `
    <section v-if="tela === 'memoria'" class="brincadeira-silabas" aria-label="Brincadeira da Memória">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('portugues')">← Voltar</button></teleport>
${LB.moldes.abasPalavras}
      <div class="topo-jogo">
        <span class="badge-fase">Pares: {{ paresMemoria }} de {{ totalParesMemoria }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="embaralharMemoria">↻ Embaralhar</button>
      </div>
      <p class="dica-texto">Ache os pares: a figura e a palavra escrita.</p>
      <div class="grade-memoria">
        <button v-for="c in cartasMemoria" :key="c.uid" type="button" class="carta-memoria"
                :class="{ virada: c.virada || c.achada, achada: c.achada }" @click="virarCarta(c)"
                :aria-label="c.virada || c.achada ? c.palavra : 'Carta virada para baixo'">
          <span v-if="!(c.virada || c.achada)" class="carta-costas" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M12 3.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" fill="#FFF" fill-opacity=".85" stroke="#2563C9" stroke-width="1.4" stroke-linejoin="round"/></svg></span>
          <span v-else-if="c.tipo === 'figura'" class="carta-emoji" aria-hidden="true" v-html="figura(c.emoji, 48)"></span>
          <span v-else class="carta-palavra">{{ c.palavra }}</span>
        </button>
      </div>
      <div v-if="memoriaCompleta" class="feedback-jogo correto" role="status">
        <span>Parabéns! Você achou todos os pares! <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></span>
        <button type="button" class="btn-silaba-3d btn-proximo" @click="concluirMemoria">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
      </div>
    </section>
`;
