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
          <span v-if="!(c.virada || c.achada)" class="carta-costas" aria-hidden="true"><svg viewBox="0 0 32 32" width="32" height="32"><defs><linearGradient id="mem-st" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF5B8"/><stop offset="55%" stop-color="#FFD43B"/><stop offset="100%" stop-color="#E67700"/></linearGradient></defs><ellipse cx="16" cy="28" rx="8.5" ry="2" fill="#1E3A8A" opacity=".2"/><path d="M16 3.5l3.6 7.3 8 1.2-5.8 5.6 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.8-5.6 8-1.2z" fill="url(#mem-st)" stroke="#FFF" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 3.5l3.6 7.3 8 1.2-5.8 5.6 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.8-5.6 8-1.2z" fill="url(#mem-st)" stroke="#B45309" stroke-width="1.2" stroke-linejoin="round"/><path d="M12.5 11.2Q15.5 7.5 17 6.8" fill="none" stroke="#FFF" stroke-width="1.5" stroke-linecap="round" opacity=".85"/></svg></span>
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
