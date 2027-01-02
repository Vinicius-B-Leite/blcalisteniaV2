# Excluir exercício que está em um treino

**Card:** [#43 — Excluir exercício quebra os treinos que usam ele](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/43)

**Relacionado:** [#70 — Falha ao carregar os exercícios parece treino vazio](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/70), que fica para depois desta spec.

## Problem Statement

Quem exclui um exercício próprio que está em algum treino perde o acesso a esse treino. Os detalhes deixam de mostrar todos os exercícios, inclusive os que não foram excluídos, e "Começar treino" some.

Nada avisa a pessoa antes. O modal de excluir não diz que o exercício está em um treino, e o problema pode levar alguns minutos para aparecer, porque o app ainda mostra a lista antiga. Quando aparece, não fica claro que a causa foi a exclusão.

Quem já passou por isso continua com o treino quebrado e não tem como consertar pelo app.

## Solution

Excluir um exercício também o tira dos treinos. Os outros exercícios continuam lá, e o treino abre e começa normalmente.

Antes de confirmar, o modal avisa quando o exercício está em algum treino: diz o nome do treino, se for um só, ou quantos são.

Os treinos que já quebraram voltam a abrir sozinhos depois da atualização, sem o exercício excluído. Os treinos já feitos não mudam.

## User Stories

### Saber antes de excluir

1. Como praticante, quero ser avisado de que o exercício está em um treino, para não mudar o treino sem querer.
2. Como praticante, quero ler o nome do treino quando é um só, para saber qual vai mudar, mesmo que não seja o que está aberto.
3. Como praticante que usa o exercício em vários treinos, quero saber quantos são, para medir o efeito da exclusão.
4. Como praticante, quero ver o modal sem aviso quando o exercício não está em nenhum treino, para não me preocupar à toa.
5. Como praticante que excluiu um treino antes, quero que ele não entre na conta, para não ler sobre um treino que não existe mais.
6. Como praticante com um treino antigo que tem o exercício repetido, quero que ele conte como um treino só, para que o número faça sentido.
7. Como praticante que acabou de adicionar ou remover o exercício de um treino, quero que o aviso já considere isso, para confiar nele.
8. Como praticante que mudou o nome de um treino, quero ler o nome novo no aviso, para reconhecer o treino.
9. Como praticante, quero que o modal abra assim que toco na lixeira, para saber que o toque funcionou.
10. Como praticante, quero que "Remover" só funcione depois que o app souber em quais treinos o exercício está, para não confirmar sem ter visto o aviso.
11. Como praticante, quero poder cancelar a qualquer momento, para desistir sem esperar.
12. Como praticante, quero conseguir excluir mesmo se o app não conseguir ver os treinos, para não ficar travado.
13. Como praticante nesse caso, quero ler que o exercício pode estar em algum treino, para decidir sabendo disso.

### Excluir

14. Como praticante, quero que o exercício excluído saia dos meus treinos, para não ver nem treinar algo que apaguei.
15. Como praticante, quero que os outros exercícios do treino continuem lá, com as séries deles, para não ter que refazer o treino.
16. Como praticante, quero que a ordem dos outros exercícios não mude, para reconhecer o meu treino.
17. Como praticante que usa o exercício em vários treinos, quero que ele saia de todos de uma vez, para não procurar um por um.
18. Como praticante com um treino antigo que tem o exercício repetido, quero que todas as cópias saiam, para não sobrar nenhuma.
19. Como praticante que excluiu o único exercício do treino, quero que o treino continue existindo, para adicionar outros.
20. Como praticante, quero que a exclusão aconteça por inteiro ou não aconteça, para não ficar com um treino pela metade.
21. Como praticante, quero ser avisado se a exclusão falhar, para tentar de novo.
22. Como praticante, quero que nada mude no treino quando a exclusão falha, para não perder o que configurei.
23. Como praticante que tinha selecionado o exercício para adicionar, quero que a seleção seja limpa, para não adicionar algo que não existe mais.

### Depois de excluir

24. Como praticante, quero voltar da busca e já ver o treino sem o exercício, para não achar que a exclusão falhou.
25. Como praticante, quero continuar vendo "Começar treino" quando sobram exercícios, para treinar normalmente.
26. Como praticante, quero que a lista de treinos mostre a quantidade certa de exercícios, para que ela combine com os detalhes.
27. Como praticante, quero adicionar outro exercício logo depois de excluir um, para completar o treino.
28. Como praticante, quero que a sessão abra sem o exercício excluído, para não fazer uma série que não planejei.

### Treinos já feitos

29. Como praticante, quero que o histórico continue mostrando o exercício que excluí, para não perder o registro do que fiz.
30. Como praticante, quero que a quantidade de exercícios de um treino já feito não mude, para que um dia completo continue completo.

### Treinos que já quebraram

31. Como praticante que já perdeu a lista de um treino, quero que ela volte depois da atualização, para usar o treino sem recriá-lo.
32. Como praticante nesse caso, quero que as séries dos outros exercícios estejam como deixei, para continuar de onde parei.
33. Como praticante nesse caso, quero não precisar fazer nada, para não ter que descobrir como consertar.

## Implementation Decisions

### O que a exclusão leva junto

- Excluir um exercício exclui também a ligação dele com cada treino e as séries planejadas dessas ligações.
- **É soft delete, nunca permanente:** as linhas são marcadas como excluídas, saem de todas as buscas e continuam no banco. É a mesma marcação que o app já usa no exercício e no treino, sem coluna nova. O app não oferece um jeito de desfazer.
- Todas as ligações saem, inclusive cópias repetidas e as que ficaram de treinos já excluídos.
- **Uma única gravação:** exercício, ligações e séries saem juntos, ou nada sai. A busca das ligações fica dentro dessa gravação.
- Por isso, a responsabilidade é do repositório de exercícios, e não do caso de uso. Duas chamadas em sequência poderiam parar no meio. O contrato de excluir não muda de forma, só o que ele garante.
- Os treinos já feitos não são tocados. Eles guardam uma cópia completa do exercício.

### Leitura dos exercícios do treino

- A leitura com séries passa a ignorar exercícios que não existem mais, e devolve os outros na mesma ordem. A contagem da lista de treinos e a leitura sem séries já funcionam assim.
- **Ignorar não é engolir o erro.** Hoje a busca de um exercício transforma "não encontrado" no mesmo erro genérico de uma falha do banco. A leitura passa a buscar de uma vez os exercícios que existem e a descartar as ligações que sobraram. Uma falha de verdade continua sendo erro.
- É isso que conserta os treinos já quebrados. **Não há migration, limpeza de dados nem mudança de schema.** Uma migration mudaria a versão do banco e impediria o rollback deste update.
- As ligações antigas continuam no banco, sem efeito. O comentário do contrato que diz que excluir um exercício não apaga a ligação deixa de valer e precisa explicar isso.

### Saber em quais treinos o exercício está

- O repositório de exercícios do treino ganha uma leitura nova: recebe o exercício e o usuário e devolve o id e o título de cada treino, sem repetir.
- Só entram os treinos que a pessoa vê na lista dela. Ficam de fora os excluídos e os que não são do usuário, o que inclui treinos antigos sem dono.
- Um caso de uso novo faz essa leitura enquanto o modal está aberto. Ele informa os treinos, se ainda está procurando e se falhou.
- Ele **não mostra toast** quando falha, porque quem avisa é o próprio modal.
- **O aviso nunca usa dado antigo.** A leitura fica no mesmo grupo de cache da lista de treinos, que já é limpo ao criar, editar e excluir um treino e ao adicionar e remover um exercício. Reler um resultado vencido conta como "procurando", e falhar nessa releitura conta como falha.
- Essa configuração não muda as novas tentativas padrão da biblioteca de queries. Em uma falha, "Remover" fica desabilitado até elas acabarem, cerca de 7 segundos.

### Modal de excluir

| Situação | Aviso | "Remover" |
| --- | --- | --- |
| Procurando | Nenhum | Desabilitado |
| Nenhum treino | Nenhum | Habilitado |
| Um treino | "Ele também vai sair do treino {nome}." | Habilitado |
| Dois ou mais | "Ele também vai sair de {n} treinos." | Habilitado |
| A leitura falhou | "Se ele estiver em algum treino, também vai sair dele." | Habilitado |

- O modal abre no toque da lixeira, sem esperar a leitura.
- O aviso fica entre o título e os botões, com o mesmo estilo do modal de sair da sessão.
- O aviso não muda depois que a pessoa confirma, mesmo que a leitura seja refeita antes de o modal fechar.
- "Cancelar" e o X funcionam sempre. Fechar durante a exclusão continua permitido.
- Título, botões, carregamento e toast de erro da exclusão não mudam.
- Não há aviso extra quando o exercício é o único do treino.

### Cache depois da exclusão

- Além do que já limpa hoje, a exclusão passa a invalidar as duas leituras de exercícios do treino, de todos os treinos. É o mesmo que já acontece ao editar um exercício e ao removê-lo de um treino.

### Repositório em memória

- Excluir um exercício passa a tirar também as ligações dele, como nas buscas do banco real. Sem isso, os testes não veem a exclusão chegar ao treino.
- Os repositórios de exercícios e de exercícios do treino passam a depender um do outro nos testes. Cada um só usa o outro dentro das funções, e nunca ao carregar o arquivo.
- A leitura com séries não muda. Os testes guardam nela o nome e os músculos do exercício, e ignorar um exercício inexistente em memória testaria só a simulação.

### Protótipo

- As duas versões da busca, mobile e desktop, já têm os estados novos do modal. O título também foi corrigido: ele usava o texto de remover do treino.
- A tela mobile foi aprovada no protótipo. Ao terminar a implementação, ela volta para `implementada`, e o verificador do design system precisa passar sem diferenças.

### Versão

- Só muda JavaScript. A versão do app, o número da build e a versão do banco ficam iguais.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela com os providers de teste e os repositórios em memória, interagir como a pessoa faria e conferir o que aparece e o que ficou gravado. É a suíte da busca, que já existe e já abre os detalhes do treino junto em um dos casos. Nada de testar o caso de uso, o repositório ou o modal isoladamente.
- **Um bom teste aqui** verifica o que a pessoa lê, o que ela consegue tocar e quais exercícios sobram no treino, não como o app decide.
- A falha é simulada espionando o repositório, e a espera, segurando a resposta dele. A suíte já faz as duas coisas na exclusão.
- O aviso recebe um test ID próprio.
- O helper que abre o modal passa a esperar "Remover" ficar habilitado. Sem isso, os testes de exclusão que já existem tocariam no botão desabilitado.

**Exclusão, com busca e detalhes do treino abertos**

- Excluir um exercício que está no treino tira só ele da lista. Os outros continuam, na mesma ordem, e "Começar treino" também.
- Excluir o único exercício deixa o treino vazio, e o treino continua existindo.
- Um treino com o exercício repetido perde todas as cópias.
- Um exercício que está em dois treinos sai dos dois.
- Uma exclusão que falha não muda o treino.

**Aviso no modal**

- Sem nenhum treino, não há aviso.
- Com um treino, mostra o nome, inclusive quando não é o treino aberto.
- Com dois ou mais, mostra a quantidade.
- Um treino com o exercício repetido conta uma vez.
- Treino excluído e treino de outro usuário não contam.
- Remover o exercício do treino e abrir o modal de novo mostra o aviso atualizado.
- Enquanto procura, o modal está aberto, "Remover" está desabilitado e "Cancelar" funciona.
- Se a leitura falhar, mostra o aviso genérico, sem toast, e excluir funciona.

**Fora dos testes automatizados:** o Watermelon. Conferir em um aparelho:

- **Treino já quebrado:**
  1. Na versão atual, criar um exercício próprio, adicioná-lo a um treino com outros exercícios e excluí-lo pela busca.
  2. Fechar e abrir o app, e ver que o treino não carrega.
  3. Abrir a versão corrigida, sem reinstalar, e ver o treino com os outros exercícios e as séries deles.
- **Exclusão nova:** excluir um exercício que está em dois treinos, fechar e abrir o app e conferir os dois treinos e a contagem da lista.
- **Histórico:** um treino feito antes da exclusão continua mostrando o exercício.
- **Tudo ou nada:** uma falha forçada no meio da exclusão não exclui o exercício nem as ligações.
- **Abertura do modal:** o aviso aparece sem um salto que incomode.

## Out of Scope

- Estado de erro nos detalhes do treino e na sessão ([#70](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/70)).
- Rodar testes automatizados com o WatermelonDB de verdade.
- Limpar do banco as ligações que já ficaram soltas.
- Excluir as ligações ao excluir um treino.
- Trocar por soft delete as exclusões permanentes que já existiam: remover um exercício pelos detalhes do treino e editar as séries dele.
- Desfazer uma exclusão.
- Listar o nome de todos os treinos quando são mais de um.
- Avisar que o treino vai ficar vazio.
- Outras diferenças entre a versão desktop do protótipo e o app.

## Further Notes

Dados para a implementação:

- **Feature:** `Exercise` (exclusão) e `WorkoutExercise` (leituras)
- **Tela:** `src/ui/screens/SearchExercises/`, com o modal em `components/ExerciseCard/components/DeleteExerciseModal/`
- **Entidades de domínio:** `ExerciseModel`, `WorkoutExerciseModel`, `ExerciseWithWorkoutSetsModel` e `WorkoutModel`, todas existentes e sem mudança de formato
- **Casos de uso:** `useDeleteExercise` muda o cache que limpa. O novo fica em `src/domain/WorkoutExercise/useCases/`
- **Repositórios:** `src/infra/repos/Exercise/` e `src/infra/repos/WorkoutExercise/`, nas duas implementações. A causa do bug está em `getExercisesWithSetsByWorkout`, do Watermelon
- **Referência para a gravação única:** `addExercise`, em `WatermelonWorkoutExerciseRepo.ts`
- **Referência para o texto do modal:** `src/ui/screens/WorkoutSession/components/ExitConfirmationModal/`
- **Arquivo de teste:** `src/ui/screens/SearchExercises/__tests__/SearchExercises.tsx` (já existe e será ampliado)
- **Documentação:** `docs/databaseModel/README.md` explica como as ligações são excluídas e precisa citar a exclusão do exercício
- **Protótipo:** `design-system/screens/search-exercises.html` e `desktop-search-exercises.html`, estados `delete`, `delete-one-workout`, `delete-many-workouts`, `delete-searching` e `delete-unknown`

Ordem sugerida, seguindo Domain → Infra → UI: contratos e casos de uso (skill `create-use-cases`), repositórios nas duas implementações (skill `create-repos`), o modal e a busca e, por fim, os testes de integração (skill `create-integration-tests`).
