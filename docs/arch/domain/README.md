# Camada de Domínio (Domain)

## Decisão: regras de negócio em `rules/`

**Data:** 01/01/2027. Surgiu na spec [10 — Histórico de treinos](../../specs/10-workout-history.md).

### Contexto

O Histórico precisa decidir o estado de cada dia: completo, incompleto, não feito ou sem treino marcado. O calendário faz isso para todos os dias do mês, e o texto do dia usa a mesma resposta.

A regra não cabia nos lugares que já existiam:

- **Na tela:** ela ficaria presa à UI e seria repetida a cada uso.
- **Em `useCases/`:** os use cases do projeto são hooks que buscam ou gravam dados, e um hook não pode ser chamado dentro de um loop.
- **No model:** os models são só `type`, sem métodos.

### Decisão

Regras de negócio ficam em `src/domain/{Feature}/rules/`, como **funções puras**: recebem dados, devolvem um resultado e não usam React, repositório nem estado. Um valor que muda com o tempo, como "hoje", entra por parâmetro.

| Pasta       | Papel                                | Exemplo                                                                |
| ----------- | ------------------------------------ | ---------------------------------------------------------------------- |
| `useCases/` | Busca ou grava os dados              | `useGetWorkoutHistory` traz as sessões e a programação do mês          |
| `rules/`    | Diz o que os dados já buscados significam | `getHistoryDay` decide que o dia está completo                    |

```
src/domain/WorkoutSession/
├── WorkoutSessionModel.ts
├── IWorkoutSessionRepo.ts
├── rules/
│   ├── getDoneExercises.ts   # o que é um exercício feito
│   ├── getHistoryDay.ts      # o estado de um dia
│   └── index.ts
└── useCases/
```

As telas importam de `@/domains/{Feature}`, sem citar a pasta `rules/`.

O nome da pasta é uma escolha deste projeto. Da Clean Architecture vem só a ideia de que as regras de negócio ficam no centro e não dependem de framework nem de banco. No livro, elas ficam junto das entidades.

### Quando criar uma regra

Os três pontos precisam valer:

1. Decide algo do negócio, e não a forma de mostrar.
2. Não precisa de React nem de banco.
3. É usada em mais de um lugar ou é complexa o bastante para merecer um nome.

A pasta só existe na feature que tem alguma regra. Não crie `rules/` vazia.

### O que não vai para `rules/`

| Caso                                                     | Onde fica             | Motivo                                                                                     |
| -------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------ |
| Textos e formatos, como "1/3 exercícios" e "41min"       | Tela ou `src/utils`   | São apresentação                                                                           |
| Avançar de exercício e controlar o descanso              | `useWorkoutSession`   | A lógica está misturada com timer, teclado e modais                                        |
| Recusar exercício repetido no treino (erro 409)          | Repositório           | A checagem precisa estar na mesma transação da gravação, senão dois toques rápidos duplicam |
| Status do treino de hoje                                 | `useGetTodayWorkout`  | Depende de duas buscas em sequência                                                        |
| Exercício criado pela pessoa (`isCustomExercise`)        | `useSearchExercises`  | É uma linha, usada em um só lugar                                                          |
| O que a sessão grava (`getSessionExercises`)             | `useFinishSession`    | É regra, mas depende de `SetsProgress`, um tipo da tela. Mover quando outro lugar precisar |

### Testes

As regras não têm teste próprio. Os testes de integração da tela as cobrem, como no resto do projeto.

### Falta mover

- **Sessão completa:** a mesma conta está em `getHistoryDay` e em `useSessionCard`. Vira `isSessionComplete`.
- **Sugestão de reps:** `getSuggestedReps` está em `src/ui/screens/WorkoutSession/hooks/useSuggestedReps.ts`.

Apague esta seção quando as duas forem movidas.
