// Molde (HTML do Vue): Barra de navegação de baixo com ícones SVG.
LB.moldes = LB.moldes || {};
LB.moldes.navegacao = `
  <nav class="nav-inferior" v-if="!portaoAberto">
    <a @click="irPara('home')" :class="{ativo: area === 'home'}"><span class="icone" v-html="icone('inicio', 24)"></span>Início</a>
    <a @click="irPara('brincar')" :class="{ativo: area === 'brincar'}"><span class="icone" v-html="icone('brincar', 24)"></span>Brincar</a>
    <a @click="irPara('premios')" :class="{ativo: area === 'premios'}"><span class="icone" v-html="icone('premios', 24)"></span>Prêmios</a>
    <a @click="abrirPortao" class="nav-ajustes" role="button" aria-label="Ajustes (área dos adultos)"><span class="icone" v-html="icone('ajustes', 24)"></span>Ajustes</a>
  </nav>
</div>
`;
