// Kit de rodada: a parte que toda brincadeira repete (sortear os desafios, "1 de 5", errar e tentar de novo,
// acertar e ganhar estrela, Próximo e Concluir). Cada brincadeira só diz o que é diferente nela.
// Uso: const r = LB.rodada(ctx, { id: 'trem', sortear: () => [...], frase: d => 'texto lido ao começar',
//        etapas: d => d.faltam,            // perguntas de cada desafio (padrão: o próprio desafio, uma só)
//        habilidade: 'EF02MA19', titulo: 'Que horas são?',   // anota cada resposta (Área do responsável) e pesa a habilidade na missão
//        opcoesFixas: true,                // botões que não podem mudar de lugar (ex.: Par/Ímpar, reta numérica)
//        niveis: 4,                        // nível próprio (js/nivel.js): sortear recebe a lista de níveis da rodada
//        aoCarregar: d => {},              // limpar o que for só da brincadeira
//        textos: { erro: (valor, d, q) => 'msg', acerto: (q, d, final) => ['msg na tela', 'frase falada'] } });
//      return { ...r.exportar('Trem') }   // abrirTrem, escolherTrem, perguntaTrem, estadoTrem...
// Equilíbrio: a resposta certa cai nos lugares por igual (js/equilibrio.js), pergunta a pergunta.
// Concluir: o jogo só vira "concluído" se a rodada toda for acertada DE PRIMEIRA (100%); a melhor % fica em ctx.progresso.
// A estrela vem só ao acertar a última pergunta de cada desafio. Teste: testes/t_rodada.js
LB.rodada = function (ctx, cfg) {
  'use strict';
  const { ref, computed } = Vue;
  const lista = ref([]);
  const indice = ref(0);
  const etapa = ref(0);           // pergunta atual dentro do desafio
  const escolha = ref(null);
  const mensagem = ref('');
  const estado = ref('');         // '', 'correto', 'tentar-novamente'
  const etapasDe = d => (cfg.etapas ? cfg.etapas(d) : null) || [d];
  let tentativa = 0;              // erros + acertos da pergunta atual (para o registro de respostas)
  let errosNaPergunta = 0;        // erros da pergunta atual (acertar de primeira = 0)
  let certasDePrimeira = 0;       // perguntas da rodada acertadas sem errar nenhuma vez
  let totalPerguntas = 0;         // perguntas da rodada (todas as etapas de todos os desafios)
  const MATERIAS = { portugues: 'lingua-portuguesa', matematica: 'matematica' };
  const somLigado = () => ctx.ajustes.value.som !== false;
  const chaveNivel = cfg.niveis ? 'jogo:' + cfg.id : null;   // nível próprio da brincadeira
  if (chaveNivel) LB.nivel.definir(chaveNivel, cfg.niveis, cfg.titulo || cfg.id);

  const atual = computed(() => lista.value[indice.value]);
  const pergunta = computed(() => atual.value ? etapasDe(atual.value)[etapa.value] : null);
  const etapaFinal = () => !!atual.value && etapa.value === etapasDe(atual.value).length - 1;
  const ultimo = computed(() => indice.value === lista.value.length - 1 && etapaFinal());

  function limpar() { escolha.value = null; mensagem.value = ''; estado.value = ''; }

  // Cada resposta vai para o registro; só a 1ª tentativa de cada pergunta pesa a habilidade no caderno.
  function registrar(acertou) {
    if (!cfg.habilidade) return;
    tentativa += 1;
    LB.tentativas.registrar({ id: cfg.id, materia: MATERIAS[(LB.materiaDe || {})[cfg.id]] || 'lingua-portuguesa',
      habilidade: cfg.habilidade, titulo: cfg.titulo || cfg.id, acertou, tentativa });
    if (tentativa === 1 && ctx.anotarHabilidade) ctx.anotarHabilidade(cfg.habilidade, acertou);   // só a 1ª resposta pesa
    if (tentativa === 1 && chaveNivel && ctx.anotarNivel) ctx.anotarNivel(chaveNivel, acertou);
  }

  // Coloca a resposta certa num lugar equilibrado (js/equilibrio.js); só mexe em pergunta de botões com `certa` e `opcoes`.
  function equilibrar(q) {
    if (cfg.opcoesFixas || !q || !Array.isArray(q.opcoes) || q.opcoes.length < 2 || q.certa === undefined || !LB.equilibrio) return;
    const igual = (a, b) => a === b || (typeof a === 'object' && JSON.stringify(a) === JSON.stringify(b));
    const i = q.opcoes.findIndex(o => igual(o, q.certa));
    if (i >= 0) q.opcoes = LB.equilibrio.colocar(q.opcoes, i);
  }

  // % de perguntas acertadas de primeira na rodada (100 = rodada perfeita).
  const percentual = () => totalPerguntas ? Math.round(100 * certasDePrimeira / totalPerguntas) : 100;

  function carregar() {
    etapa.value = 0;
    tentativa = 0;
    errosNaPergunta = 0;
    equilibrar(pergunta.value);
    limpar();
    if (cfg.aoCarregar) cfg.aoCarregar(atual.value);
    if (cfg.frase) ctx.falarSozinho(cfg.frase(atual.value));
  }

  function abrir() {
    const niv = ctx.caderno && ctx.caderno.value && ctx.caderno.value.niv;
    const sorteados = cfg.sortear(chaveNivel ? LB.nivel.rodada(niv, chaveNivel) : undefined);
    if (!sorteados || !sorteados.length) return;   // sem conteúdo: não abre a tela
    lista.value = sorteados;
    indice.value = 0;
    certasDePrimeira = 0;
    totalPerguntas = sorteados.reduce((soma, d) => soma + etapasDe(d).length, 0);
    carregar();
    ctx.tela.value = cfg.id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function errou(texto) {
    estado.value = 'tentar-novamente';
    mensagem.value = texto;
    errosNaPergunta += 1;
    registrar(false);
    LB.festa.erro(somLigado());
  }

  // Acerto: festa, voz e, se for a última pergunta do desafio, 1 estrela.
  function acertou(texto, fala) {
    estado.value = 'correto';
    if (errosNaPergunta === 0) certasDePrimeira += 1;
    mensagem.value = texto;
    if (ultimo.value && percentual() < 100) {
      mensagem.value += ' Você acertou ' + percentual() + '% de primeira. Para ganhar o ✓ do jogo, acerte tudo de primeira!';
    }
    registrar(true);
    if (etapaFinal()) ctx.estrelas.value += 1;
    LB.festa.acerto(somLigado());
    if (fala) LB.voz.falar(fala);
  }

  // Brincadeira de botões: confere o valor tocado com pergunta.certa.
  function escolher(valor) {
    if (estado.value === 'correto') return;
    escolha.value = valor;
    const q = pergunta.value, d = atual.value;
    if (valor !== q.certa) return errou(cfg.textos.erro(valor, d, q));
    const [texto, fala] = cfg.textos.acerto(q, d, etapaFinal());
    acertou(texto, fala);
  }

  function seguir() {
    if (!etapaFinal()) { etapa.value += 1; tentativa = 0; errosNaPergunta = 0; equilibrar(pergunta.value); limpar(); }
    else if (indice.value < lista.value.length - 1) { indice.value += 1; carregar(); }
  }

  function concluir() {
    const pct = percentual();
    if (ctx.anotarProgresso) ctx.anotarProgresso(cfg.id, pct);   // guarda a melhor rodada (barra de % nos cartões)
    if (pct === 100) ctx.marcarConcluido(cfg.id);                // só conclui com 100% de primeira
    ctx.terminarItem((LB.materiaDe || {})[cfg.id] || 'home');   // volta para a matéria (js/telas/materias.js)
  }

  const kit = { lista, indice, etapa, escolha, mensagem, estado, atual, pergunta, ultimo, abrir, carregar, limpar, errou, acertou, escolher, seguir, concluir, percentual };

  // Nomes para o molde, com o nome da brincadeira no fim: exportar('Trem') → indiceTrem, abrirTrem...
  kit.exportar = function (nome) {
    const saida = {};
    ['lista', 'indice', 'etapa', 'escolha', 'mensagem', 'estado', 'atual', 'pergunta', 'ultimo', 'abrir', 'escolher', 'seguir', 'concluir']
      .forEach(k => { saida[k + nome] = kit[k]; });
    return saida;
  };
  return kit;
};

// Embaralha uma cópia da lista (a original não muda). Usado pelas brincadeiras para sortear.
LB.rodada.embaralhar = function (lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};
