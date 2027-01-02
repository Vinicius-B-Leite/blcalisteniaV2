# Histórico de treinos

**Card:** [#41 — Tela de histórico de treinos](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/41)

**Relacionado:** muda duas regras que já estão no app, a da spec 04 sobre o que a sessão grava e a da spec 05 sobre o "Ver detalhes" da Home.

## Problem Statement

O app grava cada treino feito, mas a pessoa não tem onde ver isso. Depois que o dia vira, o que ela treinou some da Home, e não há como saber em quais dias treinou, em quais faltou ou o que fez em cada um.

Na Home, "Ver detalhes" aparece depois do treino e não faz nada ao toque.

Quem para o treino no meio também não consegue saber o que ficou faltando: a sessão grava só os exercícios feitos, e os nomes dos outros se perdem.

## Solution

A aba **Histórico** mostra um calendário do mês. Cada dia tem um ponto com a cor do que aconteceu: verde para treino completo, amarelo para incompleto e vermelho para treino marcado e não feito. Ao tocar em um dia, aparecem embaixo um texto sobre ele e os treinos feitos, com cada exercício e as reps de cada série.

A pessoa troca de mês deslizando para o lado ou tocando no nome do mês, que abre a escolha de mês e ano. O calendário vai do dia em que ela criou o usuário até hoje.

"Ver detalhes" na Home passa a abrir o Histórico no dia de hoje.

## User Stories

### Ver o mês

1. Como praticante, quero uma aba de Histórico, para ver meus treinos sem depender da Home.
2. Como praticante, quero ver o mês atual ao abrir a aba, para me situar rápido.
3. Como praticante, quero ver o nome do mês e o ano, para saber qual período estou olhando.
4. Como praticante, quero que a semana comece no domingo, para ler o calendário do mesmo jeito que na Home.
5. Como praticante, quero ver hoje em destaque, para me localizar no mês.
6. Como praticante, quero ver qual dia está selecionado, para saber a que dia o texto e os cards se referem.

### Entender os pontos

7. Como praticante, quero um ponto verde nos dias em que completei um treino, para ver minha constância.
8. Como praticante, quero um ponto amarelo nos dias em que não completei o treino, para saber que treinei, mas faltou algo.
9. Como praticante, quero um ponto vermelho nos dias em que tinha treino marcado e não treinei, para perceber onde falhei.
10. Como praticante, quero que os dias sem treino marcado fiquem sem ponto, para que o descanso não pareça uma falha.
11. Como praticante que fez um treino diferente do marcado, quero que o dia não fique vermelho, para que o que treinei conte.
12. Como praticante que treinou em um dia sem treino marcado, quero ver o ponto do que fiz, para que nenhum treino fique de fora.
13. Como praticante com dois treinos feitos no dia, quero que um completo já deixe o dia verde, para que o segundo não diminua o primeiro.
14. Como praticante que acabou de criar um treino, quero que os dias anteriores à criação dele não fiquem vermelhos, para não ser cobrada por um plano que não existia.
15. Como praticante com treino marcado para hoje, quero ver hoje em vermelho enquanto não treino, para lembrar que ainda falta.
16. Como praticante que terminou o treino depois da meia-noite, quero que ele conte para o dia em que terminou, para seguir a mesma regra da Home.

### Ver um dia

17. Como praticante, quero tocar em um dia e ver o que treinei nele, para lembrar do que fiz.
18. Como praticante, quero ver o nome, a imagem e a duração do treino, para reconhecê-lo.
19. Como praticante, quero ver cada exercício em verde ou vermelho, para saber o que fiz e o que faltou.
20. Como praticante, quero ver as reps de cada série feita, para comparar com outros dias.
21. Como praticante que parou antes do fim, quero ver o nome dos exercícios que não fiz, para saber o que ficou para trás.
22. Como praticante que treinou mais de uma vez no dia, quero ver todos os treinos abertos, do mais recente ao mais antigo, para não perder nenhum.
23. Como praticante, quero recolher e abrir o card de um treino, para focar no que me interessa.
24. Como praticante, quero ver o card abrir e recolher com uma animação, para entender o que mudou na tela.
25. Como praticante com dois ou mais treinos no dia, quero rolar a tela para baixo, para ver todos até o fim.
26. Como praticante que completou o treino, quero ser parabenizada, para me sentir motivada.
27. Como praticante que toca em um dia vermelho, quero ler que não treinei nele, para não confundir com um erro.
28. Como praticante que toca em um dia sem ponto, quero ler que não havia treino marcado, para entender por que não há nada.
29. Como praticante, quero que editar ou excluir o treino original não mude os treinos feitos, para confiar no meu histórico.

### Hoje

30. Como praticante que ainda não treinou hoje, quero um atalho para escolher o treino, para começar dali.
31. Como praticante sem treino marcado para hoje, quero o mesmo atalho, para treinar mesmo assim se quiser.
32. Como praticante que parou o treino de hoje antes do fim, quero ver o que falta, para decidir se treino de novo.
33. Como praticante que acabou de finalizar um treino, quero vê-lo no Histórico ao abrir a aba, para não achar que não foi salvo.

### Trocar de mês

34. Como praticante, quero deslizar para o lado para trocar de mês, para navegar rápido.
35. Como praticante, quero tocar no nome do mês e escolher outro mês e ano, para ir longe sem deslizar várias vezes.
36. Como praticante, quero que o mês escolhido já abra com um dia selecionado, para não ver a tela vazia.
37. Como praticante, quero que o dia selecionado tenha o mesmo número do dia de hoje, para comparar os meses.
38. Como praticante em um dia 31, quero que um mês mais curto selecione o último dia dele, para que a seleção não suma.

### Limites

39. Como praticante, quero que o calendário comece no dia em que criei meu usuário, para não navegar por meses em que eu não usava o app.
40. Como praticante, quero que os dias anteriores à criação do usuário fiquem em cinza e sem toque, para entender que não há nada neles.
41. Como praticante que abre o mês em que criou o usuário, quero que um dia disponível seja selecionado, para não cair em um dia bloqueado.
42. Como praticante, quero que os dias futuros fiquem em cinza e sem toque, para não procurar treinos que ainda não aconteceram.
43. Como praticante, quero não conseguir passar do mês atual, para não me perder em meses vazios.

### Chegar e voltar

44. Como praticante que treinou hoje, quero que "Ver detalhes" na Home abra o Histórico em hoje, para ver o treino que acabei de fazer.
45. Como praticante que estava vendo outro dia, quero que "Ver detalhes" ainda abra em hoje, para ver o que o botão promete.
46. Como praticante que trocou de aba e voltou, quero encontrar o mesmo dia selecionado, para continuar de onde parei.

### Carregamento e erro

47. Como praticante, quero ver o calendário na hora, para não esperar uma tela em branco.
48. Como praticante, quero ver um skeleton no lugar do card enquanto carrega, para saber que os dados estão vindo.
49. Como praticante, quero ler que meu histórico não pôde ser carregado, para não achar que perdi meus treinos.
50. Como praticante, quero tentar de novo na própria tela, para não precisar fechar o app.

### Acessibilidade

51. Como pessoa que usa leitor de tela, quero ouvir a data e o que aconteceu em cada dia, para não depender da cor do ponto.
52. Como pessoa que usa leitor de tela, quero ouvir se cada exercício foi feito e as reps dele, para entender o card.
53. Como pessoa que usa leitor de tela, quero que os dias bloqueados sejam anunciados como desabilitados, para não tentar abri-los.
54. Como pessoa que não consegue deslizar, quero trocar de mês só com toques, para usar a tela inteira.
55. Como pessoa que não distingue as cores, quero entender o dia pelo texto ao tocar nele, para não depender do verde e do vermelho.

## Implementation Decisions

### O que cada dia mostra

| Dia | Ponto | Texto | Abaixo |
| --- | --- | --- | --- |
| Passado, completo | Verde | "Parabéns! Você completou o treino nesse dia." | Cards |
| Passado, incompleto | Amarelo | "Você não completou o treino nesse dia." | Cards |
| Passado, marcado e não feito | Vermelho | "Você não treinou nesse dia." | Nada |
| Passado, sem treino marcado | Nenhum | "Nenhum treino marcado para esse dia." | Nada |
| Hoje, completo | Verde | "Parabéns! Você completou o treino de hoje." | Cards |
| Hoje, incompleto | Amarelo | "Você ainda não completou o treino de hoje." | Cards |
| Hoje, marcado e não feito | Vermelho | "Você ainda não começou o treino de hoje." | "Escolher treino" |
| Hoje, sem treino marcado | Nenhum | "Nenhum treino marcado para hoje." | "Escolher treino" |
| Futuro, ou antes da criação do usuário | Nenhum | Em cinza, sem toque | Nada |

- A ordem de decisão é: treino feito no dia, depois treino marcado, depois nada.
- **Completo:** todos os exercícios da sessão têm ao menos uma série feita. Não existe exercício parcial: fazer 1 de 4 séries conta como feito. É a conta que a Home já faz.
- Com mais de um treino no dia, um completo basta para o dia ser verde.
- **Dia do treino:** o dia em que ele terminou, no fuso do aparelho, como na spec 05.
- **Marcado:** há algum treino com aquele dia da semana, criado naquele dia ou antes. Um treino sem exercícios também conta.
- O app não guarda a programação antiga. Vale a dos treinos que existem hoje, então editar os dias de um treino ou excluí-lo muda os vermelhos do passado. Os treinos feitos não mudam.

### Gravação da sessão

- A sessão passa a gravar **todos os exercícios do plano**. O que não foi feito entra sem nenhuma série. Um exercício sem séries no plano fica de fora, inclusive do total planejado: não há como fazê-lo, e o treino nunca ficaria completo.
- Isso **substitui** a regra da spec 04 que deixava de fora os exercícios sem série feita (história 11) e a numeração só com o que entrou. A posição do exercício passa a seguir o plano inteiro.
- As séries não mudam: só as feitas são gravadas, numeradas em sequência.
- Sair sem nenhuma série feita continua não gravando nada.
- **Não há mudança de schema.** O total planejado de exercícios continua sendo gravado.
- **Impacto na Home:** ela conta os exercícios gravados, e passa a contar só os que têm série. Sem isso, "1/3 exercícios" viraria "3/3".
- **Sem impacto na sugestão de reps:** um exercício sem séries cai na meta do plano, igual a um exercício ausente.
- O app não foi para produção. As sessões de desenvolvimento gravadas antes disso não têm os exercícios que faltaram e aparecem como completas. Não há tratamento para elas.

### Domínio e repositórios

- O modelo do usuário ganha a **data de criação**. O banco já tem essa coluna, só falta levá-la ao domínio. Entrar como visitante continua pedindo só o nome.
- O contrato de sessões ganha uma busca: **as sessões do usuário terminadas em um intervalo**, com exercícios e séries, da última a terminar para a primeira. A busca atual parecida devolve só uma, e a listagem carrega todas.
- O contrato de treinos ganha uma busca: **os dias da semana e a data de criação dos treinos criados até o fim do mês**. A data continua fora do modelo de treino, como decidido na spec 05. A listagem atual não serve, porque é paginada, e um treino fora da página deixaria de marcar os dias dele.
- No repositório em memória, a criação de um treino é o momento em que ele foi inserido, inclusive pelos testes.
- **Um único caso de uso de leitura** devolve o mês, com as sessões e a programação, em uma só query. Com isso há um só carregamento e um só erro por mês.
- A regra que decide o estado de um dia fica no domínio, não na tela. Ela recebe o dia, hoje, as sessões e a programação.
- O usuário é o que está logado no contexto de autenticação. Os treinos continuam sem dono ([#22](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/22)).

### Limites do calendário

- Vai do dia em que o usuário foi criado, inclusive, até hoje. Exemplo: criado em 17/12/2026, os dias 1 a 16 de dezembro ficam em cinza, e não dá para ir a novembro.
- Os limites valem para o deslize e para o modal.
- Sair da conta apaga o banco inteiro, então nenhum treino é mais antigo que o usuário.

### Trocar de mês

- Deslizar para o lado passa um mês por vez.
- Tocar no nome do mês abre um modal com o ano no topo, setas para trocar de ano e os 12 meses em grade. Tocar em um mês já troca e fecha, sem botão de confirmar.
- No modal, o mês aberto aparece marcado, os meses fora dos limites ficam em cinza e sem toque, e as setas param no primeiro e no último ano disponíveis.
- Ao trocar de mês, é selecionado o mesmo número do dia de hoje, ajustado ao que o mês permite:

| Situação | Dia selecionado |
| --- | --- |
| Hoje é 17, mês com o dia 17 | 17 |
| Hoje é 31, mês com 30 dias | 30 |
| Hoje é 1º de janeiro, usuário criado em 17/12, abre dezembro | 17 |
| Volta ao mês atual | Hoje |

- Escolher no modal o mês que já está aberto só fecha o modal.

### Navegação

- A aba entra entre Treino e Perfil. O ícone e o nome dela já estão configurados na tab bar.
- "Ver detalhes" na Home passa a reagir ao toque, é anunciado como botão e navega para a aba com um parâmetro que pede o dia de hoje. A tela **consome o parâmetro uma vez**, como Meus treinos já faz com o modal de criar, porque a aba continua montada.
- "Escolher treino" abre a aba Meus treinos, sem abrir o modal de criar.
- Ao voltar pela tab bar, o mês e o dia continuam como estavam. Hoje só é selecionado na primeira abertura e pelo "Ver detalhes".
- O botão de voltar do cabeçalho segue o das outras abas.

### Rolagem

- A tela rola na vertical. Só o cabeçalho fica fixo: calendário, texto e cards rolam juntos.
- O conteúdo passa por baixo da tab bar, e no fim da rolagem o último card fica inteiro acima dela.
- O deslize para trocar de mês é só na horizontal e só sobre o calendário. Um gesto na vertical ali rola a tela.

### Card do treino

- Um card por sessão, da última a terminar para a primeira, todos abertos. Tocar no topo do card recolhe e abre a lista de exercícios.
- Recolher e abrir é animado, em 250ms: a altura da lista muda aos poucos, os exercícios somem ou aparecem junto, e a seta gira. Os cards de baixo acompanham.
- Com a opção de reduzir movimento do sistema ligada, a troca é imediata.
- Recolhida, a lista também some para o leitor de tela, e o topo do card anuncia se está aberto ou recolhido.
- Trocar de dia não anima: os cards já aparecem abertos.
- Mostra a imagem, o nome do treino, os exercícios e a duração. Tudo vem da cópia gravada na sessão, e nada depende do treino original.
- A duração usa o formato da Home. A contagem só vira fração quando faltou exercício:

| Sessão | Texto |
| --- | --- |
| Completa | `3 exercícios • 45min` |
| Incompleta | `1/3 exercícios • 15min` |
| Com um só exercício | `1 exercício • 1min 10s` |

- Cada exercício feito aparece em verde, com as reps em uma linha: `12 · 10 · 8 reps`. O não feito aparece em vermelho, só com o nome.
- Da foto da galeria, a sessão guarda só o nome do arquivo, e o caminho é montado na leitura. Se o arquivo não existir mais, aparece a imagem padrão.

### Carregamento, erro e atualização

- O calendário não depende dos dados e aparece na hora. Os pontos entram quando a busca termina, e até lá um skeleton ocupa o lugar do texto e do card.
- Se a busca falhar, aparece "Não foi possível carregar seu histórico." com o botão "Tentar de novo", no lugar do card. Os dias ficam sem ponto, e dá para trocar de mês normalmente.
- Não basta um toast: o calendário sem pontos pareceria o de quem nunca treinou.
- O erro só aparece depois das novas tentativas padrão da biblioteca de queries, como na Home. Ao tocar em "Tentar de novo", o skeleton volta.
- Cada mês tem seu próprio cache, de 5 minutos. Um mês já visto aparece direto.
- Salvar uma sessão e criar, editar ou excluir um treino limpam o cache do Histórico, sem atrasar a ação que o causou.
- Ao abrir a aba ou voltar do segundo plano com ela na tela, os dados são buscados de novo só se o cache tiver vencido ou sido limpo.
- "Hoje" é atualizado nesses mesmos momentos. À meia-noite, com a tela aberta, nada muda sozinho.
- Se uma atualização falhar com dados já na tela, eles permanecem e um toast mostra "Não foi possível carregar seu histórico."

### Acessibilidade

- Cada dia é um botão que anuncia a data e o estado, como "23 de outubro, treino completo", e se está selecionado. Os bloqueados são anunciados como desabilitados.

| Estado | Anúncio |
| --- | --- |
| Verde | "treino completo" |
| Amarelo | "treino incompleto" |
| Vermelho | "treino não feito" |
| Sem ponto | "sem treino marcado" |

- Hoje é anunciado como "hoje" junto da data.
- O nome do mês é um botão que diz que abre a escolha de mês e ano.
- Cada exercício do card é anunciado inteiro, como "Flexão, feito, 12, 10 e 8 repetições" ou "Barra fixa, não feito".

### Protótipo

A tela mobile está aprovada no protótipo, com todos os estados. Ao terminar a implementação:

- Ela passa para `implementada`, com o caminho no app.
- A nota do catálogo que diz que a aba Histórico não tem tela sai.
- O verificador do design system precisa passar sem diferenças.

O design original mostra hoje em vermelho, a semana começando na segunda e o dia passado incompleto sem card. Os três mudaram: hoje é laranja, porque vermelho significa treino não feito e a Home já destaca hoje em laranja; a semana começa no domingo; e o card aparece também no passado.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela com os providers de teste e os repositórios em memória, interagir como a pessoa faria e conferir o que aparece e para onde o app navega. É o ponto que o projeto já usa. Nada de testar a regra do dia, hooks ou o caso de uso isoladamente.
- **Um bom teste aqui** verifica o estado de um dia pelo que a pessoa percebe (ponto, texto, card e anúncio do leitor de tela), não como a tela chega nele.
- A referência é a suíte da Home, que já fixa a data sem travar os timers, semeia sessões, simula o foco da tela e a volta do segundo plano e espiona o repositório para simular falha.
- A criação do usuário e dos treinos é controlada pela data fixada no momento do login e da semeadura.
- O deslize é simulado pelos eventos de rolagem, como a suíte da sessão faz com os exercícios.
- Os pontos, os dias, o texto do dia, os cards, os exercícios, o nome do mês, os meses do modal e as duas ações recebem test IDs.
- O teardown limpa os repositórios de treinos e de sessões, a autenticação e o cache.

**Histórico (suíte nova)**

- Cada linha da tabela de estados: ponto, texto e o que aparece abaixo.
- Treino feito vence o marcado, mesmo sendo outro treino ou em um dia sem treino marcado.
- Dois treinos no dia, um completo e um incompleto: dia verde e dois cards abertos, na ordem certa.
- Dia anterior à criação do treino sem ponto, e o dia da criação com ponto.
- Treino marcado e sem exercícios deixa o dia vermelho.
- Sessão que começou em um dia e terminou no outro aparece só no segundo, inclusive na virada do mês.
- Sessão de outro usuário não aparece.
- Card com exercícios feitos e não feitos, reps, fração, singular e duração. Recolher e abrir.
- Sessão continua igual depois de excluir o treino original.
- Dias futuros e anteriores à criação do usuário não selecionam nada ao toque.
- Deslizar não passa do mês da criação nem do mês atual, e o modal bloqueia os mesmos meses.
- Dia selecionado ao trocar de mês, nos quatro casos da tabela.
- Calendário com mês de 4, 5 e 6 semanas, e virada de ano.
- "Escolher treino" navega para Meus treinos sem pedir o modal.
- Com o parâmetro da Home, hoje é selecionado e o parâmetro é limpo, mesmo com outro dia aberto. Sem ele, a seleção permanece.
- Skeleton na primeira carga, erro com "Tentar de novo" e recuperação.
- Salvar uma sessão, criar e excluir um treino atualizam o mês.
- Foco dentro dos 5 minutos não busca de novo; depois deles, busca.

**Home (suíte existente)**

- "Ver detalhes" navega para o Histórico pedindo hoje. O teste que garante que ele não navega deixa de valer.
- A contagem ignora os exercícios sem série.

**Sessão de treino (suíte existente)**

- Sair antes do fim grava também os exercícios não feitos, sem séries e na posição do plano. Os testes que esperam só os feitos mudam.
- A sugestão de reps continua igual depois de uma sessão com exercício não feito.

**Fora dos testes automatizados:** as duas buscas novas no Watermelon, o deslize com o dedo, a rolagem com vários treinos no dia e a animação do card. Conferir no simulador, em iPhone e Android, com treinos em meses diferentes e uma sessão incompleta.

## Out of Scope

- Retomar um treino incompleto ([#40](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/40)).
- Saber se todas as séries de um exercício foram feitas.
- Excluir ou editar um treino do histórico.
- Comparar as reps feitas com a meta.
- Estatísticas, como sequência de dias e total do mês.
- Guardar a programação antiga dos treinos, para que os vermelhos do passado não mudem.
- Marcar os dias treinados na faixa de dias da Home.
- Remover a aba Perfil ([#47](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/47)).
- Versão desktop do protótipo.

## Further Notes

Dados para a implementação:

- **Feature:** `WorkoutSession` (leitura do mês e regra do dia)
- **Tela nova:** `src/ui/screens/History/`, com a rota `src/app/(application)/(tabs)/history.tsx` e a aba em `src/app/(application)/(tabs)/_layout.tsx`. O nome da rota precisa ser `history`, que é a chave já usada em `src/ui/components/molecules/TabBar/TabBar.tsx`
- **Outras telas afetadas:** `src/ui/screens/Home/components/CardCalendar/` ("Ver detalhes" e a contagem) e `src/ui/screens/WorkoutSession/hooks/useFinishSession.ts` (exercícios não feitos)
- **Entidades de domínio:** `WorkoutSessionModel` e `WorkoutModel`, sem mudança de shape, e `AuthModel`, que ganha a data de criação
- **Repositórios:** `src/infra/repos/WorkoutSession/`, `src/infra/repos/Workout/` e `src/infra/repos/Auth/`, nas duas implementações, com uma chave de cache nova
- **Casos de uso que limpam o cache:** `useCreateWorkoutSession`, `useCreateWorkout`, `useUpdateWorkout` e `useDeleteWorkout`
- **Reaproveitar:** `src/utils/date.ts` (dias pelo calendário), `src/utils/time.ts` (`formatElapsedTime`), `src/utils/workoutBanner.ts` (`resolveWorkoutBanner`, que já aceita o nome do arquivo), `src/hooks/useAppScreenFocus.ts` e, como referência de deslize, `src/ui/screens/WorkoutSession/hooks/useExercisePager.ts`
- **Atenção:** `useAppQuery` não expõe se a busca falhou nem volta a `isLoading` ao tentar de novo. A tela precisa das duas informações
- **Arquivos de teste:** `src/ui/screens/History/__tests__/History.tsx` (novo), `src/ui/screens/Home/__tests__/Home.tsx` e `src/ui/screens/WorkoutSession/__tests__/WorkoutSession.tsx` (existentes)
- **Protótipo:** `design-system/screens/history.html`, estados `today-not-started`, `today-incomplete`, `today-complete`, `today-unplanned`, `past-complete`, `past-incomplete`, `past-missed`, `past-unplanned`, `two-workouts`, `month-picker`, `first-month`, `loading` e `error`
- **Documentação do banco:** `docs/databaseModel/README.md` diz que só entram na sessão os exercícios com série feita e que o número de feitos é a quantidade de linhas. Os dois trechos mudam

Ordem sugerida, seguindo Domain → Infra → UI: modelos e contratos, repositórios nas duas implementações (skill `create-repos`), caso de uso e regra do dia (skill `create-use-cases`), gravação dos exercícios não feitos junto com a contagem da Home, a tela e a aba (skill `create-common-components`), "Ver detalhes" e, por fim, os testes de integração (skill `create-integration-tests`).
