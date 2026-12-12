// Molde (HTML do Vue): Missão do dia — trilha de 8 passos e o próximo passo.
LB.moldes = LB.moldes || {};
LB.moldes.missao = `
    <div v-if="tela === 'missao'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('home')">← Voltar</button></teleport>
      <div class="trilha">
        <div v-for="(p, i) in passosMissao" :key="i" class="passo"
             :class="{feito: p.feito, atual: i === proximoPasso}"><template v-if="p.feito">✓</template><img v-else class="ui-icone" :src="p.icone" width="26" height="26" alt=""></div>
      </div>
      <div class="etiqueta-linha"><span class="badge-fase">{{ passosFeitos }} de {{ passosMissao.length }} passos</span></div>
      <div v-if="!missaoCompleta && passosMissao[proximoPasso]" class="card passo-destaque" role="button" tabindex="0" @click="fazerPasso(proximoPasso)" @keydown.enter.prevent="fazerPasso(proximoPasso)" @keydown.space.prevent="fazerPasso(proximoPasso)">
        <div class="passo-emoji"><img class="ui-icone" :src="passosMissao[proximoPasso].icone" width="76" height="76" alt=""></div>
        <div class="card-titulo">{{ passosMissao[proximoPasso].rotulo }}</div>
        <button class="btn-primario btn-gigante">▶ Vamos!</button>
      </div>
      <div v-if="missaoCompleta" class="missao-completa">
        <div class="mascote-grande" v-html="mascote('festa')"></div>
        <div class="medalha-missao" aria-hidden="true"><img class="ui-icone" src="icones/ui/medalha.webp" width="72" height="72" alt=""></div>
        <h3>Missão completa!</h3>
        <div class="estrelas-premio" aria-label="Mais 3 estrelas"><span><img class="ui-icone" src="icones/ui/estrela.webp" width="28" height="28" alt=""></span><span><img class="ui-icone" src="icones/ui/estrela.webp" width="28" height="28" alt=""></span><span><img class="ui-icone" src="icones/ui/estrela.webp" width="28" height="28" alt=""></span></div>
        <p>Você ganhou 3 estrelas extras. Volte amanhã para uma nova missão.</p>
        <button class="btn-secundario" @click="irPara('recompensas')"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/nav-premios.webp" width="22" height="22" alt=""></span>Ver meus selos</button>
      </div>
    </div>
`;
