// Molde (HTML do Vue): Tela "Minha jornada" (js/telas/jornada.js). Trilha de baixo para cima.
LB.moldes = LB.moldes || {};
LB.moldes.jornada = `
    <div v-if="tela === 'jornada'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('premios')">← Voltar</button></teleport>
      <div class="jornada-paisagens" aria-label="Paisagens da trilha">
        <span v-for="p in jornada.paisagensDaVolta" :key="p.nome" class="jornada-paisagem"
              :class="{feita: p.feita, atual: p.atual}" :title="p.nome"><span v-if="p.feita">✓</span><span v-else v-html="figura(p.emoji, 20)"></span></span>
      </div>
      <p class="texto-centro jornada-titulo"><span class="titulo-com-icone" v-html="figura(jornada.pos.paisagem.emoji, 22)"></span><strong>{{ jornada.pos.paisagem.nome }}</strong>
        · casinha {{ jornada.pos.casa + 1 }} de 10</p>
      <p class="texto-centro jornada-falta">
        <template v-if="jornada.pos.casa === 9">Faltam <strong>{{ jornada.pos.faltamPresente }} <img class="ui-icone" src="icones/ui/estrela.webp" width="20" height="20" alt="estrelas"></strong> para o presente <img class="ui-icone" src="icones/ui/presente.webp" width="22" height="22" alt=""></template>
        <template v-else>Faltam <strong>{{ jornada.pos.faltamCasa }} <img class="ui-icone" src="icones/ui/estrela.webp" width="20" height="20" alt="estrelas"></strong> para a próxima casinha</template>
      </p>
      <div class="jornada-mapa" role="img"
           :aria-label="'Trilha da ' + jornada.pos.paisagem.nome + ': a capivara está na casinha ' + (jornada.pos.casa + 1)"
           :style="{background: 'linear-gradient(' + jornada.pos.paisagem.ceu + ', ' + jornada.pos.paisagem.chao + ')'}">
        <svg class="jornada-caminho" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline class="trilha-borda" :points="jornada.trilha"/>
          <polyline class="trilha-fundo" :points="jornada.trilha"/>
          <polyline class="trilha-centro" :points="jornada.trilha"/>
        </svg>
        <span v-for="(e, k) in jornada.enfeites" :key="'e' + k" class="jornada-enfeite" aria-hidden="true"
              :style="{left: e.x + '%', top: e.y + '%'}" v-html="figura(e.emoji, 30)"></span>
        <span v-for="c in jornada.casas" :key="c.i" class="jornada-casa" aria-hidden="true"
              :class="['casa-' + c.estado, {presente: c.presente}]" :style="{left: c.x + '%', top: c.y + '%'}">
          <img v-if="c.presente" class="ui-icone" src="icones/ui/presente.webp" width="30" height="30" alt=""><span v-else-if="c.estado === 'falta'">{{ c.i + 1 }}</span><img v-else class="ui-icone" src="icones/ui/nav-inicio.webp" width="22" height="22" alt="">
        </span>
        <span class="jornada-capivara" aria-hidden="true" v-html="mascote('normal')"
              :style="{left: jornada.capivaraEm.x + '%', top: jornada.capivaraEm.y + '%'}"></span>
      </div>
      <p class="texto-centro texto-suave">Cada {{ jornada.POR_CASA }} <img class="ui-icone" src="icones/ui/estrela.webp" width="20" height="20" alt="estrelas"> que você ganha, a capivara anda uma casinha.</p>
    </div>
`;
