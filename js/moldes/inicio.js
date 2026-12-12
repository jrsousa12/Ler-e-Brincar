// Molde (HTML do Vue): Tela inicial — mascote com balão, missão do dia em destaque e 3 botões grandes (Português, Matemática, Prêmios).
LB.moldes = LB.moldes || {};
LB.moldes.inicio = `
    <div v-if="tela === 'home'" class="tela-inicio">
      <div class="mascote-saudacao">
        <button class="mascote-botao" :class="{festa: missaoCompleta}" @click="ouvir(fraseMascote)"
                aria-label="Ouvir a mascote" v-html="mascote(missaoCompleta ? 'festa' : 'normal')"></button>
        <div class="balao-mascote">{{ fraseMascote }}</div>
      </div>
      <div class="card card-missao" role="button" tabindex="0" @click="abrirMissao" @keydown.enter.prevent="abrirMissao" @keydown.space.prevent="abrirMissao">
        <div class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" :src="missaoCompleta ? 'icones/ui/medalha.webp' : 'icones/ui/missao.webp'" width="30" height="30" alt=""></span>{{ missaoCompleta ? 'Missão completa!' : 'Missão do dia' }}</div>
        <div class="mini-trilha">
          <span v-for="(p, i) in passosMissao" :key="i" :class="{feito: p.feito}"><template v-if="p.feito">✓</template><img v-else class="ui-icone" :src="p.icone" width="24" height="24" alt=""></span>
        </div>
        <div class="meta-dia"><span>Meta do dia: <b>{{ passosFeitos }} de {{ passosMissao.length }}</b> passos</span>
          <span class="contador-estrelas"><img class="ui-icone" src="icones/ui/estrela.webp" width="20" height="20" alt="estrelas"> {{ estrelas }}</span></div>
        <div class="barra-meta" aria-hidden="true"><i :style="{ width: (passosMissao.length ? passosFeitos / passosMissao.length * 100 : 0) + '%' }"></i></div>
        <div class="btn-primario btn-comecar" v-if="!missaoCompleta">{{ passosFeitos ? '▶ Continuar' : '▶ Começar' }}</div>
      </div>
      <div class="card card-sequencia" role="button" tabindex="0" @click="sequencia.ouvir" @keydown.enter.prevent="sequencia.ouvir" @keydown.space.prevent="sequencia.ouvir" :aria-label="sequencia.titulo + '. ' + sequencia.frase">
        <div class="sequencia-topo">
          <span class="sequencia-titulo" :class="{acesa: sequencia.seguidos > 0}"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/fogo.webp" width="28" height="28" alt=""></span>{{ sequencia.titulo }}</span>
          <span v-if="sequencia.recorde > 0" class="sequencia-recorde"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/nav-premios.webp" width="20" height="20" alt=""></span>Recorde: {{ sequencia.recorde }}</span>
        </div>
        <div class="sequencia-dias" aria-hidden="true">
          <span v-for="d in sequencia.dias" :key="d.data" class="sequencia-dia" :class="{feito: d.feito, hoje: d.hoje}">
            <i><img v-if="d.feito" class="ui-icone" src="icones/ui/fogo.webp" width="26" height="26" alt=""></i><small>{{ d.hoje ? 'hoje' : d.letra }}</small>
          </span>
        </div>
        <p class="sequencia-frase">{{ sequencia.frase }}</p>
      </div>
      <div class="card card-caderno" v-if="noCaderno > 0" role="button" tabindex="0" @click="abrirMissao" @keydown.enter.prevent="abrirMissao" @keydown.space.prevent="abrirMissao">
        <div class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/caderno.webp" width="28" height="28" alt=""></span>Revisão dos erros</div>
        <p>{{ noCaderno === 1 ? '1 questão' : noCaderno + ' questões' }} para rever. Elas voltam na missão até você acertar 2 vezes seguidas.</p>
      </div>
      <div class="grade-menu">
        <button class="bloco-menu ler" @click="irPara('portugues')"><span><img class="ui-icone" src="icones/ui/portugues.webp" width="64" height="64" alt=""></span>Português</button>
        <button class="bloco-menu brincar" @click="irPara('matematica')"><span><img class="ui-icone" src="icones/ui/matematica.webp" width="64" height="64" alt=""></span>Matemática</button>
        <button class="bloco-menu selos" @click="irPara('premios')"><span><img class="ui-icone" src="icones/ui/premios.webp" width="64" height="64" alt=""></span>Prêmios</button>
      </div>
    </div>
`;
