# Notas do uso real (Fase 5)

Anote aqui o que observar quando a criança usar o app. Pode ser curto e do seu jeito.
Depois, peça ao Claude: "leia o NOTAS.md e ajuste" — ele corrige em tarefas pequenas.
Quando uma nota for resolvida, ela sai daqui e vai para `docs/HISTORICO.md` (com a data).

## Como anotar (uma linha por observação)
`data | atividade | o que aconteceu | ideia de ajuste (se tiver)`

Exemplos:
- `25/11 | Mercadinho | errou o troco 3 vezes e desistiu | começar com troco menor`
- `25/11 | História 5 | achou o texto comprido | dividir em 2 partes`
- `26/11 | Voz | a voz saiu com sotaque de Portugal no tablet | —`

## A conferir (do plano)
- [ ] Pacotes de contas (Brincar → 📦): ela entende "Pacote 1 de 3 · Pergunta 1 de 4"? 3 pacotes de 4 cansam ou estão bons? As frases longas e as opções em coluna ficam fáceis de ler? Se aprovar, dá para fazer o mesmo com Português.

## Onde trava (dificuldade)

## O que acha chato

## O que repete (gosta)

## Outras ideias

## Decisões tomadas (para não perguntar de novo)
- 10/12: pedidos ao Gemini vão em `.txt`; o roteiro pede que o Gemini devolva a resposta em `.zip` (ex.: `lote-02-resposta.zip`).
- 24/11: a voz do aparelho fala em português do Brasil (conferido pelo dono).
- 24/11: a impressão dos desenhos funciona no tablet e no celular (conferido pelo dono).
- 09/12: toda tarefa concluída (testes OK) sobe ao `main` sem perguntar: commit na branch da sessão, depois mesclar no `main` e enviar.

## 07/12 — Protocolo de correção da ampliação
Decisão do dono: lotes barrados pelo `gravar` são corrigidos pelo Claude na própria sessão (não voltam ao Gemini). Detalhes em `build/CLAUDE.md`.
