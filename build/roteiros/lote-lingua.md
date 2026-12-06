# Roteiro para pedir um lote de questões de língua (ortografia, sílabas, pontuação, gramática, rimas) a outra IA

Como usar: rode `node build/ampliar.js pedir` (rodadas de temas) ou `node build/pedir.js lingua --bncc EF03LP04`; ou copie de "INÍCIO" até "FIM" e troque os [colchetes].
Quando o lote chegar, salve o JSON e rode `node build/importar-lp.js <arquivo>.json --lingua --nivel 1 --bncc <código>` (o `ampliar.js gravar` já faz isso).
Se alguma questão fugir das regras, nada é gravado e sai o arquivo `<lote>-conferencia.txt`: cole na outra IA, receba o lote corrigido e importe de novo.
Questões de leitura de texto (interpretação, pistas, ideia principal) usam o outro roteiro: `lote-lp.md`.

---- INÍCIO ----

Você vai criar [QUANTIDADE] questões de Língua Portuguesa em português do Brasil
para uma criança de 8 anos (BNCC, [2º ou 3º] ano do Ensino Fundamental) que tem dificuldade na matéria.
Tema do lote: [TEMA, ex.: palavras com LH, NH e CH / acento / sinônimos / pontuação].
São questões curtas sobre a língua (escrita, sons, sílabas, frases), não de leitura de texto.

## Formato da resposta

Responda SOMENTE com uma lista em JSON, sem nenhum texto antes ou depois e sem comentários.
Cada questão é um objeto assim:

[
  {
    "id": 1,
    "enunciado": "Qual é o jeito certo de escrever?",
    "opcoes": ["galinha", "galina", "galiha"],
    "correta": 0,
    "explicacao": "Galinha se escreve com NH: ga-li-nha.",
    "tiposErradas": ["falta-letra", "troca-letra"]
  }
]

- "id": número de 1 em diante.
- "enunciado": a pergunta, curta e clara (no máximo 2 frases). Pode trazer uma frase ou palavras para a criança olhar,
  entre aspas simples. Ex.: "Qual palavra completa a frase 'O ___ late muito.'?"
- "opcoes": exatamente 3 opções, curtas (de preferência uma palavra ou uma frase pequena), todas diferentes.
- "correta": a posição da certa: 0 (primeira), 1 (segunda) ou 2 (terceira). Varie a posição ao longo do lote.
- "explicacao": 1 ou 2 frases simples que dizem a resposta certa e por quê (ex.: a regra ou a separação em sílabas).
- "tiposErradas": o tipo de cada uma das 2 erradas, na ordem em que aparecem (lista abaixo).

## Regras

- Só uma opção pode estar certa. A certa tem no máximo 60 letras.
- As erradas são erros que uma criança de 8 anos de verdade cometeria, nunca bobagens.
- Varie o jeito da pergunta: escolher a escrita certa, completar a frase, contar ou separar sílabas,
  achar a palavra que rima, escolher o sinal de pontuação, achar o nome ou a ação na frase, conforme o tema.
- Palavras do dia a dia de uma criança: casa, escola, família, bichos, comida, brincadeiras.

## Tipos de errada

- "troca-letra": troca uma letra ou sílaba por outra parecida no som (ss/ç, x/ch, lh/li, m/n, g/j, r/rr).
- "falta-letra": esquece uma letra, um acento ou o til.
- "sobra-letra": põe letra, acento ou sinal a mais.
- "junta-separa": junta palavras que são separadas ou separa uma palavra que é junta (ou erra a separação das sílabas).
- "conta-errada": um a mais ou um a menos (sílabas, letras, palavras).
- "parecida": palavra de verdade, parecida na escrita ou no som, mas que não serve na pergunta.
- "outra-classe": palavra de outro tipo (um verbo quando se pede um nome, um nome quando se pede uma qualidade...).
- "sinal-errado": outro sinal de pontuação ou outro acento.

## Cuidados de escrita

- Português do Brasil, com a ortografia oficial (a certa precisa estar 100% certa).
- Não use o caractere "|" em nenhum lugar, nem aspas duplas dentro dos textos (use aspas simples).
- Nenhuma opção ou explicação pode começar com uma palavra seguida de "=" (ex.: "nivel=").
- Nada assustador ou triste demais.

---- FIM ----
