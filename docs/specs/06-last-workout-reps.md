# Repetições do último treino na sessão

**Card:** [#38 — Placeholder da série ser do último treino](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/38)

**Depende de:** [#49 — Mesmo exercício pode ser adicionado duas vezes ao treino](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/49), que deve ser feito antes.

## Problem Statement

Na sessão de treino, o campo "Feito" de cada série mostra a meta como dica. A meta já está escrita ao lado, então a dica não diz nada de novo.

Quem fez 10 e 9 reps no último treino, com meta de 15, não vê isso em lugar nenhum. Precisa lembrar de cabeça o que fez para saber se está evoluindo. E, mesmo quando repete o número sugerido, precisa digitá-lo em cada série.

## Solution

O campo "Feito" passa a sugerir as reps que a pessoa fez naquela série na última sessão do mesmo treino. Quando não há registro, sugere a meta, como hoje.

Tocar no ✓ com o campo vazio aceita a sugestão como reps feitas. Quem fez outro número continua digitando.

Tocar em "Feito ?", no título da coluna, abre um modal que explica de onde vem a sugestão.

**Exemplo:** meta de 4 × 15. Na última sessão a pessoa fez 10 na primeira série, 9 na segunda e parou.

| Série | Meta | Sugestão |
| --- | --- | --- |
| 1 | 15 | 10 |
| 2 | 15 | 9 |
| 3 | 15 | 15 (meta) |
| 4 | 15 | 15 (meta) |

## User Stories

### Ver o que fiz no último treino

1. Como praticante, quero ver em cada série as reps que fiz no último treino, para saber o que preciso igualar ou superar.
2. Como praticante, quero que a meta continue visível ao lado, para comparar o plano com o que fiz.
3. Como praticante, quero que a sugestão venha do mesmo treino, para não comparar com um exercício feito em outra ordem ou em outro contexto.
4. Como praticante que fez este treino várias vezes, quero ver só a última, para acompanhar meu momento atual.
5. Como praticante que treinou duas vezes no mesmo dia, quero ver a sessão que terminou por último, para ter a mais atual.
6. Como praticante que mudou a meta depois do último treino, quero ver o que fiz de verdade, mesmo que passe da meta nova, para não perder a referência.
7. Como praticante que registrou 0 reps em uma série, quero ver 0, para que a sugestão reflita o que aconteceu.
8. Como praticante que removeu um exercício do treino e o adicionou de novo, quero que cada exercício mantenha suas reps mesmo com a ordem diferente, para não ver os números de outro.
9. Como praticante, quero que as sugestões sejam só das minhas sessões, para não ver os números de outra pessoa.
10. Como praticante, quero que renomear o treino não apague as sugestões, para manter minha referência.

### Quando não há registro

11. Como praticante que faz o treino pela primeira vez, quero ver a meta como sugestão, para ter um número de partida.
12. Como praticante que saiu do último treino antes de fazer um exercício, quero ver a meta nele, para seguir o plano.
13. Como praticante que fez menos séries do que o planejado, quero ver a meta nas que faltaram, para saber quanto fazer.
14. Como praticante que aumentou o número de séries, quero ver a meta nas novas, para não ficar com o campo sem sugestão.
15. Como praticante que diminuiu o número de séries, quero que as sobras do último treino sejam ignoradas, para ver só o plano atual.
16. Como praticante que adicionou um exercício ao treino, quero ver a meta nele, para começar por ela.

### Aceitar a sugestão

17. Como praticante que repetiu o número sugerido, quero só tocar no ✓, para registrar a série sem digitar.
18. Como praticante, quero que o número aceito apareça no campo como se eu tivesse digitado, para ver exatamente o que será salvo.
19. Como praticante, quero corrigir o número depois de aceitar, para ajustar um toque apressado.
20. Como praticante que desmarcou uma série, quero que o número continue no campo, para não precisar digitar de novo.
21. Como praticante que apagou as reps de uma série feita, quero que ela volte a ficar pendente e mostre a sugestão, para recomeçar do zero.
22. Como praticante com o teclado aberto e o campo vazio, quero que "Concluir" aceite a sugestão, para que ele funcione igual ao ✓.
23. Como praticante que abriu o teclado sem querer, quero fechá-lo tocando fora ou deslizando, para sair sem marcar a série.
24. Como praticante que digitou um número, quero que ele valha no lugar da sugestão, para registrar o que fiz de verdade.
25. Como praticante, quero que uma série que não marquei continue fora do registro, mesmo com sugestão, para que o histórico só tenha o que confirmei.
26. Como praticante, quero que aceitar a sugestão inicie o descanso, para que o treino siga como sempre.
27. Como praticante que aceitou a sugestão na última série pendente, quero ver o modal de finalizar, para encerrar normalmente.

### Entender a sugestão

28. Como praticante, quero tocar em "Feito ?" e ler de onde vem o número, para entender por que ele é diferente da meta.
29. Como praticante, quero que o rótulo e o ícone sejam uma área de toque só, para acertar sem mirar no ícone.
30. Como praticante, quero que o ícone seja discreto, para que ele não dispute atenção com as séries.
31. Como praticante, quero fechar a explicação pelo "Entendi", pelo X, tocando fora ou pelo voltar do Android, para voltar logo ao treino.
32. Como praticante em descanso, quero que o tempo continue contando com a explicação aberta, para não perder o ritmo.
33. Como pessoa que usa leitor de tela, quero que "Feito ?" se anuncie como botão e diga o que explica, para saber que posso tocar.

### Carregamento, erro e atualização

34. Como praticante, quero que a tela já abra com as sugestões certas, para o número não trocar na minha frente.
35. Como praticante, quero treinar mesmo se o último treino não puder ser lido, para que uma falha de histórico não me impeça.
36. Como praticante que acabou de finalizar um treino e o abriu de novo, quero ver as reps que acabei de fazer, para ter a referência em dia.

## Implementation Decisions

### De onde vem a sugestão

- A referência é a **última sessão do usuário neste treino**, a que terminou por último. Vale uma sessão só: se o exercício não está nela, a sugestão é a meta, mesmo que ele esteja em uma sessão mais antiga.
- Uma sessão encerrada antes do fim também conta como a última. Os exercícios que ficaram de fora dela mostram a meta.
- O exercício é encontrado pela referência ao exercício do catálogo, não pela posição. O #49 garante que ele aparece uma vez só no treino, então não há regra para duplicatas.
- A série é encontrada pela posição: a primeira do plano com a primeira registrada, e assim por diante. As registradas que sobram são ignoradas.
- `0` é um valor registrado, e não ausência de valor. Ele aparece como sugestão e pode ser aceito.
- A sugestão não depende da meta que valia naquele dia.

### Séries puladas

A gravação não muda: a sessão guarda só as séries feitas, numeradas em sequência, como decidido na spec 04. Quem pula uma série verá as seguintes deslocadas na próxima vez. Isso é esperado:

| Série | Último treino | Gravado como | Sugestão agora |
| --- | --- | --- | --- |
| 1 | 10 | 1 | 10 |
| 2 | pulada | — | 8 |
| 3 | 8 | 2 | meta |

### Aceitar a sugestão

Esta seção **substitui** a regra "Repetições obrigatórias" da spec 04 e a história 4 dela. As reps deixam de precisar ser digitadas: marcar a série é a confirmação.

| Ação | Comportamento |
| --- | --- |
| ✓ com o campo vazio | Preenche o campo com a sugestão, marca a série e inicia o descanso |
| "Concluir" do teclado com o campo vazio, em série pendente | O mesmo que o ✓, e fecha o teclado |
| ✓ ou "Concluir" com o campo preenchido, em série pendente | Vale o que foi digitado, como hoje |
| "Concluir" em série já feita | Só fecha o teclado, como hoje |
| Tocar fora do campo ou deslizar | Fecha o teclado sem marcar, como hoje |
| Desmarcar uma série | Volta para pendente e mantém o número no campo, como hoje |
| Apagar as reps de uma série feita | Volta para pendente, para o descanso dela e mostra a sugestão de novo |

- A sugestão só vira reps feitas nessas ações. Enquanto a série está pendente, ela é só a dica do campo.
- As regras de descanso e do modal de finalizar valem do mesmo jeito para uma sugestão aceita.
- O registro não guarda se as reps foram digitadas ou aceitas.
- A sugestão tem a mesma aparência quando vem do último treino e quando é a meta.

### Domínio, repositório e cache

- O contrato de sessões ganha uma busca: **a última sessão do usuário para um treino**, ou nada. Ela devolve a sessão com seus exercícios e séries.
- Ela filtra e ordena no banco e devolve no máximo um registro. A listagem de sessões não serve, porque carrega todas.
- As colunas necessárias já existem. O schema vai da versão 6 para a 7 só para indexar `workout_id` em `workout_sessions`, que a busca filtra.
- Um caso de uso de leitura entrega essa sessão para a tela. O usuário é o que está logado no contexto de autenticação.
- A feature de sessão ganha suas próprias chaves de cache, por usuário e treino. Hoje ela não tem nenhuma.
- Salvar uma sessão limpa esse cache, além do cache do treino do dia, que já é limpo. Isso não pode atrasar a finalização do treino.
- **As sugestões ficam fixas do início ao fim da sessão.** Quando a sessão é salva, a tela ainda está aberta, e a busca refeita não pode trocar os números de quem está saindo.
- **A próxima abertura já mostra os valores novos.** Mostrar os antigos do cache e trocar depois não serve.

### Carregamento e erro

- A busca entra no carregamento que a tela já tem. A tela só abre quando o treino, os exercícios e a última sessão tiverem respondido.
- Se a busca falhar, a tela abre com a meta em todas as séries, sem toast nem aviso.
- A falha só é conhecida depois das novas tentativas padrão da biblioteca de queries, e até lá o carregamento continua. Essa configuração não muda.

### "Feito ?" e o modal

- O título da coluna vira um botão, com o rótulo e o ícone juntos. A área de toque ocupa a largura da coluna e passa um pouco da altura do texto (72 × 40 no protótipo).
- O ícone tem 12 px, traço fino e a cor do rótulo. É um ícone novo no componente de ícones do app, `help`, e entra também nos ícones do protótipo.
- O modal usa o componente do app, no mesmo formato do "Ainda falta treino":
  - **Título:** "Repetições sugeridas"
  - **Texto:** "As repetições sugeridas são as que você fez no último treino. Sem registro, é a meta definida."
  - **Botão:** "Entendi"
- O nome para o leitor de tela é "Feito. O que são as repetições sugeridas?".
- Abrir o modal fecha o teclado, sem marcar a série que estava sendo digitada.
- O descanso continua contando com o modal aberto. Se ele acabar e for a hora do "Ainda falta treino", esse modal espera o de explicação fechar, porque o iOS não abre dois ao mesmo tempo.
- Em telas baixas, os títulos das colunas já somem durante o descanso, e o "?" some junto.
- Os textos novos respeitam os limites de fonte do sistema que a tela já usa.

### Protótipo

A sessão de treino mobile está aprovada no protótipo, com as sugestões, o "Feito ?" e o modal. Ao terminar a implementação, a tela volta para `implementada`, o ícone passa para a lista de ícones do protótipo e o verificador do design system precisa passar sem diferenças.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela da sessão com os providers de teste, semear a última sessão no repositório em memória, interagir como a pessoa faria e conferir a dica dos campos e o que ficou gravado. É o ponto que a suíte da sessão já usa. Nada de testar hooks, o caso de uso ou o cálculo da sugestão isoladamente.
- **Um bom teste aqui** verifica a sugestão que a pessoa vê e as reps gravadas, não como a tela chega nelas.
- A falha da busca é simulada espionando o repositório de sessões, como a suíte já faz com a gravação.

**O que cobrir**

- Sugestão com as reps da última sessão, com a meta ainda visível.
- Meta como sugestão: sem nenhuma sessão, exercício ausente da última sessão e série além das registradas.
- Exercício presente só em uma sessão mais antiga mostra a meta.
- Entre várias sessões, vale a que terminou por último. Sessão de outro treino e de outro usuário não contam.
- Reps acima da meta atual e `0` aparecem como foram registradas.
- Sobras de séries do último treino são ignoradas.
- Exercícios em ordem diferente da última sessão mantêm suas reps.
- ✓ com o campo vazio preenche, marca, inicia o descanso e grava a sugestão, tanto a do último treino quanto a meta e o `0`.
- "Concluir" com o campo vazio faz o mesmo e fecha o teclado.
- O número digitado vence a sugestão.
- Desmarcar mantém o número. Apagar devolve a série para pendente e mostra a sugestão.
- Aceitar a sugestão na última série pendente abre o modal de finalizar.
- Série pendente com sugestão não é gravada.
- Pular uma série em um treino desloca as sugestões do seguinte, como na tabela.
- Finalizar um treino e abri-lo de novo mostra as reps recém-gravadas.
- A tela fica no carregamento até a busca responder. Se ela falhar, abre com a meta e sem toast.
- "Feito ?" abre o modal, que fecha pelo botão, pelo X e tocando fora. Com o descanso rodando, o tempo continua, e o "Ainda falta treino" só aparece depois que ele fecha.

**Testes existentes que mudam**

- O que pede as reps em vez de marcar a série vazia passa a esperar a série marcada com a sugestão.
- O que espera que "Concluir" com o campo vazio só feche o teclado passa a esperar a série marcada.
- O que espera que a série marcada sem reps não seja gravada passa a esperar a sugestão gravada.
- O helper que marca a série não precisa mais digitar a meta antes.

**Atenção com a fixture:** no repositório em memória, o `id` do exercício dentro do treino é o do exercício do treino, enquanto no Watermelon é o do catálogo. A sessão semeada precisa usar o mesmo `id` que o repositório em memória devolve. Conferir se o #49 mudou isso.

**Fora dos testes automatizados:** a busca nova no Watermelon. Ela precisa ser conferida no app, com duas sessões do mesmo treino, uma sessão de outro treino e uma encerrada antes do fim.

## Out of Scope

- Impedir exercício duplicado no treino ([#49](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/49)).
- Guardar a posição original das séries puladas.
- Procurar o exercício em sessões mais antigas ou em outros treinos.
- Diferenciar na tela ou no registro a sugestão do último treino, a meta e o número digitado.
- Séries extras durante a sessão ([#36](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/36)).
- Tela de histórico ([#41](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/41)).
- Versão desktop do protótipo.

## Further Notes

Dados para a implementação:

- **Feature:** `WorkoutSession` (repetições do último treino)
- **Tela:** `src/ui/screens/WorkoutSession/`. O campo e o título da coluna ficam em `components/ExercisePager/`, e o modal novo segue `components/PendingSetsModal/`
- **Ícone novo:** `src/ui/components/core/Icon/` e a lista de ícones do `AGENTS.md`
- **Entidades de domínio:** `WorkoutSessionModel`, `WorkoutSessionExerciseModel`, `WorkoutSessionSetModel`, `ExerciseWithWorkoutSetsModel` e `AuthModel`, todas existentes e sem mudança
- **Repositório:** `src/infra/repos/WorkoutSession/`, nas duas implementações, com um arquivo novo de chaves de cache
- **Arquivo de teste:** `src/ui/screens/WorkoutSession/__tests__/WorkoutSession.tsx` (já existe e será ampliado)
- **Protótipo:** `design-system/screens/workout-session-v2.html`, estados `default` e `hint`

Ordem sugerida, seguindo Domain → Infra → UI: contrato do repositório, busca nas duas implementações e chaves de cache (skill `create-repos`), caso de uso e limpeza do cache ao salvar (skill `create-use-cases`), ícone, a tela, o modal e, por fim, os testes de integração (skill `create-integration-tests`).
