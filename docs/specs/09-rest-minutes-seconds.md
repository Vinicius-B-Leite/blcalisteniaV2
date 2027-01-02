# Descanso em minutos e segundos

**Card:** [#50 — Descanso em minutos e segundos](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/50)

**Relacionado:** [#30 — Blog](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/30) (spec 08), que já está no app com uma frase que deixa de valer.

## Problem Statement

Ao adicionar ou editar um exercício do treino, o campo "Descanso" só aceita segundos e não mostra a unidade. Quem quer descansar 2 minutos e digita "2" fica com 2 segundos de descanso na sessão, e só descobre durante o treino.

Quem sabe da regra precisa fazer a conta: para 2 minutos e meio, tem que digitar 150. O artigo do Blog sobre descanso chega a ensinar isso ("para 2 minutos, digite 120").

A sessão repete o problema: a lista de séries mostra "150s de descanso", enquanto o timer mostra `02:30`.

## Solution

O campo de descanso passa a ser preenchido em minutos e segundos, com a unidade no rótulo: "Descanso (min:seg)". A pessoa digita só os números, e o campo monta o valor: "130" vira `01:30`. Quem digita "90" vê `00:90`, que vira `01:30` ao sair do campo.

O descanso vai de `00:00` a `10:00`. Acima disso, o campo mostra o erro e não deixa salvar.

Na sessão, cada série mostra o descanso do mesmo jeito que se fala: "1min 30s de descanso", "2min de descanso" ou "Sem descanso".

Os treinos já criados continuam com o mesmo descanso.

## User Stories

### Informar o descanso

1. Como praticante, quero informar o descanso em minutos e segundos, para não fazer a conta de cabeça.
2. Como praticante, quero ver a unidade no rótulo do campo, para não salvar 2 segundos achando que são 2 minutos.
3. Como praticante, quero digitar só os números, para não ter que escrever os dois-pontos.
4. Como praticante, quero ver o valor se formar a cada número, para perceber na hora se digitei errado.
5. Como praticante acostumado com segundos, quero digitar "90" e ter 1 minuto e 30 segundos, para que o costume antigo não vire erro.
6. Como praticante, quero que a conversão só aconteça quando saio do campo, para que o valor não mude no meio da digitação.
7. Como praticante, quero conseguir digitar qualquer descanso até 10 minutos, para usar o tempo que preciso.
8. Como praticante que salva sem sair do campo, quero que o valor digitado seja gravado certo, para não depender de um toque a mais.
9. Como praticante, quero apagar número por número, para corrigir sem recomeçar.
10. Como praticante, quero que um número a mais seja ignorado quando o campo está cheio, para não estragar o que já digitei.
11. Como praticante, quero um teclado só com números, para digitar mais rápido.
12. Como praticante em um celular estreito, quero que o valor, o rótulo e o erro caibam no campo, para ler tudo sem corte.
13. Como praticante, quero enxergar o campo com o teclado aberto, para conferir o que estou digitando.

### Campo vazio e descanso zero

14. Como praticante que está adicionando um exercício, quero que o campo comece vazio com `00:00` ao fundo, para entender o formato antes de digitar.
15. Como praticante, quero que o descanso seja obrigatório, para não salvar sem querer um exercício sem descanso.
16. Como praticante que emenda uma série na outra, quero poder informar 0, para treinar sem descanso.
17. Como praticante que apagou todos os números, quero que o campo volte a ficar vazio, para que isso não conte como zero.

### Limite

18. Como praticante que errou um número, quero ser avisado quando o descanso passa de 10 minutos, para não descobrir isso no treino.
19. Como praticante, quero ler qual é o limite na mensagem, para saber o que corrigir.
20. Como praticante, quero que o erro apareça enquanto digito, para corrigir antes de tentar salvar.
21. Como praticante, quero poder usar exatamente 10 minutos, para que o limite inclua o valor que ele anuncia.

### Editar e treinos já criados

22. Como praticante que abre a edição de um exercício com 90 segundos, quero ver `01:30`, para reconhecer o descanso que configurei.
23. Como praticante, quero que os meus treinos continuem com o mesmo descanso, para não ter que refazê-los.
24. Como praticante com um descanso antigo acima de 10 minutos, quero ver o motivo assim que abro a edição, para entender por que não consigo salvar.
25. Como praticante nesse caso, quero continuar treinando com o descanso antigo se eu não editar, para não ser obrigado a mudar.
26. Como praticante que mudou só as séries ou as repetições, quero que o descanso fique como estava, para não perder a configuração.

### Sessão de treino

27. Como praticante, quero ler "1min 30s de descanso" na série, para saber o tempo sem converter.
28. Como praticante, quero que um valor exato apareça curto, como "2min de descanso" ou "45s de descanso", para ler mais rápido.
29. Como praticante que treina sem descanso, quero ler "Sem descanso", para não confundir com um erro.
30. Como praticante, quero que o timer conte o descanso que informei, para confiar no que configurei.
31. Como praticante, quero que o timer, o "+10" e o "Pular descanso" continuem iguais, para não reaprender a sessão.

### Blog

32. Como leitor do artigo sobre descanso, quero que ele não me mande digitar 120 para 2 minutos, para não errar seguindo a dica.

### Acessibilidade

33. Como pessoa que usa leitor de tela, quero ouvir "Descanso em minutos e segundos" no campo, para saber o que digitar.
34. Como pessoa que usa leitor de tela, quero que o erro do limite seja anunciado, para saber por que não consigo salvar.

## Implementation Decisions

### Dado

- O descanso continua gravado em segundos, em cada série. **Não há mudança de schema, de modelo de domínio nem de repositório.**
- O formulário guarda o texto do campo. A conversão de segundos para texto acontece ao abrir a edição, e a de texto para segundos, ao validar e ao salvar.
- As conversões ficam nos utilitários de tempo do app, que já têm o formato `mm:ss` do timer. Hoje falta o caminho de volta, de texto para segundos.
- Um descanso antigo com valor quebrado, como 1.5, é arredondado para baixo ao abrir a edição e no texto da sessão.

### Máscara no Input

- O campo do `Input` core ganha uma prop opcional de máscara. Sem ela, os campos que já existem se comportam exatamente como hoje.
- As máscaras disponíveis vêm de um objeto constante, no mesmo padrão das variantes dos componentes. O projeto não usa o `enum` do TypeScript:

```ts
const INPUT_MASKS = { MINUTES_SECONDS: "mm:ss" } as const
```

- Quem usa informa só qual é a máscara. A formatação ao digitar e a conversão ao sair do campo são do `Input`.
- Não entra biblioteca de máscara.

**Comportamento da máscara `mm:ss`** (validado no protótipo)

Os números entram pela direita. Enquanto a pessoa digita, o campo só formata. Ao sair, ele converte os segundos acima de 59.

| Digitado | O que aparece a cada número | Ao sair do campo |
| --- | --- | --- |
| 2 | `00:02` | `00:02` |
| 90 | `00:09` → `00:90` | `01:30` |
| 120 | `00:01` → `00:12` → `01:20` | `01:20` |
| 130 | `00:01` → `00:13` → `01:30` | `01:30` |
| 600 | `00:06` → `00:60` → `06:00` | `06:00` |
| 0999 | `00:00` → `00:09` → `00:99` → `09:99` | `10:39`, com erro |
| 0 no campo vazio | `00:00` | `00:00` |
| Apagar a partir de `01:30` | `00:13` → `00:01` → vazio | vazio |

- A conversão não acontece durante a digitação nem depois de uma pausa. Converter a cada número impede digitar de 6:00 a 9:59: "600" viraria `01:00` e depois `10:00`.
- `00:90` e `01:30` valem os mesmos 90 segundos. Por isso, salvar sem sair do campo grava o valor certo.
- Depois do quarto número, os seguintes são ignorados.
- Quem mantém o costume dos segundos acerta com "90", mas "120" vira 1 minuto e 20, e não 2 minutos. Não há aviso para esse caso: o rótulo com a unidade e o valor formatado na tela são o que mostra a diferença.

### Validação

| Valor | Resultado |
| --- | --- |
| Vazio | "Campo obrigatório", como hoje |
| De `00:00` a `10:00`, inclusive | Válido |
| Acima de `10:00` | "Máximo de 10:00" |

- O limite é uma constante do app, em segundos, ao lado da que já limita as repetições.
- O erro aparece enquanto a pessoa digita, e "Adicionar" ou "Salvar" fica desabilitado.
- Ao abrir a edição de um exercício acima do limite, o campo mostra o valor antigo já com o erro. É o que as repetições fazem hoje. A sessão continua usando o valor antigo enquanto ele não for editado.

### Modal de adicionar e editar

- O descanso sai da linha de três colunas e ganha uma linha própria, abaixo de "Séries" e "Repetições", que passam a dividir a largura. Em uma tela de 360 de largura, a coluna antiga deixa 38 para o texto, e `00:00` ocupa 39.
- O rótulo é "Descanso (min:seg)", e o texto ao fundo é `00:00`.
- O teclado é o numérico, sem separador decimal.
- O nome para o leitor de tela é "Descanso em minutos e segundos".
- Séries e Repetições não usam máscara e não mudam de regra.

### Teclado sobre o campo

- **Primeira verificação da implementação:** abrir o modal em um iPhone no simulador, com o teclado do sistema visível, e ver se ele cobre o campo de descanso. O modal não tem tratamento de teclado e, pelas medidas do código, a linha dos números deve ficar escondida. Isso ainda não foi conferido em execução.
- Se cobrir, o modal passa a subir com o teclado nesta tarefa, tanto ao adicionar quanto ao editar. Sem enxergar a máscara, a pessoa não percebe que digitou `00:02`.
- Se a correção ficar no `Modal` core, os outros modais com campos também mudam e precisam ser conferidos.

### Sessão de treino

- O texto do descanso de cada série deixa de mostrar os segundos crus:

| Descanso | Hoje | Passa a ser |
| --- | --- | --- |
| 45 | "45s de descanso" | "45s de descanso" |
| 90 | "90s de descanso" | "1min 30s de descanso" |
| 120 | "120s de descanso" | "2min de descanso" |
| 0 | "0s de descanso" | "Sem descanso" |

- É o formato de duração que a Home já usa. A regra passa a aceitar uma quantidade de segundos, e as duas telas usam a mesma.
- Em telas estreitas, "1min 30s de descanso" quebra em duas linhas. Isso foi visto no protótipo em 360 de largura, deve acontecer também em 375 e foi aceito.
- O timer, o "+10", o "Pular descanso", o desfazer e o registro da sessão não mudam. Com descanso 0, a sessão já encerra o descanso na hora, e isso continua.

### Blog

- A frase "No app, o descanso é em segundos: para 2 minutos, digite 120." sai do artigo "Quanto descansar entre as séries", sem outra no lugar.
- Isso **substitui** a história 18 da spec 08 e a nota dela sobre essa frase.

### Protótipo

As telas mobile de detalhes do treino, da sessão e do artigo estão aprovadas no protótipo, com a máscara funcionando. Ao terminar a implementação:

- Elas voltam para `implementada`.
- O exemplo de máscara no catálogo do `Input` perde o "(falta implementar)".
- O verificador do design system precisa passar sem diferenças.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela com os providers de teste e os repositórios em memória, interagir como a pessoa faria e conferir o que aparece e o que ficou gravado. São as suítes que já existem, dos detalhes do treino, da sessão e do artigo. Nada de testar o `Input`, a máscara ou os utilitários de tempo isoladamente.
- **Um bom teste aqui** verifica o valor que a pessoa vê no campo, se ela consegue salvar e quantos segundos ficaram gravados, não como a máscara chega neles.
- Digitar é simulado número a número, a partir do valor que está no campo. Mandar o texto inteiro de uma vez não cobre a formatação a cada tecla.
- O erro do descanso e o texto de descanso da série na sessão recebem test IDs próprios. Hoje nenhum dos dois tem.

**Detalhes do treino (suíte existente)**

- Digitar "130" mostra `01:30`, e adicionar grava 90 segundos em todas as séries.
- Digitar "90" mostra `00:90`, e sair do campo mostra `01:30`.
- Digitar "90" e salvar sem sair do campo grava 90 segundos.
- Digitar "600" termina em `06:00`, sem conversão no meio.
- Um quinto número não muda o valor.
- Apagar todos os números deixa o campo vazio e desabilita o botão.
- Digitar "0" mostra `00:00` e deixa salvar, gravando 0.
- `10:00` é aceito. `10:01` mostra o erro e desabilita o botão.
- "0999" mostra o erro já em `09:99`, e ele continua depois de virar `10:39`.
- Corrigir um valor acima do limite tira o erro e libera o botão.
- Abrir a edição de um exercício com 90 segundos mostra `01:30`.
- Abrir a edição de um exercício acima do limite mostra o valor com o erro e "Salvar" desabilitado.
- Mudar só as repetições mantém o descanso gravado.

**Sessão de treino (suíte existente)**

- O texto da série mostra minutos e segundos, só minutos, só segundos e "Sem descanso".
- Marcar uma série com descanso 0 não deixa o painel de descanso aberto. Hoje nenhum teste cobre esse caso.

**Artigo (suíte existente)**

- O trecho esperado do artigo sobre descanso troca a frase antiga por outra do mesmo artigo.
- O artigo não mostra mais a instrução de digitar 120.

**Testes existentes que mudam**

- Os que conferem o campo de descanso com "60" ou "30" passam a esperar `01:00` e `00:30`.
- Os que digitam "60" ou "90" continuam valendo, porque o valor gravado é o mesmo.

**Fora dos testes automatizados:** conferir no simulador, em iPhone e Android:

- O campo visível com o teclado aberto.
- Digitar rápido, sem o valor piscar nem perder números.
- O valor inteiro visível em uma tela de 360 de largura.

## Out of Scope

- Máscara em Séries, Repetições, nas reps feitas na sessão ou em outros campos.
- Outras máscaras além de `mm:ss`.
- Editar um número no meio do valor. Para corrigir, a pessoa apaga e digita de novo.
- Sugerir um descanso padrão ao adicionar um exercício.
- Descansos diferentes para cada série do mesmo exercício.
- Diminuir o tempo durante o descanso ou mudar o "+10".
- Exercícios medidos por tempo, como prancha.
- Corrigir ou limitar os descansos antigos que passam de 10 minutos.
- Implementar a versão desktop. O protótipo dela já mostra o campo e os textos novos, mas a tela continua como `rascunho`.

## Further Notes

Dados para a implementação:

- **Feature:** `WorkoutExercise` (descanso das séries), com ajuste de texto em `WorkoutSession` e no Blog
- **Tela principal:** `src/ui/screens/WorkoutDetail/`, com o modal em `components/AddExerciseModal/` (campo, `schema.ts`, `styles.ts` e `useAddExerciseModal.ts`)
- **Sessão:** `src/ui/screens/WorkoutSession/components/ExercisePager/SetItem.tsx`
- **Artigo:** `src/constants/articles.ts`, artigo `quanto-descansar`, e `src/ui/screens/Article/__mocks__/articleMocks.ts`
- **Componente core:** `src/ui/components/core/Input/`. A tabela de componentes do `AGENTS.md` ganha a máscara
- **Modal, se o teclado cobrir o campo:** `src/ui/components/core/Modal/`. Referência de tratamento de teclado: `src/ui/screens/WorkoutSession/WorkoutSession.tsx`
- **Utilitários:** `src/utils/time.ts`. `formatMinutes` já devolve `mm:ss`, e `formatElapsedTime` tem o formato "1min 30s", mas recebe datas
- **Constante do limite:** `src/constants/`, seguindo `reps.ts`
- **Entidades de domínio:** `WorkoutExerciseSetModel` e `ExerciseWithWorkoutSetsModel`, existentes e sem mudança
- **Casos de uso e repositório:** `useAddWorkoutExercise`, `useUpdateWorkoutExerciseSets` e `src/infra/repos/WorkoutExercise/`, sem mudança
- **Arquivos de teste:** `src/ui/screens/WorkoutDetail/__tests__/WorkoutDetail.tsx`, `src/ui/screens/WorkoutSession/__tests__/WorkoutSession.tsx` e `src/ui/screens/Article/__tests__/Article.tsx` (já existem e serão ampliados)
- **Protótipo:**
  - `design-system/screens/workout-detail.html`, estados `add-exercise`, `edit-exercise` e `rest-limit`
  - `design-system/screens/workout-session-v2.html`, estado `default`
  - `design-system/screens/article.html`, estado `rest`
  - `design-system/mask.js`, com a regra da máscara

Não há trabalho de Domain nem de Infra. Ordem sugerida: conferir o teclado no simulador, utilitários de tempo e constante do limite, máscara no `Input` (skill `create-core-components`), o modal (skill `create-form`), a sessão, o artigo e, por fim, os testes de integração (skill `create-integration-tests`).
