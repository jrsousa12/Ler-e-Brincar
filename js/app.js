// Monta o app: estado comum, navegação, salvar/carregar progresso e junta as telas (js/telas/).
(function () {
  'use strict';
  if (typeof Vue === 'undefined') {
    document.getElementById('app').innerHTML =
      '<div style="padding:24px;font-family:sans-serif;color:#d9534f"><h2>❌ O app não carregou</h2>' +
      '<p>Falta o arquivo vendor/vue.global.prod.js. Avise o responsável.</p></div>';
    return;
  }
  const { createApp, ref, watch, onMounted } = Vue;

  LB.CONTEUDO = { stories: LB.historias, activities: [...LB.lp, ...LB.mat], colorir: LB.colorir };
  const AJUSTES_PADRAO = { dislexia: false, tamanho: 'medio', vozAuto: true, velocidade: 0.9, nomeVoz: '', som: true, vibrar: true, reduzirMovimento: false, tema: 'clau', temaV: 3, modoCor: 'auto', ultimaCopia: '', foco: '' };

  // Junta os moldes das telas (js/moldes/) num só HTML.
  const m = LB.moldes;
  const molde = m.cabecalho +
    '<div class="container" v-if="!portaoAberto">' + m.versao +
    m.inicio + m.materias + m.missao + m.historias + m.atividades + m.silabas + m.memoria + m.somfigura + m.mercado + m.trem + m.ordem + m.pacote + m.relogio + m.regua + m.formas + m.grafico + m.ditado + m.letrafalta + m.ortografia + m.frase + m.rimas + m.pontuacao + m.dourado + m.metade + m.reta + m.parimpar + m.colorir + m.selos + m.jornada + m.cuidar + m.album + m.responsavel + m.ajustes + m.backup +
    '</div>' + m.portao + m.navegacao + m.confirmar + m.selonovo;

  const App = {
    template: molde,
    setup() {
      // Estado comum a todas as telas
      const ctx = {
        tela: ref('home'),
        estrelas: ref(0),
        concluidos: ref({}),
        progresso: ref({}),       // meta de cada jogo (js/metajogo.js): itens do banco já acertados ou desafios de hoje
        ajustes: ref({ ...AJUSTES_PADRAO }),
        missao: ref(null),        // missão de hoje (js/missao.js)
        diasMissao: ref([]),      // datas com missão completa
        passoAtivo: ref(null),    // passo da missão em andamento (null = fora da missão)
        caderno: ref(LB.caderno.vazio()), // caderno de erros e pontos fracos (js/caderno.js)
        selosVistos: ref(null),   // selos já mostrados na festa (js/telas/selonovo.js)
        roupa: ref({ ...LB.cuidar.ROUPA_VAZIA }), // o que a capivara veste (js/cuidar.js)
        ondeParou: ref(null)      // história/atividade aberta, para continuar ao reabrir (js/ondeparou.js)
      };
      ctx.marcarConcluido = (id) => {
        if (!ctx.concluidos.value[id]) ctx.concluidos.value = { ...ctx.concluidos.value, [id]: true };
      };
      // Anota no caderno; se o nível da habilidade subiu (js/nivel.js), faz festa (js/telas/selonovo.js).
      const trocarCaderno = (novo, h) => {
        const antes = ctx.caderno.value;
        ctx.caderno.value = novo;
        if (h && LB.nivel.subiu(antes && antes.niv, novo.niv, h) && ctx.festejarNivel) ctx.festejarNivel(h);
      };
      ctx.anotarCaderno = (item, deprimeira) => trocarCaderno(
        LB.caderno.anotar(ctx.caderno.value, item, deprimeira, new Date().toISOString().slice(0, 10)), item.habilidadeBNCC);
      ctx.anotarHabilidade = (habilidade, deprimeira) =>
        trocarCaderno(LB.caderno.anotarHabilidade(ctx.caderno.value, habilidade, deprimeira), habilidade);
      ctx.anotarNivel = (chave, deprimeira) =>   // nível próprio de uma brincadeira (js/rodada.js)
        trocarCaderno(LB.caderno.anotarNivel(ctx.caderno.value, chave, deprimeira), chave);
      ctx.ouvir = (texto) => LB.voz.falar(texto);
      ctx.falarSozinho = (texto) => { if (ctx.ajustes.value.vozAuto) LB.voz.falar(texto); };

      const confirmar = LB.usarConfirmar(ctx); // cria ctx.perguntar
      const historias = LB.usarHistorias(ctx);
      ctx.irPara = (t) => {
        LB.voz.parar();
        ctx.tela.value = t;
        ctx.passoAtivo.value = null;
        historias.zerar();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      // Voltar: dentro da missão volta para a trilha; fora, para a lista indicada.
      ctx.voltar = (padrao) => ctx.irPara(ctx.passoAtivo.value !== null ? 'missao' : padrao);

      const atividades = LB.usarAtividades(ctx);
      const colorir = LB.usarColorir(ctx);
      ctx.abrir = { historia: historias.abrirHistoria, atividade: atividades.abrirAtividade, colorir: colorir.abrirColorir };
      const missao = LB.usarMissao(ctx);
      const ondeParou = LB.usarOndeParou(ctx, historias, atividades);
      ctx.diasSeguidos = missao.diasSeguidos;
      ctx.terminarItem = (padrao) => {
        if (ctx.passoAtivo.value !== null) missao.marcarPasso(ctx.passoAtivo.value);
        ctx.voltar(padrao);
      };

      // Progresso guardado: um lugar só para ler e trocar (usado ao salvar, abrir e na cópia de segurança).
      ctx.estadoAtual = () => ({
        estrelas: ctx.estrelas.value, concluidos: ctx.concluidos.value, progresso: ctx.progresso.value, ajustes: ctx.ajustes.value,
        missao: ctx.missao.value, diasMissao: ctx.diasMissao.value, caderno: ctx.caderno.value,
        selosVistos: ctx.selosVistos.value, roupa: ctx.roupa.value, ondeParou: ctx.ondeParou.value
      });
      ctx.aplicarEstado = (est) => {
        ctx.estrelas.value = est.estrelas || 0;
        ctx.concluidos.value = est.concluidos || {};
        ctx.progresso.value = est.progresso || {};
        ctx.ajustes.value = { ...AJUSTES_PADRAO, ...(est.ajustes || {}) };
        // 12/12: Clau vira o padrão para todos, uma vez só (temaV 3). Depois disso vale a escolha de cada um nos Ajustes.
        // (temaV 2, de 09/12, mandava só quem estava no Azul; a versão 3 manda todos.)
        if ((ctx.ajustes.value.temaV || 0) < 3) { ctx.ajustes.value.tema = 'clau'; ctx.ajustes.value.temaV = 3; }
        ctx.missao.value = est.missao || null;
        ctx.diasMissao.value = est.diasMissao || [];
        ctx.caderno.value = est.caderno || LB.caderno.vazio();
        ctx.selosVistos.value = est.selosVistos || null;
        ctx.ondeParou.value = est.ondeParou || null;
        ctx.roupa.value = LB.cuidar.limpar(est.roupa, ctx.estrelas.value);
        LB.metaJogo.virarDia(ctx);
        missao.garantir();
        ctx.prepararSelos();
      };
      watch([ctx.estrelas, ctx.concluidos, ctx.progresso, ctx.ajustes, ctx.missao, ctx.diasMissao, ctx.caderno, ctx.selosVistos, ctx.roupa, ctx.ondeParou],
        () => LB.banco.salvarEstado(ctx.estadoAtual()), { deep: true });
      watch(() => ctx.ajustes.value.foco, () => { if (ctx.missao.value) missao.garantir(); }); // foco novo: refaz a missão não começada
      watch(() => ctx.ajustes.value.velocidade, v => LB.voz.mudarVelocidade(v), { immediate: true });
      watch(() => ctx.ajustes.value.nomeVoz, n => LB.voz.usar(n), { immediate: true });

      onMounted(async () => {
        const est = await LB.banco.carregarEstado();
        if (est) ctx.aplicarEstado(est);
        else { missao.garantir(); ctx.prepararSelos(); }
        ondeParou.retomar();   // volta à pergunta em que a criança estava
        LB.banco.pedirGuarda();
      });

      const selos = LB.usarSelos(ctx);
      const jornada = LB.usarJornada(ctx);
      // Festas: selos + trechos completos da jornada (js/jornada.js) + figurinhas do álbum (js/album.js)
      const seloNovo = LB.usarSeloNovo(ctx, Vue.computed(() => [...selos.selos.value, ...LB.jornada.chegadas(ctx.estrelas.value),
        ...LB.album.festas(ctx.caderno.value && ctx.caderno.value.niv)]));
      LB.usarVoltarAparelho(ctx);   // voltar do celular = "← Voltar" da tela (js/voltar.js)

      return {
        conteudo: LB.CONTEUDO,
        mascote: h => LB.mascote.desenho(h, ctx.roupa.value),
        icone: (nome, tam) => LB.icones.svg(nome, tam),
        figura: (emoji, tam) => LB.icones.figura(emoji, tam),
        figurasTexto: (str, tam) => LB.icones.texto(str, tam),
        descreverApoio: ap => !ap ? '' : ('Apoio visual: ' + [ap.esquerda, ap.operador, ap.direita].filter(Boolean).join(' ')),
        textoPergunta: (p) => LB.voz.textoPergunta(p.enunciado, LB.escritaCerta.ehEscrita(p) ? [] : p.opcoes), // escrita certa: só a pergunta
        ...ctx,
        ...historias,
        ...atividades,
        ...LB.usarMaterias(ctx, atividades),
        ...LB.usarTopo(ctx, atividades),
        ...colorir,
        ...LB.usarSilabas(ctx),
        ...LB.usarMercado(ctx),
        ...LB.usarTrem(ctx),
        ...LB.usarMemoria(ctx),
        ...LB.usarSomFigura(ctx),
        ...LB.usarParimpar(ctx),
        ...LB.usarReta(ctx),
        ...LB.usarMetade(ctx),
        ...LB.usarDourado(ctx),
        ...LB.usarPontuacao(ctx),
        ...LB.usarRimas(ctx),
        ...LB.usarFrase(ctx),
        ...LB.usarOrtografia(ctx),
        ...LB.usarLetraFalta(ctx),
        ...LB.usarDitado(ctx),
        ...LB.usarGrafico(ctx),
        ...LB.usarFormas(ctx),
        ...LB.usarRegua(ctx),
        ...LB.usarRelogio(ctx),
        ...LB.usarPacote(ctx),
        ...LB.usarOrdem(ctx),
        ...missao.publico,
        diasSeguidos: missao.diasSeguidos,
        ...selos,
        ...seloNovo,
        ...jornada,
        ...LB.usarCuidar(ctx),
        ...LB.usarAlbum(ctx),
        ...LB.usarSequencia(ctx),
        ...LB.usarAjustes(ctx),
        ...LB.usarResponsavel(ctx),
        ...confirmar,
        ...LB.usarBackup(ctx),
        ...LB.usarAparelho(ctx)
      };
    }
  };

  // LB.app: acesso ao app montado (usado pelos testes em testes/t_app.js)
  const app = createApp(App);
  app.config.errorHandler = (erro) => LB.avisoErro.tratar(erro);   // erro numa tela: aviso com "Recomeçar"
  LB.app = app.mount('#app');
})();
