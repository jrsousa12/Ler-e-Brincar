# Diretrizes de Eficiência de Contexto e Tokens

> **IDIOMA — REGRA Nº 1**: responder **sempre e somente em português do Brasil (PT-BR)**, em toda mensagem, do começo ao fim: respostas, resumos, avisos, perguntas, legendas de arquivos, mensagens de commit e comentários de código. Nunca em inglês, mesmo depois de trocar de modelo, de `/clear` ou de ler texto em inglês. Antes de enviar cada resposta, conferir o idioma.

Este projeto prioriza a economia de contexto e tokens. Estas diretrizes são de cumprimento obrigatório.

## 0. Contexto do Projeto

- **Projeto**: Ler-e-Brincar — app para crianças do Ensino Fundamental Anos Iniciais praticarem leitura, matemática e Língua Portuguesa.
- **Stack**: PWA estático com Vue 3 + Dexie (IndexedDB), cópia local em `vendor/`, sem npm, sem backend/login/anúncios. Publicado no GitHub Pages.
- **Usuária**: uma criança de 8 anos, em casa, com dificuldade em LP e Matemática (BNCC 2º/3º ano).
- **Comandos úteis** (detalhes dos motores: `build/CLAUDE.md`; lista dos testes: `testes/CLAUDE.md`):
  - **Publicar** (dono, 09/12): ao terminar e com testes OK, sempre mesclar no `main` e enviar, sem perguntar.
  - **Antes de cada commit**: `node build/tudo.js` (`--mudados` só o ligado ao que mudou; `--rapido` sem navegador).
  - Conteúdo: `node build/validar.js` sempre que mexer em `conteudo/`; avisos `node build/conferir.js`; ver ou alterar um item `node build/item.js lp-037` (nunca ler nem dar `grep` em `conteudo/`); catálogo `node build/catalogo.js` (consultar antes de criar; nunca editar à mão).
  - Criar conteúdo (nunca à mão): pedir a outra IA `build/pedir.js` → importar `build/importar-lp.js`/`importar-mat.js` → gerar `build/gerar-<mat|lp|historia|ordem|silabas>.js` → ajustar `build/ajustar-<lp|mat|historia|enunciado>.js`.
  - **Ampliar os temas** (onda 2: cada tema até 100, 1 pedido de até 75 por tema, rodadas de 7, resposta em `.zip`): `node build/ampliar.js` (painel) → `pedir` → **sempre enviar ao dono os `.txt` do pedido** (SendUserFile, `display: attach`, na mesma resposta; ordem dos pedidos) → dono cola na outra IA e salva as respostas → `gravar`. Vale também para `reformular.js pedir`. Detalhes em `build/CLAUDE.md`.
  - **Reformular as histórias** em parágrafos (Gemini): `node build/reformular.js` (painel) → `pedir` → Gemini devolve `lote-NN-resposta.zip` → `gravar`. Detalhes em `build/CLAUDE.md`.
  - Outros motores: desenhos por imagem do Gemini `build/vetorizar.js` (feito, 27/11); desenhos `build/colorir.js` + peças aprendidas `build/aprender.js`; BNCC `build/bncc.js`; brincadeira nova `build/nova-brincadeira.js`; varredura do código `build/varrer.js`; exportar para o app "Estude com a Clau" `build/exportar-clau.js` (fusão adiada; mapa em `FUSAO.md`).
  - Offline: `node testes/t_offline.js` (lista do `sw.js`, manifesto, app sem internet). Ao mudar arquivo do app, aumentar `VERSAO` em `sw.js` e incluir o arquivo novo na lista. Ícones: `node build/icones.js`
  - Arquivo único: `node build/arquivo-unico.js` junta o app num só `.html` (CSS, JS, fontes embutidos; sem service worker) → `build/previas/ler-e-brincar.html`
  - Robô do GitHub (`.github/workflows/verificar.yml`, autorizado 19/11): a cada envio, roda o validador e baixa Vue/Dexie e as fontes para `vendor/` se faltarem (faz commit sozinho: dar `git pull` depois).
- **Estrutura**: `index.html` (só a casca), `css/` (base, `pecas/`, `telas/`, temas), `js/app.js` (junta tudo) + `js/telas/` (comportamento de cada tela) + `js/moldes/` (HTML de cada tela), `js/respostas.js` (regra única de resposta certa), `js/sorteio.js` (sorteia a ordem dos botões a cada vez; o conteúdo não muda), `js/pergunta.js` (responder com nova tentativa), `js/rodada.js` (kit de rodada das brincadeiras), `js/rolagem.js` (desce até a resposta) e `js/voltar.js` (voltar do celular; teste `t_rolagem`), `js/ondeparou.js` (reabre na mesma pergunta; teste `t_ondeparou`), `js/missao.js`, `js/caderno.js` (caderno de erros: volta na missão até 2 acertos seguidos; pesa habilidades fracas), `js/nivel.js` (nível por habilidade e por brincadeira, `niveis: N` no kit de rodada: 4 de 5 sobe, 2 erros desce; teste `t_nivel`) + `js/nomeshab.js` (nome curto de cada habilidade), `js/backup.js` (cópia de segurança), `js/jornada.js` + `js/telas/jornada.js` (Mapa da jornada em Prêmios: 10 ⭐ = 1 casinha; teste `t_jornada`), `js/cuidar.js` + `js/capivara-roupas.js` (Cuidar da capivara: roupinhas e frutas liberadas por estrelas, `ctx.roupa`; teste `t_cuidar`), `js/album.js` + `js/telas/album.js` (Álbum de figurinhas em Prêmios: uma por habilidade dominada; teste `t_album`), `js/sequencia.js` + `js/telas/sequencia.js` (cartão de dias seguidos no Início, sem castigo; teste `t_sequencia`), `js/resumosemana.js` (Resumo da semana na área do responsável; teste `t_resumosemana`), `js/telas/materias.js` (telas Português/Matemática/Prêmios; `LB.materiaDe` diz onde fica cada brincadeira; teste `t_materias`), `js/telas/topo.js` (título do cabeçalho; o Voltar de cada tela vai para o cabeçalho via `<teleport to="#slot-voltar">`), `js/telas/confirmar.js` (caixa "Tem certeza?": usar `ctx.perguntar`, nunca `confirm`), `js/telas/aparelho.js` (instalar, versão nova, tela cheia), `js/voz.js`, `js/festa.js` (confete, som, vibração), `js/tentativas.js`, `conteudo/` (um item por linha; ver e alterar só com `build/item.js`), `vendor/` (Vue e Dexie locais).
- **Convenções**: nomes e comentários em português. Esquemas do conteúdo e regras pedagógicas: `original-deepseek/script-gerador-conteudo.md`. `original-deepseek/` é só consulta, não editar.
- **Pendências** (só o que falta; feito vai para `HISTORICO.md`): Contínua: Fase 5 (uso real, anotar em `NOTAS.md`).
  - **PRÓXIMA TAREFA**: Ampliação onda 2 (aprovada 10/12): levar os 35 temas abaixo de 100 até 100 questões, ~5 rodadas de 7 (`node build/ampliar.js`).
- **Ao concluir um item**: movê-lo para `HISTORICO.md` (com a data) e tirá-lo do `PLANO.md` e desta lista, no mesmo commit.
- **Referências visuais**: mascote em `js/mascote.js` (`mascote('normal'|'feliz'|'festa')`; capivara em SVG feita pelo código: `js/capivara.js` + peças `capivara-pelo`, `-patas`, `-rosto`; animações em `css/movimento.css`); celebrações em `js/telas/selonovo.js` (teste `t_celebracoes`); tablet em `css/tablet.css`; capturas `node build/capturas.js [tablet]` → `build/previas/capturas-*.png`; provar que o CSS não mudou a tela: `node build/antes-depois.js antes` → mexer → `depois`; regras de CSS (base, `pecas/`, `telas/`, ajustes por cima) em `css/CLAUDE.md`.
- **Voz**: `js/voz.js` (voz natural, frase por frase; escolha da voz nos Ajustes; teste `testes/t_voz.js`).
- **Público**: o dono é professor e não programa; explicar em português simples.

> Mantenha esta seção curta. Regras de um domínio vão no `CLAUDE.md` do subdiretório.

---

## 1. Modularização e Limite de Tamanho de Arquivo

- **Limite**: nenhum arquivo de código acima de **300 linhas**; ideal abaixo de **200**.
- **Ação corretiva**: ao ler um arquivo acima do limite, a primeira tarefa é **propor um plano de modularização** antes de qualquer outra edição.
- **Arquivos de dados** (linhas longas, gerados, bancos): o critério é o tamanho, não as linhas. Nunca ler inteiro; localizar com `grep` e ler só o trecho. Se as linhas forem enormes (o `grep` traz tudo), usar o **motor de item único** (seção 8): nunca ler nem dar `grep` nesses arquivos.
- **Exceções toleradas**: nenhuma.
- **Novas funcionalidades**: já nascem em módulos pequenos, uma responsabilidade por arquivo.

## 2. Hierarquia de Contexto (CLAUDE.md)

- **Raiz**: só regras globais, comandos e convenções.
- **Subdiretórios**: um `CLAUDE.md` por pasta-chave, com as regras daquele domínio e suas exceções locais.
- **Concisão**: bullets e cabeçalhos; nada de prosa longa.

## 3. Edição e Leitura de Código

- **Edições cirúrgicas**: editar o trecho, não reescrever o arquivo.
- **Leitura sob demanda**: só os arquivos/trechos da tarefa, com `grep` e intervalos de linhas. O dono pode indicar arquivos com `@nome`.
- **Plano antes do código**: em tarefas complexas, descrever os passos e validar com o dono antes de mexer.
- **Motores para tarefas repetitivas**: se uma tarefa se repete (gerar, converter, conferir ou corrigir em lote), criar um script (motor) que a faça, em vez de refazê-la à mão a cada vez; depois, só rodar o motor e ler o resumo da saída (tipos na seção 8).

## 4. Higiene de Comandos

- **Silenciar** comandos barulhentos (`-q`, `--silent`) ou filtrar (`| grep -E "(FAIL|PASS|Error)"`).
- **Saída concisa**: nunca despejar logs inteiros no contexto.

## 5. Protocolo de Sessão

- **Mudança de assunto** → lembrar o dono de usar `/clear`.
- **Mesma tarefa, conversa longa** → sugerir `/compact` com direcionamento (ex.: `/compact mantenha as decisões e os arquivos alterados`).
- Só o dono pode executar `/clear` e `/compact`.
- **Modelo indicado** (acordo com o dono, 19/11/2026): ao receber cada tarefa, dizer em uma linha qual modelo basta e por quê, antes de começar:
  - **Haiku**: trocar texto, valor, cor; dúvida rápida; rodar um comando ou motor pronto.
  - **Sonnet**: criar ou ajustar uma tela/atividade, corrigir erro comum, gerar conteúdo seguindo molde.
  - **Opus**: planejar, decidir estrutura, criar motor novo, erro difícil, mudança em vários arquivos.
  - Se o modelo atual for maior que o necessário, sugerir `/model` para trocar; o dono decide.

## 6. Vigia de Contexto

- **Alertar** quando: um arquivo em edição se aproxima de 300 linhas; a conversa acumula informação repetida; houver releitura desnecessária; a mesma tarefa for feita à mão pela 2ª ou 3ª vez (propor um motor, seção 8).
- **Como**: uma frase com o motivo + a ação (`/compact`, `/clear` ou modularizar).
- **Regra de ouro**: nunca editar arquivo acima do limite sem **perguntar** antes. A decisão é sempre do dono.

## 7. Manutenção deste Arquivo

- Manter abaixo de **200 linhas**; o excedente vai para os `CLAUDE.md` dos subdiretórios.
- Revisar a cada mudança estrutural (nova stack, módulo ou fluxo de build).

## 8. Motores e Automações

Motor = script que faz o trabalho pesado e devolve só um resumo curto. Criar quando a tarefa se repete; propor ao dono antes (plano aprovado), registrar em "Comandos úteis" (seção 0) e manter cada motor pequeno (seção 1). Tipos que valem a pena:

- **Comando único de build**: um script que roda tudo em ordem (montar, versionar, validar, gerar docs), cada etapa com `| tail -2`.
- **Validador/auditor**: confere dados em lote (formato, cálculo, unidades, links) e lista só os erros.
- **Gerador de conteúdo**: cria itens novos (questões, páginas, registros) a partir de dados mínimos, já conferidos.
- **Motor de teoria e de cálculo** (projetos com questões): um motor de cada tipo para todas as áreas + uma ficha de dados por área (erros típicos e ideias erradas comuns). Calibrar = editar a ficha. Receita: `motor-teoria.md` do protocolo-token.
- **Moldes e kit de peças**: partes prontas reaproveitáveis; o novo se monta com elas, nunca recopiando código.
- **Catálogo/índice**: gera um `.md` curto do que já existe (chave + frase), para achar o que reaproveitar sem abrir arquivos grandes.
- **Extrator de dados**: exporta só o pedaço necessário (ex.: JSON de um banco), em vez de ler o arquivo inteiro.
- **Motor de item único** (dados em linhas enormes): mostra um item pelo id (`ID`, `-c campos`), busca por texto (`--busca`), altera (`campo=texto`, `campo:=json`, `-x campo`) trocando só o trecho do item, com teste guardado. Receita: `motor-questao.md` do protocolo-token.
- **Correção em lote**: acha e corrige um mesmo erro em todos os arquivos de uma vez.
- **Gerados automáticos**: versão, tabelas do README, listas; nunca editar à mão (anotar na seção 0).
- **Testes guardados**: todo teste criado numa tarefa vira arquivo permanente (um por assunto, ex.: `testes/t_<assunto>`), nunca descartável. Antes de criar, procurar um teste existente e ampliá-lo; não reescrever testes que já existem.
- **Testes seletivos**: um mapa "arquivo alterado → testes ligados" escolhe só os testes fundamentais da tarefa (incluído ou modificado); teste novo entra no mapa na hora. Suíte completa só no fim da tarefa ou antes de publicar.
- **Ajudantes comuns de teste**: abrir navegador, simular serviço externo etc. num só módulo usado por todos os testes.
- **Revisão em lote**: capturas/relatórios de muitos itens de uma vez, em vez de um por um.
- **Memória do projeto**: listas de ideias e pendências (`IDEIAS.md`, `NOTAS.md`) para não redescobrir decisões. Quando passarem de ~150 linhas, mover o que já foi feito para um arquivo de histórico.
- **Travas e barra**: `.claude/settings.json` + `.claude/hooks/` impedem ler dados enormes direto e mostram o % do contexto usado (receita: `travas-e-barra.md` do protocolo-token).
- **Instalado aqui**: barra de contexto (`.claude/settings.json` + `.claude/hooks/barra-contexto.sh`). Motor de item único: `build/item.js` (lp, mat, historias, colorir, silabas, ordem). Trava de dados (23/11): `.claude/hooks/bloquear-bancos.sh` + `permissions.deny` barram ler `conteudo/colorir.js` e `historias.js` direto.

## 9. Recursos de Apoio (criar quando o projeto pedir)

- **Modelos e exemplos**: esqueletos gerados por comando e uma pasta `exemplos/`; começar copiando, nunca do zero.
- **Cache de consultas externas**: guardar páginas/respostas da internet já consultadas e reusá-las, em vez de buscar de novo.
- **Lista de fontes confiáveis**: arquivo com os sites aceitos; dispensa pesquisar fontes a cada tarefa.
- **Registro do que já foi feito**: arquivo (ex.: `.jsonl`) com os itens já aplicados; não refazer nem reconferir.
- **Guias passo a passo**: receitas curtas em `.md` para cada processo repetido; seguir a receita em vez de redescobrir.
- **Fonte única da verdade**: cada lista (itens, páginas, configurações) num só arquivo, lido por todos os scripts.
- **Relatórios em arquivo**: saída longa vai para um `.md`/`.txt`; na conversa, só o resumo.


## 10. Dicas para o Dono (lembrar quando couber, em uma frase)

- Uma tarefa por conversa; `/clear` ao trocar de assunto.
- Indicar o arquivo com `@nome` quando souber qual é.
- Pedidos diretos ("faça X em Y"); responder "sim"/"não" às perguntas basta.
- Tarefa simples (corrigir um texto, trocar um valor): `/model` com Sonnet ou Haiku; Opus para planos e tarefas difíceis.
- Olhar a barra de contexto embaixo: perto de 50%, `/compact`; ao terminar o assunto, `/clear`.
- Decisões tomadas ficam anotadas (`NOTAS.md`), para não serem perguntadas de novo.

