# Persistência da sessão de treino

**Card:** [#15 — Sessão de treino (banco de dados)](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/15)

## Problem Statement

Hoje a sessão de treino existe só em memória. A pessoa marca as séries, digita as reps feitas, cumpre os descansos e, ao terminar, vê o alerta "Treino finalizado!". Nada disso é guardado: ao sair da tela, o que ela treinou se perde. O "Tempo total de treino" também não funciona, fica fixo em `00:48`.

Sem esse registro, não há como mostrar depois um histórico dos treinos feitos.

## Solution

Ao finalizar o treino, o app grava no banco local uma cópia completa do que foi feito: o treino, os exercícios, as séries concluídas, as reps e o descanso de cada uma, o início e o fim. Essa cópia não depende do treino original, então editar ou excluir o treino depois não altera o que já foi registrado.

A pessoa finaliza de dois jeitos:

- **Concluindo tudo:** ao marcar a última série pendente, abre o modal "Treino concluído!" com o botão "Finalizar treino".
- **Saindo antes:** o botão voltar abre o modal "Sair do treino?" com "Sair e finalizar treino", que grava as séries feitas até ali.

Durante o treino nada vai para o banco. O tempo total passa a contar de verdade.

## User Stories

### Registrar o treino

1. Como praticante, quero que meu treino seja salvo quando eu o finalizo, para ter um registro do que fiz.
2. Como praticante, quero que as reps que fiz em cada série sejam salvas, para comparar com a meta depois.
3. Como praticante, quero que a meta de reps e de descanso de cada série seja salva junto, para saber qual era o plano naquele dia.
4. Como praticante, quero que uma série só conte como feita quando eu informar as reps, para que o registro tenha só o que eu confirmei.
5. Como praticante, quero que o descanso de cada série seja salvo, para saber se descansei ou não.
6. Como praticante, quero que os "+10 segundos" contem no descanso salvo, para que o registro reflita o que aconteceu.
7. Como praticante, quero que um descanso pulado seja salvo como zero, para que o registro mostre que não descansei.
8. Como praticante, quero que o início e o fim do treino sejam salvos, para saber quando treinei e por quanto tempo.
9. Como praticante, quero que só as séries que marquei como feitas sejam salvas, para que o registro mostre apenas o que treinei.
10. Como praticante, quero que reps digitadas em uma série não marcada sejam ignoradas, para que um preenchimento pela metade não vire série feita.
11. Como praticante, quero que exercícios sem nenhuma série feita fiquem fora do registro, para não ver exercícios que não treinei.
12. Como praticante, quero que as séries salvas sejam numeradas em sequência, para que fazer a 1 e a 3 apareça como 1 e 2.

### Concluir o treino inteiro

13. Como praticante, quero ver o modal de finalizar assim que marco a última série pendente, para salvar sem esperar mais um descanso.
14. Como praticante, quero que o modal abra seja qual for a posição da última série pendente, para poder fazer as séries em qualquer ordem.
15. Como praticante, quero que um descanso em andamento pare quando concluo a última série, para que nada continue contando atrás do modal.
16. Como praticante, quero que "Finalizar treino" salve e me leve de volta aos detalhes do treino, para encerrar com um toque.
17. Como praticante, quero ver o aviso "Treino finalizado!", para ter certeza de que o registro foi feito.
18. Como praticante, quero poder fechar o modal pelo X, tocando fora ou pelo voltar do Android, para corrigir uma série marcada sem querer.
19. Como praticante, quero que desmarcar e marcar de novo qualquer série reabra o modal, para finalizar depois de corrigir algo.
20. Como praticante que fechou o modal, quero finalizar também pelo botão voltar, para não ficar sem saída.

### Sair antes do fim

21. Como praticante, quero que o botão voltar me ofereça "Sair e finalizar treino", para salvar o que fiz mesmo sem completar tudo.
22. Como praticante, quero poder cancelar a saída, para continuar treinando se toquei em voltar sem querer.
23. Como praticante, quero que o gesto de voltar e o botão físico do Android sigam a mesma regra do botão da tela, para não perder o treino por um gesto.
24. Como praticante que ainda não fez nenhuma série, quero sair direto, sem modal, para não confirmar algo que não tem o que salvar.
25. Como praticante que marcou uma série por engano, quero desmarcá-la e sair sem deixar registro, para não sujar meu histórico.
26. Como praticante, quero que o texto do modal diga que as séries feitas serão salvas, para não achar que vou perder o progresso.

### Quando salvar dá errado

27. Como praticante que está saindo antes do fim, quero sair mesmo se a gravação falhar, vendo o aviso "Erro ao salvar", para não ficar presa na tela.
28. Como praticante que concluiu o treino inteiro, quero continuar no modal se a gravação falhar, para tentar de novo sem perder o treino.
29. Como praticante, quero ver a mensagem de erro dentro do modal, para entender por que ele não fechou.
30. Como praticante, quero a opção "Finalizar sem salvar" depois de uma falha, para sair quando tentar de novo não resolver.
31. Como praticante, quero que tocar duas vezes no botão não crie dois registros, para meu histórico não ter treinos repetidos.
32. Como praticante, quero que a gravação seja tudo ou nada, para nunca ter um treino salvo pela metade.

### Tempo total

33. Como praticante, quero ver há quanto tempo estou treinando, para controlar a duração do treino.
34. Como praticante, quero que o tempo continue contando com o app em segundo plano, para que trocar de música não altere a contagem.
35. Como praticante, quero que treinos com mais de uma hora mostrem as horas, para ler o tempo sem fazer conta.

### Preservar o registro

36. Como praticante, quero que um treino salvo não mude quando eu renomeio, edito ou excluo o treino original, para confiar no meu histórico.
37. Como praticante, quero que remover um exercício do treino não apague o que já fiz com ele, para manter minha evolução.
38. Como praticante, quero que cada sessão fique ligada ao meu usuário, para que o histórico seja só meu.
39. Como pessoa desenvolvedora do histórico, quero ler as sessões de um usuário já com exercícios e séries, para montar a tela sem mudar as tabelas.

## Implementation Decisions

### Gravação

- A sessão é gravada **somente ao finalizar**, em uma única operação atômica que cria a sessão, os exercícios e as séries. O padrão atual de adicionar exercício ao treino, que faz várias escritas separadas, não deve ser copiado aqui.
- Se o app fechar antes, o treino se perde. Não há rascunho nem retomada.
- Não existe status. Toda sessão gravada é uma sessão finalizada, e não fica registro de que ela foi encerrada antes do fim.
- Estas decisões substituem as decisões 2 e 4 do brainstorm de 01/07 (gravar a cada série concluída e retomar pelo status) e a de não ter uma entidade de exercício da sessão.

### Domínio

- Nova feature de domínio `WorkoutSession`, com um agregado que contém os exercícios da sessão, e cada um contém suas séries.
- O contrato do repositório tem duas operações:
  - **criar sessão:** recebe o agregado sem ids e devolve a sessão criada;
  - **listar sessões do usuário:** recebe o id do usuário e devolve as sessões com exercícios e séries, da mais recente para a mais antiga pelo início.
- Um caso de uso de mutação para criar. A listagem não ganha caso de uso nem hook neste card: serve aos testes agora e ao histórico depois. Por isso também não há chaves de cache nem invalidação.
- O usuário é o que está logado no contexto de autenticação. A área logada já garante que ele existe.

### Schema

Versão do schema de 4 para 5, só com criação de tabelas. Nenhuma tabela existente muda e nenhum dado precisa ser migrado.

| Tabela | Colunas |
| --- | --- |
| `workout_sessions` | `user_id`, `workout_id`, `workout_title`, `workout_description`, `workout_category`, `workout_image_url` (opcional), `start_date`, `end_date` |
| `workout_session_exercises` | `workout_session_id`, `exercise_id`, `name`, `muscles_groups` (JSON), `banner_url` (opcional), `position` |
| `workout_session_sets` | `workout_session_exercise_id`, `position`, `planned_reps`, `planned_rest`, `reps`, `rest` |

- Todas têm `created_at` e `updated_at`, como as demais.
- `user_id`, `workout_session_id` e `workout_session_exercise_id` são indexadas.
- `workout_id` e `exercise_id` são só referência para estatísticas futuras. São texto simples, não relação, porque o original pode não existir mais. Nada que for exibido pode depender deles.
- `position` começa em 1 e segue a ordem do plano, não a ordem em que as séries foram concluídas. É refeita só com o que entrou na sessão, tanto para séries quanto para exercícios.
- `rest` e `planned_rest` são em segundos.
- As imagens não são duplicadas. Da foto da galeria fica só o nome do arquivo, porque no iOS a pasta do app muda quando ele é atualizado; o caminho é montado na leitura. Se o arquivo for apagado, o histórico mostrará a imagem padrão.

### Repetições obrigatórias

- Uma série só conta como feita com as reps preenchidas. **Isso muda a tela de hoje**, que preenche o campo com a meta quando a pessoa toca no ✓ sem digitar.
- Tocar no ✓ com o campo vazio não marca a série nem inicia descanso: leva o foco para o campo de reps.
- A meta continua aparecendo como dica dentro do campo vazio, sem valer como reps feitas.
- Apagar as reps de uma série feita já a devolve para pendente, e "Concluir" no teclado com o campo vazio já não marca. Os dois continuam assim.

### Descanso salvo

- É o descanso total da série: o planejado mais os "+10". Não medimos quanto tempo a pessoa de fato descansou.
- Se ela pular o descanso, salva `0`, mesmo que parte do tempo já tenha passado. Desfazer o pulo volta a valer o total.
- Só pular zera. Um descanso interrompido por outra série concluída, ou pela saída da tela, vale o total.
- A última série pendente não inicia descanso, então fica com `0`.
- Desmarcar uma série descarta o descanso dela. Ao marcar de novo, vale o novo.

### Tempo total

- O início é a abertura da tela, e o fim é o toque que finaliza. Se a gravação falhar e a pessoa tentar de novo, vale o toque que gravou.
- O tempo exibido é calculado pela diferença entre a hora atual e o início, não pela soma de ticks, porque o contador do JS pausa em segundo plano.
- Formato `mm:ss`, passando para `h:mm:ss` a partir de uma hora.

### Tela

| Situação | Comportamento |
| --- | --- |
| Tocou no ✓ sem digitar as reps | Não marca a série nem inicia descanso. O foco vai para o campo de reps |
| Marcou a última série pendente | Para o descanso em andamento, não inicia outro e abre o modal de finalizar |
| Fechou o modal de finalizar | Volta para a tela com tudo marcado. Finaliza pelo botão voltar, ou desmarcando e marcando qualquer série |
| Voltar com ao menos uma série feita | Abre o modal de saída |
| Voltar sem nenhuma série feita | Sai direto, sem modal e sem gravar |
| Gravou com sucesso, pelos dois modais | Volta aos detalhes do treino com o toast de sucesso "Treino finalizado!" |
| Falhou no modal de saída | O modal fecha, a pessoa sai da tela e vê o toast "Erro ao salvar". O treino se perde |
| Falhou no modal de finalizar | O modal continua aberto, mostra "Erro ao salvar. Tente de novo." e passa a oferecer "Finalizar sem salvar" |

- A gravação roda uma vez por toque: durante ela, o botão mostra o carregamento e fica desabilitado, e o modal não fecha (nem pelo X, nem tocando fora, nem pelo voltar do Android).
- "Finalizar sem salvar" volta aos detalhes do treino sem gravar e sem toast.
- O modal de finalizar substitui o alerta "Treino finalizado!".
- O modal "Ainda falta treino" não muda.
- O bloqueio da navegação de volta passa a valer só quando há série feita. O hook que intercepta a volta precisa receber se o bloqueio está ativo.
- **Erro dentro do modal:** o toast do app fica na raiz e o modal nativo abre por cima dele. Com o modal aberto, o toast ficaria escondido, por isso essa falha aparece no próprio modal. Nos outros casos o modal já fechou e o toast funciona.
- O tratamento de erro padrão dá preferência à mensagem do erro do repositório. O texto que chega à pessoa precisa ser "Erro ao salvar".
- Os textos novos respeitam os limites de fonte do sistema que a tela já usa.

### Protótipo

Os modais de saída e de finalizar, este com a versão de erro, estão aprovados no protótipo da sessão de treino (mobile). Ao terminar a implementação, a tela volta para `implementada` e o verificador do design system precisa passar sem diferenças.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela da sessão com os providers de teste, interagir como a pessoa faria e ler o que foi gravado pela listagem de sessões do repositório em memória. É o ponto que o projeto já usa. Nada de testar hooks, adapters ou o caso de uso isoladamente.
- **Um bom teste aqui** verifica o que a pessoa vê (modal, toast, navegação) e o que ficou gravado, não como a tela calcula.
- A falha de gravação é simulada espionando a criação de sessão do repositório, como outras telas já fazem com seus repositórios.
- O usuário precisa estar logado antes de renderizar, e o teardown limpa também o repositório de sessões e a autenticação.
- O descanso e o tempo total usam os timers falsos que a suíte da sessão já tem.

**O que cobrir**

- Gravação ao concluir tudo e ao sair antes, conferindo treino, exercícios, séries, metas, reps, posições, usuário, início e fim.
- Só séries feitas entram, a numeração é refeita e exercícios sem série feita ficam de fora.
- Tocar no ✓ sem reps não marca a série, não inicia descanso e não entra na gravação.
- Descanso salvo: total, com "+10", zero ao pular, total ao desfazer o pulo, total quando outra série ou a saída o interrompe e zero na última.
- O modal de finalizar abre em qualquer ordem de conclusão, não inicia descanso, fecha sem gravar e reabre ao marcar de novo.
- Voltar sem série feita sai sem modal, inclusive pela volta nativa, e nada é gravado.
- Falha nos dois modais, nova tentativa com sucesso, "Finalizar sem salvar" e toque duplo gravando uma vez só.
- A sessão gravada não muda depois de editar ou excluir o treino original.
- Tempo total avançando e mudando de formato após uma hora.
- Listagem só com as sessões do usuário, da mais recente para a mais antiga.

**Testes existentes que mudam**

- O que espera a meta como reps ao marcar sem digitar deixa de valer e dá lugar à nova regra.
- Todos os que marcam uma série sem digitar precisam preencher as reps antes. O helper que marca a série pode fazer isso.
- O do alerta "Treino finalizado!" passa a verificar o modal.
- Os de confirmação de saída precisam de uma série feita antes de voltar.
- Os que marcam a última série pendente e esperam um descanso precisam de outra série pendente na fixture.

**Atenção com a fixture:** no repositório em memória, o `id` do exercício dentro do treino é o do exercício do treino, enquanto no Watermelon é o do catálogo. O teste não deve tirar conclusões sobre a referência ao exercício a partir disso.

**Fora dos testes automatizados:** a gravação real no Watermelon e a atualização de quem já tem o app instalado na versão 4 do schema. As duas precisam ser conferidas no app.

## Out of Scope

- Tela de histórico e o caso de uso de leitura.
- Retomar um treino interrompido, ou guardar rascunho durante a sessão.
- Adicionar séries extras durante a sessão ([#36](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/36)). As tabelas já comportam.
- Calendário da home integrado ao banco ([#25](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/25)).
- Notificação ao vivo durante o treino ([#16](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/16)).
- Mudar o logout, que continua apagando o banco inteiro, inclusive as sessões.
- `user_id` na tabela de treinos ([#22](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/22)).
- Versão desktop do protótipo.

## Further Notes

Dados para a implementação:

- **Feature:** `WorkoutSession` (persistência)
- **Tela:** `src/ui/screens/WorkoutSession/`
- **Entidades de domínio:** `WorkoutSessionModel`, `WorkoutSessionExerciseModel` e `WorkoutSessionSetModel` (novas); `WorkoutModel`, `ExerciseWithWorkoutSetsModel`, `WorkoutExerciseSetModel` e `AuthModel` (existentes)
- **Arquivo de teste:** `src/ui/screens/WorkoutSession/__tests__/WorkoutSession.tsx` (já existe e será ampliado)
- **Protótipo:** `design-system/screens/workout-session-v2.html`, estados `exit`, `finish` e `finish-error`

Ordem sugerida, seguindo Domain → Infra → UI: modelos e contrato, migration (skill `create-watermelon-migration`), repositório nas duas implementações (skill `create-repos`), caso de uso (skill `create-use-cases`), a tela e, por fim, os testes de integração (skill `create-integration-tests`).

O novo provider de repositório entra no agrupador de providers que o app e o `customRender` já compartilham, então os testes o recebem sem ajuste.
