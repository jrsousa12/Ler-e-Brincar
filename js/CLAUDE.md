# js/: mapa dos arquivos

> Movido do `CLAUDE.md` da raiz. Nomes e comentários em português; arquivo abaixo de 300 linhas.

- `js/app.js` (junta tudo) + `js/telas/` (comportamento de cada tela) + `js/moldes/` (HTML de cada tela)
- `js/respostas.js` (regra única de resposta certa)
- `js/sorteio.js` (sorteia a ordem dos botões a cada vez; o conteúdo não muda)
- `js/pergunta.js` (responder com nova tentativa)
- `js/rodada.js` (kit de rodada das brincadeiras)
- `js/metajogo.js` (meta e % de cada jogo: banco fechado inteiro, ou 3 desafios limpos por dia; ✓ sai ao virar o dia; teste `t_metajogo`; cada item de banco tem número fixo: Rimas `rm-GG-PP`, Frase `fr-NNN`, Pontuação `pt-NNN`, Ortografia `or-NNN`, Sílabas/Ditado/Letra que falta = id da palavra; registro `ctx.progresso[jogo] = {ok, vistos}`; as listas só crescem no fim para os números não mudarem)
- `js/equilibrio.js` (posição da certa equilibrada)
- `js/rolagem.js` (desce até a resposta) e `js/voltar.js` (voltar do celular; teste `t_rolagem`)
- `js/ondeparou.js` (reabre na mesma pergunta; teste `t_ondeparou`)
- `js/missao.js`
- `js/caderno.js` (caderno de erros: volta na missão até 2 acertos seguidos; pesa habilidades fracas)
- `js/nivel.js` (nível por habilidade e por brincadeira, `niveis: N` no kit de rodada: 8 das últimas 10 sobe, 2 erros seguidos desce; teste `t_nivel`) + `js/nomeshab.js` (nome curto de cada habilidade)
- `js/backup.js` (cópia de segurança)
- `js/jornada.js` + `js/telas/jornada.js` (Mapa da jornada em Prêmios: 10 ⭐ = 1 casinha; teste `t_jornada`)
- `js/cuidar.js` + `js/capivara-roupas.js` (Cuidar da capivara: roupinhas e frutas liberadas por estrelas, `ctx.roupa`; teste `t_cuidar`)
- `js/album.js` + `js/telas/album.js` (Álbum de figurinhas em Prêmios: uma por habilidade dominada; teste `t_album`)
- `js/sequencia.js` + `js/telas/sequencia.js` (cartão de dias seguidos no Início, sem castigo; teste `t_sequencia`)
- `js/resumosemana.js` (Resumo da semana na área do responsável; teste `t_resumosemana`)
- `js/telas/materias.js` (telas Português/Matemática/Prêmios; brincadeiras em grupos por assunto no molde `js/moldes/materias.js`; `LB.materiaDe` diz onde fica cada brincadeira; teste `t_materias`)
- `js/telas/topo.js` (título do cabeçalho; o Voltar de cada tela vai para o cabeçalho via `<teleport to="#slot-voltar">`)
- `js/telas/confirmar.js` (caixa "Tem certeza?": usar `ctx.perguntar`, nunca `confirm`)
- `js/telas/aparelho.js` (instalar, versão nova, tela cheia)
- `js/voz.js`
- `js/festa.js` (confete, som, vibração) + `js/elogios.js` (`LB.elogio()`: elogio sorteado do acerto, sem repetir; usar em toda brincadeira nova; teste `t_elogios`)
- `js/escritacerta.js` (perguntas de "qual a escrita certa": a voz lê só a pergunta; regras também do motor `build/figuras-lp.js`)
- `js/tentativas.js`
