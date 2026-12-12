// Molde (HTML do Vue): Tela "Cuidar da capivara" (js/telas/cuidar.js).
LB.moldes = LB.moldes || {};
LB.moldes.cuidar = `
    <div v-if="tela === 'cuidar'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('premios')">← Voltar</button></teleport>
      <div class="cuidar-palco">
        <span class="cuidar-capivara" v-html="mascote(cuidar.humor)"></span>
        <span v-if="cuidar.comendo" class="cuidar-fruta" aria-hidden="true" v-html="figura(cuidar.comendo, 44)"></span>
      </div>
      <p class="texto-centro cuidar-proximo" v-if="cuidar.proximo">
        Com <strong>{{ cuidar.proximo.estrelas }} ⭐</strong> você ganha: <span class="titulo-com-icone" v-html="figura(cuidar.proximo.emoji, 22)"></span>{{ cuidar.proximo.nome }}
        <span class="texto-suave">(você tem {{ estrelas }} ⭐)</span>
      </p>
      <p class="texto-centro cuidar-proximo" v-else>Você ganhou tudo! <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></p>
      <div v-for="g in cuidar.grupos" :key="g.lugar" class="cuidar-grupo">
        <button type="button" class="cuidar-titulo" :class="{aberto: g.aberto}" :aria-expanded="g.aberto"
                @click="cuidar.alternar(g.lugar)"><span class="cuidar-seta" aria-hidden="true">▶</span>{{ g.titulo }}</button>
        <div class="cuidar-itens" v-show="g.aberto">
          <button v-for="i in g.itens" :key="i.id" type="button" class="cuidar-item"
                  :class="{trancado: !i.liberado, vestindo: i.vestindo}" :aria-pressed="g.lugar === 'fruta' ? null : i.vestindo"
                  @click="cuidar.tocar(i)">
            <span class="cuidar-emoji" aria-hidden="true" v-html="figura(i.liberado ? i.emoji : '🔒', 32)"></span>
            <span class="cuidar-nome">{{ i.nome }}</span>
            <span v-if="!i.liberado" class="cuidar-preco">{{ i.estrelas }} ⭐</span>
          </button>
        </div>
      </div>
    </div>
`;
