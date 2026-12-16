# Plano do Ler & Brincar

Só o que falta fazer e os planos futuros. O que já foi feito está em `docs/HISTORICO.md`.
Regra: ao concluir um item, movê-lo para `docs/HISTORICO.md` (com a data) e tirá-lo daqui e do `CLAUDE.md`.

## Decisões que valem sempre (19/11/2026)
- Usuária: **uma criança de 8 anos, em casa**, com dificuldade em Português e Matemática.
- Base: **Vue 3 + Dexie**, com cópia guardada no app (funcionar sem internet).
- Originais do DeepSeek em `original-deepseek/` (só consulta, não editar).
- Fase 6: fora do app desafio com tempo, PIN, relatório cifrado, vários alunos, tema escuro.

### Fase 5 — Ajustes pelo uso real (contínua)
- O dono observa a criança usando e anota em `NOTAS.md`; ajustes em tarefas pequenas.

### Reestruturação + Fase 10 — plano aprovado pelo dono em 27/11
Decisões: menu **por matéria**; estilo **o atual, mais caprichado**; expansão **só a Fase 10**. Fazer na ordem (A a D feitas, ver `docs/HISTORICO.md`): nada pendente.

### Fase 14 — Novas brincadeiras e motivação (escolhido pelo dono em 09/12)
Regra: uma etapa por conversa, na ordem; cada brincadeira nasce pelo `build/nova-brincadeira.js` (kit de rodada, `niveis`, `LB.materiaDe`, teste próprio). Modelo: Sonnet, salvo onde diz Opus.
- Todas as etapas feitas (ver `docs/HISTORICO.md`); nada pendente.

### Fase 15 — Completar os testes automatizados (aprovado pelo dono em 16/12; PRÓXIMA TAREFA)
Regra: um item por vez, na ordem; publicar cada um com `node build/tudo.js` OK. Modelo: Opus, salvo onde diz Sonnet.
1. Cobertura de caminhos (os dois lados de cada "se"), não só de linhas: medir, mostrar e travar no motor 17.
2. Robô do GitHub (`.github/workflows/verificar.yml`) roda os testes a cada envio, não só o validador.
3. Comparar fotos das telas sozinho: foto "certa" guardada de cada tela; avisa se algo mudou sem querer. (Opus monta; Sonnet mantém)
4. Teste da internet caindo no meio do uso (`sw.js`). (Sonnet)
5. Conferência completa mais rápida: etapas ao mesmo tempo no `tudo.js` (hoje ~15 min; meta ~6).

### Depois (ideias, não aprovadas)
- Ver se Pacotes de contas viram formato de LP após o teste em `NOTAS.md`.
- Juntar com o app irmão "Estude com a Clau" (repositório Projeto-5-ano): **adiado pelo dono em 09/12**; não sugerir até ele pedir. Preparação feita: mapa em `docs/FUSAO.md`.
