// Molde (HTML do Vue): Barra de navegação de baixo com ícones adesivos.
LB.moldes = LB.moldes || {};
LB.moldes.navegacao = `
  <nav class="nav-inferior" v-if="!portaoAberto">
    <a @click="irPara('home')" :class="{ativo: area === 'home'}"><span class="icone"><img class="ui-icone" src="icones/ui/nav-inicio.webp" width="26" height="26" alt=""></span>Início</a>
    <a @click="irPara('brincar')" :class="{ativo: area === 'brincar'}"><span class="icone"><img class="ui-icone" src="icones/ui/nav-brincar.webp" width="26" height="26" alt=""></span>Brincar</a>
    <a @click="irPara('premios')" :class="{ativo: area === 'premios'}"><span class="icone"><img class="ui-icone" src="icones/ui/nav-premios.webp" width="26" height="26" alt=""></span>Prêmios</a>
    <a @click="abrirPortao" class="nav-ajustes" role="button" aria-label="Ajustes (área dos adultos)"><span class="icone"><img class="ui-icone" src="icones/ui/nav-ajustes.webp" width="26" height="26" alt=""></span>Ajustes</a>
  </nav>
</div>
`;
