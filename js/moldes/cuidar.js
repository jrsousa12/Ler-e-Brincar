// Molde (HTML do Vue): Tela "Cuidar da capivara" (js/telas/cuidar.js).
LB.moldes = LB.moldes || {};
LB.moldes.cuidar = `
    <div v-if="tela === 'cuidar'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('premios')">← Voltar</button></teleport>
      <div class="cuidar-palco">
        <span class="cuidar-capivara" v-html="mascote(cuidar.humor)"></span>
        <span v-if="cuidar.comendo" class="cuidar-fruta" aria-hidden="true">{{ cuidar.comendo }}</span>
      </div>
      <p class="texto-centro cuidar-proximo" v-if="cuidar.proximo">
        Com <strong>{{ cuidar.proximo.estrelas }} ⭐</strong> você ganha: {{ cuidar.proximo.emoji }} {{ cuidar.proximo.nome }}
        <span class="texto-suave">(você tem {{ estrelas }} ⭐)</span>
      </p>
      <p class="texto-centro cuidar-proximo" v-else>Você ganhou tudo! 🎉</p>
      <div v-for="g in cuidar.grupos" :key="g.lugar" class="cuidar-grupo">
        <h3 class="cuidar-titulo">{{ g.titulo }}</h3>
        <div class="cuidar-itens">
          <button v-for="i in g.itens" :key="i.id" type="button" class="cuidar-item"
                  :class="{trancado: !i.liberado, vestindo: i.vestindo}" :aria-pressed="g.lugar === 'fruta' ? null : i.vestindo"
                  @click="cuidar.tocar(i)">
            <span class="cuidar-emoji" aria-hidden="true">{{ i.liberado ? i.emoji : '🔒' }}</span>
            <span class="cuidar-nome">{{ i.nome }}</span>
            <span v-if="!i.liberado" class="cuidar-preco">{{ i.estrelas }} ⭐</span>
          </button>
        </div>
      </div>
    </div>
`;
