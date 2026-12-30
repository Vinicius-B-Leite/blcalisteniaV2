# Treino do dia na Home

**Card:** [#25 — Calendar da home (integrar com banco)](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/25)

## Problem Statement

O card do topo da Home é fixo. Ele sempre mostra "0 min" e "Criar treino", mesmo para quem já tem treinos cadastrados ou já treinou hoje, e tocar nos blocos não faz nada. Quem abre o app não descobre ali qual é o treino do dia nem consegue começar por ali.

A faixa de dias também erra na virada do mês: em 30 de dezembro, ela mostra 31, 32 e 33.

## Solution

O card passa a refletir o dia da pessoa e a levar para o próximo passo:

| Estado | Quando aparece | Blocos | Ao tocar no último bloco |
| --- | --- | --- | --- |
| Nenhum treino para hoje | Não há treino criado, ou nenhum é do dia da semana atual | `0min` · Criar treino | Abre Meus treinos com o modal de criar já aberto |
| Treino não iniciado | Há treino marcado para o dia da semana atual | `0min` · Iniciar treino | Abre os detalhes desse treino |
| Já treinou hoje | Há sessão terminada hoje | Duração · 5/5 exercícios · Ver detalhes | Nada, por enquanto |

A faixa de dias mostra a semana certa e destaca o dia atual. O card se atualiza quando a pessoa volta para a Home, sem ela precisar recarregar nada.

## User Stories

### Nenhum treino para hoje

1. Como pessoa nova no app, quero ver "Criar treino" na Home, para saber por onde começar.
2. Como pessoa nova no app, quero que "Criar treino" abra Meus treinos com o modal já aberto, para criar o treino sem procurar o botão.
3. Como praticante com treinos só em outros dias, quero ver "Criar treino" em um dia sem treino, para montar um treino para hoje se quiser.
4. Como praticante, quero que o modal abra só quando eu venho do "Criar treino" da Home, para não ser interrompido ao abrir Meus treinos pela tab bar.
5. Como praticante que fechou o modal sem criar, quero ficar em Meus treinos, para continuar navegando.
6. Como praticante que fechou o modal e voltou depois pela tab bar, quero que ele não reabra, para não ter que fechar de novo.
7. Como praticante que tocou em "Criar treino" uma segunda vez, quero que o modal abra de novo, para que o botão funcione sempre.
8. Como praticante que acabou de criar um treino para hoje, quero voltar para a Home e ver "Iniciar treino", para começar na hora.

### Treino não iniciado

9. Como praticante, quero que a Home reconheça o treino marcado para o dia da semana de hoje, para não ter que procurar na lista.
10. Como praticante com mais de um treino no mesmo dia, quero que a Home use o criado por último, para seguir o meu plano mais atual.
11. Como praticante, quero que "Iniciar treino" abra os detalhes do treino, para conferir os exercícios antes de começar.
12. Como praticante, quero ver "0min" antes de treinar, para saber que ainda não treinei hoje.
13. Como praticante com um treino de hoje ainda sem exercícios, quero que "Iniciar treino" me leve aos detalhes do mesmo jeito, para adicionar os exercícios lá.
14. Como praticante com mais de 20 treinos, quero que o de hoje seja encontrado seja qual for a posição dele na lista, para não ver "Criar treino" por engano.
15. Como praticante que excluiu o treino de hoje, quero que a Home deixe de oferecê-lo, para não abrir um treino que não existe.

### Já treinou hoje

16. Como praticante que já treinou, quero ver quanto tempo durou o treino, para ter esse retorno logo na Home.
17. Como praticante que já treinou, quero ver quantos exercícios fiz do total planejado, para saber se completei o treino.
18. Como praticante que saiu antes do fim, quero ver, por exemplo, "3/5 exercícios", para saber que ficou incompleto.
19. Como praticante, quero que editar ou excluir o treino depois não mude esses números, para que reflitam o que eu fiz.
20. Como praticante que treinou duas vezes no dia, quero ver o treino que terminou por último, para ter o mais atual.
21. Como praticante com dois treinos marcados para hoje, quero que concluir um deles já mude o card para "Já treinou hoje", para ver o que fiz. Se for fazer o segundo, entro por Meus treinos.
22. Como praticante que fez hoje um treino marcado para outro dia, quero que ele também conte, para que o card mostre que treinei.
23. Como praticante que terminou o treino depois da meia-noite, quero que ele conte para o dia em que terminou, para seguir a mesma regra que valerá quando for possível retomar um treino.
24. Como praticante que treinou ontem, quero que o treino de ontem não apareça como feito hoje, para saber que hoje ainda falta.
25. Como praticante com treinos salvos antes desta mudança, quero ver só "5 exercícios", para não ver um total inventado.
26. Como praticante, quero ver "Ver detalhes" no card, mesmo sem ação ainda, para que o lugar dele já seja conhecido.

### Tempo do treino

27. Como praticante, quero ver a duração sem arredondamento, como "40s" ou "1min 10s", para saber o tempo real.
28. Como praticante de um treino longo, quero ver só horas e minutos, como "1h 1min", para ler rápido.

### Faixa de dias

29. Como praticante, quero ver os dias da semana atual com hoje em destaque, para me situar.
30. Como praticante, quero que a virada de mês e de ano apareça certa, como 30, 31, 1 e 2, para confiar no calendário.

### Atualização, carregamento e erro

31. Como praticante que acabou de finalizar um treino, quero voltar para a Home e ver "Já treinou hoje", para não ver um dado antigo.
32. Como praticante, quero que a Home se atualize quando volto para ela ou reabro o app, para não precisar recarregar.
33. Como praticante, quero ver um skeleton no lugar do card na primeira carga, para saber que os dados estão vindo.
34. Como praticante, quero que o card não pisque nas atualizações seguintes, para continuar lendo enquanto ele se atualiza.
35. Como praticante, quero ver um aviso quando os dados não puderem ser carregados, para não achar que meus treinos sumiram.
36. Como praticante, quero que a Home tente de novo na próxima vez que eu a abrir depois de um erro, para não ficar presa nele.

## Implementation Decisions

### Qual estado aparece

- A ordem de decisão é: sessão terminada hoje, depois treino do dia, depois nenhum treino para hoje.
- "Hoje" é o dia do calendário no fuso do aparelho.
- A sessão pertence ao dia em que **terminou**. Quem começou às 23h40 e terminou à 0h20 treinou no dia novo, e nele o card já mostra "Já treinou hoje".
- O dia da semana do treino segue o padrão que o domínio já usa: 0 é domingo e 6 é sábado.
- Os três estados substituem os quatro que hoje estão escritos no card. "Retomar treino" sai do código até o [#40](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/40), e o texto "Continuar treino" vira "Iniciar treino".

### Domínio e repositórios

- O contrato de treinos ganha uma busca: **o treino mais recente criado para um dia da semana**, ou nada.
- O contrato de sessões ganha uma busca: **a última sessão do usuário terminada em um intervalo**, ou nada. Ela devolve a sessão com seus exercícios.
- As duas filtram e ordenam no banco e devolvem no máximo um registro. As listagens atuais não servem: a de treinos é paginada de 20 em 20 e sem ordem definida, e a de sessões carrega todas, com exercícios e séries.
- A data de criação do treino existe no banco, mas não no domínio. Ela é usada só para ordenar e continua fora do modelo.
- Os dias da semana ficam no banco como texto JSON com dígitos de 0 a 6, então o filtro pode ser feito pelo texto do dígito.
- No repositório em memória não há data de criação: o mais recente é o último inserido.
- **Um único caso de uso de leitura** devolve a situação do dia para a tela, em uma só query. Ele procura a sessão e só busca o treino se não houver nenhuma. Com isso há um só carregamento, um só erro e um só cache.
- O usuário é o que está logado no contexto de autenticação. Os treinos continuam sem dono ([#22](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/22)).

### Total planejado de exercícios

- A sessão passa a guardar quantos exercícios o treino tinha ao ser finalizado. Hoje só entram os exercícios com alguma série feita, então o total se perde.
- O schema vai da versão 5 para a 6, com uma coluna numérica opcional em `workout_sessions`: `planned_exercises_count`.
- As sessões que já existem ficam sem valor e continuam válidas.
- O número feito é a quantidade de exercícios gravados na sessão.

| Situação | Texto |
| --- | --- |
| Sessão com total | `3/5 exercícios` |
| Total igual a 1 | `1/1 exercício` |
| Sessão antiga, sem total | `5 exercícios`, ou `1 exercício` |

### Duração

É a diferença entre o fim e o início da sessão, sem arredondar para cima.

| Duração | Texto |
| --- | --- |
| Menos de 1 minuto | `40s` |
| Minutos exatos | `1min` |
| Menos de 1 hora | `1min 10s` |
| 1 hora exata | `1h` |
| Mais de 1 hora | `1h 1min`, sem os segundos |

- Os estados sem treino feito mostram `0min`.
- É um formato novo, ao lado dos de cronômetro que já existem. O tempo da tela de sessão não muda.

### Abrir o modal pela Home

- "Criar treino" navega para a aba de treinos com um parâmetro de rota que pede o modal aberto.
- A tela de treinos **consome o parâmetro uma vez**: abre o modal e limpa o parâmetro. Ela é uma aba e continua montada, então um parâmetro que ficasse ali reabriria o modal depois.
- O toque precisa funcionar também quando a aba já foi aberta antes.
- O modal abre sem esperar a lista carregar.
- Depois de criar ou fechar, a pessoa fica em Meus treinos, como hoje.

### Atualização e cache

- O cache dura 5 minutos, o padrão das queries do app.
- Ao abrir a Home, os dados são buscados de novo só se o cache tiver vencido ou sido limpo. A Home é uma aba e não é remontada, então é preciso reagir ao foco da tela.
- Voltar do segundo plano com a Home na tela conta como abrir a Home.
- Limpam o cache: criar, editar e excluir treino, e salvar uma sessão. Salvar sessão hoje não limpa nada. A edição só terá efeito com o [#39](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/39) resolvido.
- Limpar o cache não pode atrasar a ação que o causou: finalizar o treino não espera a Home se atualizar.
- **A virada do dia não limpa o cache.** À meia-noite, o card continua no dia anterior até o cache vencer ou o app ser fechado e aberto.
- A faixa de dias usa a mesma data da busca, para nunca destacar um dia e mostrar o treino de outro.

### Carregamento e erro

- Na primeira carga, um skeleton ocupa o lugar do card inteiro, incluindo a faixa de dias, com a mesma altura. "Sugestões" e "Blog" não mudam.
- Nas atualizações seguintes, os dados antigos ficam na tela até os novos chegarem.
- Se a primeira carga falhar, o card mostra "Nenhum treino para hoje", com a data atual, e um toast de erro: "Não foi possível carregar seu treino de hoje".
- Se uma atualização falhar com dados já na tela, eles permanecem e o mesmo toast aparece.
- O tratamento de erro padrão dá preferência à mensagem do repositório. O texto que chega à pessoa precisa ser o de cima.
- O erro só aparece depois das novas tentativas padrão da biblioteca de queries, e até lá o skeleton continua. Essa configuração não muda.

### Tela

- A faixa mostra a semana de domingo a sábado, sem toque e sem marcar os dias treinados.
- "Ver detalhes" aparece como no protótipo, mas não reage ao toque nem se anuncia como botão para o leitor de tela.
- Cada estado, o skeleton e os blocos tocáveis recebem test IDs. A Home ainda não tem nenhum.

### Protótipo

A Home mobile está aprovada no protótipo, com os três estados e o de carregamento. O estado de treino em andamento também está desenhado, mas fica para o #40. Ao terminar a implementação, a tela volta para `implementada` e o verificador do design system precisa passar sem diferenças.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela com os providers de teste e os repositórios em memória, interagir como a pessoa faria e conferir o que aparece e para onde o app navega. É o ponto que o projeto já usa. Nada de testar hooks, formatadores ou o caso de uso isoladamente.
- **Um bom teste aqui** verifica o estado que a pessoa vê e o que acontece ao tocar, não como a tela decide.
- A referência é a suíte da sessão de treino, que já semeia sessões, faz login antes de renderizar e simula falha espionando o repositório.
- A data atual precisa ser fixada nos testes, para que o dia da semana e a virada de mês sejam previsíveis.
- O mock global do roteador não tem o evento de foco da tela. A suíte da Home precisa oferecê-lo e conseguir dispará-lo.
- O teardown limpa os repositórios de treinos e de sessões, a autenticação e o cache.

**Home (suíte nova)**

- Sem treino criado, e com treinos só em outros dias: "Criar treino" navega para a aba de treinos pedindo o modal.
- Treino do dia: "Iniciar treino" abre os detalhes do treino certo, inclusive com dois no mesmo dia, com mais de 20 cadastrados e com um treino sem exercícios.
- Sessão terminada hoje vence o treino do dia, e a última a terminar vence as outras.
- Sessão que começou ontem e terminou hoje conta. Sessão terminada ontem e sessão de outro usuário não contam.
- Exercícios feitos e total, sessão sem total e singular.
- Duração em cada faixa da tabela.
- "Ver detalhes" não navega.
- Semana com virada de mês e de ano, com hoje em destaque.
- Skeleton na primeira carga e dados mantidos durante a atualização.
- Erro na primeira carga, com o toast, e recuperação na próxima abertura.
- Foco dentro dos 5 minutos não busca de novo; depois deles, busca. O mesmo vale ao voltar do segundo plano.
- Criar um treino, excluir um treino e salvar uma sessão atualizam o card.

**Meus treinos (suíte existente)**

- Com o parâmetro, o modal abre e o parâmetro é limpo.
- Sem o parâmetro, o modal continua fechado.

**Sessão de treino (suíte existente)**

- O total planejado é gravado ao concluir tudo e ao sair antes do fim.

**Fora dos testes automatizados:** as duas buscas novas no Watermelon e a atualização de quem está na versão 5 do schema. As duas precisam ser conferidas no app, com treinos em dias diferentes, dois treinos no mesmo dia e uma sessão gravada antes da atualização.

## Out of Scope

- Treino em andamento e "Retomar treino" ([#40](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/40)).
- Ação do "Ver detalhes" e marcação dos dias treinados ([#41](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/41)).
- Corrigir a edição de treino ([#39](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/39)). Deve ser feita antes ou junto: hoje, quem cadastrou o dia errado não consegue corrigir, e a Home segue o dia errado.
- Toque nos dias da faixa.
- `user_id` na tabela de treinos ([#22](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/22)).
- O sino da Home, que hoje faz logout e apaga o banco inteiro ([#28](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/28)).
- A contagem fixa de exercícios nos cards de Meus treinos.
- Versão desktop do protótipo.

## Further Notes

Dados para a implementação:

- **Feature:** `Home` (treino do dia)
- **Tela:** `src/ui/screens/Home/`, componente `src/ui/screens/Home/components/CardCalendar/`
- **Outras telas afetadas:** `src/ui/screens/WorkoutList/` (modal vindo da Home) e `src/ui/screens/WorkoutSession/` (total planejado)
- **Entidades de domínio:** `WorkoutModel`, `WorkoutSessionModel` (ganha o total planejado) e `AuthModel`, todas existentes
- **Arquivos de teste:** `src/ui/screens/Home/__tests__/Home.tsx` (novo), `src/ui/screens/WorkoutList/__tests__/WorkoutList.tsx` e `src/ui/screens/WorkoutSession/__tests__/WorkoutSession.tsx` (existentes)
- **Protótipo:** `design-system/screens/home.html`, estados `no-workout`, `not-started`, `finished` e `loading`
- **Documentação do banco:** `docs/databaseModel/README.md` ganha a coluna nova

Ordem sugerida, seguindo Domain → Infra → UI: modelo e contratos, migration (skill `create-watermelon-migration`), repositórios nas duas implementações (skill `create-repos`), caso de uso (skill `create-use-cases`), gravação do total na sessão, modal em Meus treinos, a Home e, por fim, os testes de integração (skill `create-integration-tests`).
