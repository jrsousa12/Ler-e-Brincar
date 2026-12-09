# Plano do Ler & Brincar

Só o que falta fazer e os planos futuros. O que já foi feito está em `HISTORICO.md`.
Regra: ao concluir um item, movê-lo para `HISTORICO.md` (com a data) e tirá-lo daqui e do `CLAUDE.md`.

## Decisões que valem sempre (19/11/2026)
- Usuária: **uma criança de 8 anos, em casa**, com dificuldade em Português e Matemática.
- Base: **Vue 3 + Dexie**, com cópia guardada no app (funcionar sem internet).
- Originais do DeepSeek em `original-deepseek/` (só consulta, não editar).
- Fase 6: fora do app desafio com tempo, PIN, relatório cifrado, vários alunos, tema escuro.

### Fase 5 — Ajustes pelo uso real (contínua)
- O dono observa a criança usando e anota em `NOTAS.md`; ajustes em tarefas pequenas.

### Reestruturação + Fase 10 — plano aprovado pelo dono em 27/11
Decisões: menu **por matéria**; estilo **o atual, mais caprichado**; expansão **só a Fase 10**. Fazer na ordem (A a D feitas, ver `HISTORICO.md`): nada pendente.

### Fase 14 — Novas brincadeiras e motivação (escolhido pelo dono em 09/12)
Regra: uma etapa por conversa, na ordem; cada brincadeira nasce pelo `build/nova-brincadeira.js` (kit de rodada, `niveis`, `LB.materiaDe`, teste próprio). Modelo: Sonnet, salvo onde diz Opus.
- **Português** (prioridade: o que mais trava no 3º ano):
  1. Ortografia R/RR, S/SS, M antes de P/B: completar a palavra (níveis por regra). Não repetir o que a Letra que falta já faz.
  2. Montar palavra: arrastar/tocar letras soltas para escrever o nome da figura (sílabas → palavra inteira).
  3. Caça-rimas: ouve uma palavra (voz) e toca nas figuras que rimam.
  4. Pontuação da frase: escolher `.` `?` `!` ouvindo a frase com entonação.
- **Matemática**:
  5. Material dourado: montar o número com cubinhos, barras e placas (unidade, dezena, centena).
  6. Metade e terço (pizza/chocolate): repartir em partes iguais, primeira ideia de fração (EF03MA09).
  7. Reta numérica: antes/depois e pulos na reta (completa o Trem, sem repetir; ver `trem.js`).
  8. Par ou ímpar: formar pares com objetos e ver se sobra um.
- **Motivação** (Opus para planejar 9; os demais Sonnet):
  9. Mapa da jornada: trilha de casinhas que a capivara percorre conforme pratica (tela nova em Prêmios).
  10. Cuidar da capivara: estrelas viram frutas/roupinhas para a capivara (usa `js/capivara.js`).
  11. Álbum de figurinhas: uma figurinha por habilidade dominada (nível alto em `js/nivel.js`); conferir antes o que os Selos já fazem.
  12. Sequência de dias: deixar mais visível no Início o contador de dias seguidos que já existe; sem castigo se faltar.
- **Para o responsável**:
  13. Resumo da semana: o que praticou, onde acertou mais, onde trava (reusa `js/evolucao.js` e o caderno).
  14. Escolher o foco: o responsável marca uma habilidade e a missão do dia dá prioridade a ela (`js/missao.js` + `js/caderno.js`).

### Depois (ideias, não aprovadas)
- Ver se Pacotes de contas viram formato de LP após o teste em `NOTAS.md`.
- Juntar com o app irmão "Estude com a Clau" (repositório Projeto-5-ano): **adiado pelo dono em 09/12**; não sugerir até ele pedir. Preparação feita: mapa em `FUSAO.md`.
