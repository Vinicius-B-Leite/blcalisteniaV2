# Exercício único no treino

**Card:** [#49 — Mesmo exercício pode ser adicionado duas vezes ao treino](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/49), que juntou o #44 e o #23.

**Deve ser feito antes de:** [#38 — Placeholder da série ser do último treino](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/38) (spec 06), que conta com cada exercício aparecendo uma vez só no treino.

## Problem Statement

Dá para adicionar o mesmo exercício mais de uma vez ao mesmo treino, e nada avisa a pessoa. Isso acontece por três caminhos:

- **Pela busca:** ela não mostra o que já está no treino e deixa escolher de novo.
- **Pelo modal:** depois de adicionar ou cancelar, o exercício escolhido continua guardado. O próximo "Adicionar exercícios" abre com ele preenchido, e o modal chega a abrir sozinho ao entrar em qualquer treino.
- **Pelo catálogo:** cada abertura do app cadastra de novo os exercícios padrão. A busca mostra várias cópias do mesmo exercício, e cada cópia conta como um exercício diferente.

Além disso, quando algo falha ao adicionar, a mensagem de erro fica escondida atrás do modal.

## Solution

Um treino passa a ter cada exercício uma vez só.

Na busca, o exercício que já está no treino continua na lista, em cinza, com "Já está no treino" e um ✓ no lugar do +. Não dá para selecioná-lo.

O modal de adicionar abre vazio, a não ser na volta da busca. Enquanto salva, ele mostra o carregamento e não fecha. Se algo der errado, o erro aparece dentro dele.

A busca mostra cada exercício padrão uma vez só.

## User Stories

### Ver o que já está no treino

1. Como praticante, quero ver na busca quais exercícios já estão no treino, para não escolher um repetido.
2. Como praticante, quero ler "Já está no treino" no próprio item, para entender por que não posso adicioná-lo.
3. Como praticante, quero que o exercício continue no lugar dele na lista, para não achar que ele sumiu e criar outro igual.
4. Como praticante, quero que o item bloqueado pareça diferente do selecionado, para não confundir os dois.
5. Como praticante, quero que tocar no ✓ não faça nada, para não mudar o treino sem querer.
6. Como praticante que pesquisa por nome ou filtra por músculo, quero que a marcação continue certa nos resultados, para confiar nela.
7. Como praticante que rola a lista, quero que os itens carregados depois também venham marcados, para que a regra valha em toda a busca.
8. Como praticante, quero que a lista já apareça com as marcações, para um item não ficar bloqueado na minha frente.
9. Como praticante, quero que digitar e filtrar não recarreguem os exercícios do treino, para que a busca continue rápida.
10. Como praticante que acabou de adicionar um exercício, quero vê-lo marcado na próxima busca, para seguir montando o treino.
11. Como praticante que monta vários treinos, quero que a marcação seja só do treino aberto, para usar o mesmo exercício em treinos diferentes.
12. Como pessoa que usa leitor de tela, quero ouvir o nome do exercício e "já está no treino", para saber que não posso adicioná-lo.

### Exercícios próprios

13. Como praticante com exercícios próprios, quero que eles também apareçam marcados, para que a regra seja a mesma para todos.
14. Como praticante, quero continuar editando um exercício próprio que já está no treino, para corrigir o nome ou os músculos dele.
15. Como praticante, quero que o exercício editado continue marcado, para que mudar o nome não libere uma cópia.
16. Como praticante, quero poder ter um exercício próprio com o mesmo nome de outro, para registrar variações.
17. Como praticante que acabou de criar um exercício na busca, quero poder selecioná-lo, para adicioná-lo ao treino.

### Remover e adicionar de novo

18. Como praticante que removeu um exercício do treino, quero vê-lo liberado na busca, para adicioná-lo de novo.
19. Como praticante, quero definir séries, repetições e descanso do zero ao adicionar de novo, para não herdar a configuração antiga.
20. Como praticante que já tem um treino com exercício repetido, quero que ele continue funcionando, para não perder o que configurei.
21. Como praticante nesse caso, quero remover só a cópia que não quero, para manter a outra com as séries dela.
22. Como praticante nesse caso, quero que o exercício só seja liberado na busca quando a última cópia sair, para não criar outra duplicata.

### Adicionar

23. Como praticante, quero que o modal abra vazio depois de adicionar um exercício, para escolher o próximo sem apagar o anterior.
24. Como praticante que cancelou, quero que o modal abra vazio na próxima vez, para não adicionar o que desisti.
25. Como praticante, quero que o modal só abra sozinho quando volto da busca com um exercício escolhido, para não ser interrompido ao abrir um treino.
26. Como praticante, quero ver que o exercício está sendo salvo, para não tocar de novo.
27. Como praticante que tocou duas vezes em "Adicionar", quero que o exercício entre uma vez só, para não ter que remover a cópia.
28. Como praticante, quero que o modal não feche enquanto salva, para saber se deu certo.
29. Como praticante, quero que o exercício entre completo, com todas as séries, ou não entre, para não ficar com um exercício pela metade.

### Quando algo dá errado

30. Como praticante, quero ver o erro dentro do modal, para que ele não fique escondido.
31. Como praticante, quero que o modal continue aberto com o que digitei, para tentar de novo sem preencher tudo.
32. Como praticante, quero que o erro suma quando tento de novo ou escolho outro exercício, para não ler um aviso antigo.
33. Como praticante que tentou adicionar um exercício repetido, quero que o erro diga isso, para escolher outro em vez de insistir.
34. Como praticante, quero usar a busca mesmo se os exercícios do treino não puderem ser lidos, para não ficar travado.
35. Como pessoa que usa leitor de tela, quero que o erro seja anunciado, para saber que não deu certo.

### Catálogo

36. Como praticante, quero ver cada exercício padrão uma vez só na busca, para saber qual escolher.
37. Como praticante, quero que abrir o app não mude a lista de exercícios, para que ela não cresça sozinha.

## Implementation Decisions

### O que é o mesmo exercício

- Vale o item do catálogo, e não o nome. Dois exercícios diferentes com o mesmo nome podem estar no mesmo treino.
- A regra é por treino. O mesmo exercício pode estar em quantos treinos a pessoa quiser.
- Treinos que já têm duplicata não são alterados. Não há migration nem limpeza de dados.
- **Não há mudança de schema.**

### Busca

- A tela lê os exercícios do treino pelo caso de uso de leitura que já existe, o que devolve só os exercícios, sem as séries. O treino é o que a rota já recebe.
- A leitura acontece uma vez, ao abrir a tela, e vem do cache quando os detalhes do treino já a carregaram. Digitar, filtrar e carregar mais itens comparam com o que está na memória.
- O carregamento da tela só termina quando o catálogo e os exercícios do treino tiverem respondido.
- Se a leitura dos exercícios do treino falhar, a lista abre sem marcações. O toast de erro que essa leitura já mostra continua, porque ali não há modal na frente. Quem barra a duplicata nesse caso é o repositório.
- A falha só é conhecida depois das novas tentativas padrão da biblioteca de queries, e até lá o carregamento continua. Essa configuração não muda.
- Adicionar e remover já limpam o cache dessa leitura. Isso basta para a marcação ficar em dia na próxima abertura.

**Item bloqueado**

| Parte | Disponível | Já está no treino |
| --- | --- | --- |
| Nome | Cor padrão | Cinza |
| Segunda linha | Músculos | "Já está no treino", em cinza |
| Ação à direita | Botão + | ✓ cinza, sem borda nem fundo, no mesmo espaço do + |
| Foto | Normal | Normal |
| Excluir e editar (exercício próprio) | Funcionam | Funcionam |

- O ✓ não é um botão: não reage ao toque nem se anuncia como tal.
- O laranja continua reservado para o item selecionado.

### Remover do treino

- Continua só nos detalhes do treino. A busca não remove.
- A lixeira da busca exclui o exercício próprio do app, como hoje. O texto do modal dela não muda.

### Adicionar

- O contrato do repositório para adicionar um exercício não muda de forma. Muda o que ele garante, nas duas implementações:
  - **Recusa a duplicata** com um erro próprio, de conflito (409), que a tela consegue distinguir das outras falhas. Hoje qualquer erro vira a mesma mensagem genérica, e o de conflito precisa passar por esse tratamento sem ser trocado.
  - **Grava tudo ou nada.** No Watermelon, a checagem, o exercício e as séries ficam em uma única escrita. Assim, dois pedidos seguidos também não passam.
- O tudo ou nada é necessário por causa da recusa: um exercício salvo pela metade faria a nova tentativa responder "já está no treino", sem saída para a pessoa.
- As séries mantêm a ordem em que foram pedidas.

### Modal de adicionar

| Momento | "Adicionar" | "Cancelar", X, tocar fora e voltar do Android | "Buscar exercícios" |
| --- | --- | --- | --- |
| Preenchendo | Habilitado com o formulário válido | Fecham e limpam a escolha | Abre a busca |
| Salvando | Carregamento, sem toque | Não respondem | Não responde |
| Erro | Habilitado, tenta de novo | Fecham e limpam a escolha | Abre a busca |

- Adicionar com sucesso fecha o modal e limpa a escolha e os campos.
- O modal só abre sozinho quando a pessoa volta da busca com um exercício escolhido.
- O erro fica acima dos botões, em vermelho, e é anunciado pelo leitor de tela. São dois textos:
  - **Duplicata:** "Este exercício já está no treino."
  - **Outras falhas:** "Erro ao adicionar. Tente de novo."
- O erro some ao tentar de novo, ao fechar e ao ir para a busca.
- O caso de uso de adicionar deixa de mostrar o toast. Quem decide onde mostrar a falha é a tela, como já acontece ao salvar uma sessão.
- No modo de edição, só muda o botão, como descrito a seguir.

### Botão

O componente `Button` muda em dois pontos, que valem para o app todo:

- **Desabilitado ou carregando, ele nunca aceita toque.** Hoje, quando recebe as duas propriedades juntas, a de desabilitado vence e o toque passa durante o carregamento. Isso já afeta "Salvar" na edição do exercício e a confirmação na escolha de imagem.
- **O `ghost` não ganha fundo quando desabilitado.** Fica só o texto, em cinza. Os botões "Cancelar" e "Finalizar sem salvar" da sessão de treino também mudam enquanto salvam. As outras variantes continuam com o fundo cinza.

### Detalhes do treino

A lista passa a identificar cada item pelo exercício do treino, e não pelo do catálogo. Sem isso, um treino que já tem duplicata fica com dois itens de mesma identidade.

### Catálogo

- Os exercícios padrão só são cadastrados quando ainda não há nenhum. A checagem atual consulta a segunda página, porque a paginação começa em 0, e por isso nunca encontra nada.
- As cópias que já existem não são limpas pelo app. Elas somem ao reinstalar, o que apaga também os treinos salvos no aparelho.

### Repositório em memória

Os exercícios de um treino passam a sair com o `id` do exercício no catálogo, como no banco real, e com o do exercício do treino em separado. Hoje os dois são iguais nos testes, e o bloqueio da busca não teria como ser verificado.

### Protótipo

As duas telas mobile estão aprovadas no protótipo. Ao terminar a implementação:

- Elas voltam para `implementada`.
- O catálogo de componentes ganha o `ghost` desabilitado, e o comentário no estilo dele, que diz que o app ainda não mudou, sai.
- O verificador do design system precisa passar sem diferenças.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela com os providers de teste e os repositórios em memória, interagir como a pessoa faria e conferir o que aparece e o que ficou gravado. São as suítes que já existem, da busca e dos detalhes do treino. Nada de testar hooks, casos de uso ou o `Button` isoladamente.
- **Um bom teste aqui** verifica o que a pessoa vê, o que ela consegue tocar e quantas vezes o exercício ficou no treino, não como a tela decide.
- A falha é simulada espionando o repositório, e o estado de salvando, segurando a resposta dele. A suíte da sessão de treino já faz isso ao gravar.
- O item bloqueado e o erro do modal recebem test IDs próprios. O item bloqueado não tem o do botão de selecionar.
- O teardown da suíte da busca passa a limpar também o repositório de exercícios do treino.

**Busca (suíte existente)**

- Exercício que está no treino aparece marcado e sem o botão de selecionar. Os outros continuam selecionáveis.
- Exercício que está só em outro treino continua disponível.
- Exercício próprio no treino aparece marcado, com excluir e editar funcionando, e continua marcado depois de editado.
- Exercício com o mesmo nome de um que está no treino continua disponível.
- A marcação continua certa ao pesquisar, ao filtrar e nos itens da segunda página.
- Digitar e filtrar não leem de novo os exercícios do treino.
- A tela fica no carregamento até os exercícios do treino responderem.
- Se essa leitura falhar, a lista abre sem marcações, e dá para selecionar.
- Com um treino que já tem duplicata, o exercício continua marcado depois de remover uma cópia e é liberado ao remover a última.
- Rodar a inicialização do catálogo duas vezes deixa cada exercício padrão uma vez só na lista.

**Detalhes do treino (suíte existente)**

- Depois de adicionar, "Adicionar exercícios" abre o modal vazio. O mesmo vale depois de cancelar e de fechar no X.
- Depois de adicionar, abrir os detalhes de um treino não abre o modal.
- Voltar da busca com um exercício escolhido abre o modal com ele.
- Adicionar um exercício que já está no treino mostra o erro de duplicata, mantém os campos e não muda a lista.
- Outra falha mostra o erro genérico no modal, sem toast, e tentar de novo funciona.
- O erro some ao tentar de novo e ao reabrir o modal.
- Enquanto salva, "Adicionar" não aceita outro toque, e o modal não fecha por nenhum caminho.
- Remover um exercício e adicioná-lo de novo funciona.
- Um treino que já tem duplicata mostra as duas cópias, e remover uma mantém a outra.
- "Salvar", na edição, não aceita outro toque enquanto salva.

**Fora dos testes automatizados:** o Watermelon. Conferir no simulador, com o app reinstalado:

- A duplicata é recusada, inclusive com dois toques rápidos em "Adicionar".
- Uma falha forçada ao gravar as séries não deixa o exercício no treino.
- As séries ficam na ordem certa.
- Depois de abrir o app algumas vezes, a busca mostra 10 exercícios padrão.

## Out of Scope

- Excluir um exercício que está em algum treino ([#43](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/43)). Até lá, a lixeira da busca continua quebrando o treino que usa aquele exercício.
- Remover um exercício do treino pela busca.
- Limpar duplicatas que já existem, nos treinos ou no catálogo.
- Impedir exercícios diferentes com o mesmo nome.
- Completar o cadastro dos exercícios padrão se ele for interrompido no meio.
- Edição das séries: gravar tudo ou nada, mostrar o erro dentro do modal e travar o fechamento.
- Selecionar mais de um exercício por vez na busca.
- Versão desktop do protótipo.

## Further Notes

Dados para a implementação:

- **Feature:** `WorkoutExercise` (exercício único no treino)
- **Telas:**
  - `src/ui/screens/SearchExercises/`, com o item em `components/ExerciseCard/`
  - `src/ui/screens/WorkoutDetail/`, com o modal em `components/AddExerciseModal/`
- **Componente core:** `src/ui/components/core/Button/`
- **Entidades de domínio:** `WorkoutExerciseModel`, `ExerciseWithWorkoutSetsModel`, `ExerciseModel` e `AppError`, todas existentes e sem mudança de formato
- **Caso de uso:** `useAddWorkoutExercise`. A busca lê com `useGetExercisesByWorkout`, que já existe
- **Repositório:** `src/infra/repos/WorkoutExercise/`, nas duas implementações
- **Escolha do exercício:** `src/providers/addWorkoutExercise.tsx`
- **Cadastro do catálogo:** `src/infra/database/useDatabaseSeed.ts`
- **Referência para o erro e a trava do modal:** `src/ui/screens/WorkoutSession/components/FinishSessionModal/`
- **Arquivos de teste:** `src/ui/screens/SearchExercises/__tests__/SearchExercises.tsx` e `src/ui/screens/WorkoutDetail/__tests__/WorkoutDetail.tsx` (já existem e serão ampliados)
- **Protótipo:**
  - `design-system/screens/search-exercises.html`, estados `default` e `selected`
  - `design-system/screens/workout-detail.html`, estados `add-saving`, `add-error` e `add-duplicate`

**Para a spec 06:** ela pede para conferir se este card mudou o `id` do repositório em memória. Mudou. A sessão semeada nos testes dela deve usar o `id` do catálogo, igual ao banco real.

Ordem sugerida, seguindo Domain → Infra → UI: caso de uso sem o toast (skill `create-use-cases`), repositório nas duas implementações (skill `create-repos`), cadastro do catálogo, `Button` (skill `create-core-components`), a busca, o modal e os detalhes do treino e, por fim, os testes de integração (skill `create-integration-tests`).
