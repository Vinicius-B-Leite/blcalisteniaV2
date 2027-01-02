# Modelo de banco de dados (WatermelonDB)

Snapshot do schema atual em `src/infra/database/watermelon/schema.ts` (`version: 8`). Este arquivo é um retrato do estado do banco — **atualizar manualmente** sempre que uma migration mudar o schema (ver skill `create-watermelon-migration`).

## Diagrama

```mermaid
erDiagram
    USERS ||--o{ EXERCISES : "cria (opcional)"
    USERS ||--o{ WORKOUTS : cria
    WORKOUTS ||--o{ WORKOUT_EXERCISES : contém
    EXERCISES ||--o{ WORKOUT_EXERCISES : "é usado em"
    WORKOUT_EXERCISES ||--o{ WORKOUT_EXERCISE_SETS : possui
    USERS ||--o{ WORKOUT_SESSIONS : realiza
    WORKOUT_SESSIONS ||--o{ WORKOUT_SESSION_EXERCISES : contém
    WORKOUT_SESSION_EXERCISES ||--o{ WORKOUT_SESSION_SETS : possui

    USERS {
        string id PK
        string name
        number created_at
        number updated_at
    }

    WORKOUTS {
        string id PK
        string user_id FK "indexada; vazia nos treinos salvos antes da versão 8"
        string title
        string description
        string category
        string image_url
        string week_days_frequency "JSON string"
        number created_at
        number updated_at
    }

    EXERCISES {
        string id PK
        string name
        string user_id FK "opcional — null = exercício global, preenchido = exercício custom do usuário"
        string banner_url "opcional"
        string muscles_groups "JSON string"
        number created_at
        number updated_at
    }

    WORKOUT_EXERCISES {
        string id PK
        string workout_id FK
        string exercise_id FK
        number deleted_at "opcional — coluna existe mas hoje não é populada, ver observação abaixo"
        number created_at
        number updated_at
    }

    WORKOUT_EXERCISE_SETS {
        string id PK
        string workout_exercise_id FK
        number reps
        number rest
        number deleted_at "opcional — mesma observação de workout_exercises"
        number created_at
        number updated_at
    }

    WORKOUT_SESSIONS {
        string id PK
        string user_id FK "indexada"
        string workout_id "indexada; referência em texto, sem relação"
        string workout_title
        string workout_description
        string workout_category
        string workout_image_url "opcional; da galeria, só o nome do arquivo"
        number start_date
        number end_date
        number planned_exercises_count "opcional — null nas sessões gravadas antes da versão 6"
        number created_at
        number updated_at
    }

    WORKOUT_SESSION_EXERCISES {
        string id PK
        string workout_session_id FK "indexada"
        string exercise_id "referência em texto, sem relação"
        string name
        string muscles_groups "JSON string"
        string banner_url "opcional"
        number position
        number created_at
        number updated_at
    }

    WORKOUT_SESSION_SETS {
        string id PK
        string workout_session_exercise_id FK "indexada"
        number position
        number planned_reps
        number planned_rest "segundos"
        number reps
        number rest "segundos"
        number created_at
        number updated_at
    }
```

## Tabelas

### `users`

Model: `src/infra/database/watermelon/models/UsersModel.ts`

Usuário do app. Sem relações de saída no schema atual — é referenciado por `exercises.user_id`, `workouts.user_id` e `workout_sessions.user_id`.

### `workouts`

Model: `src/infra/database/watermelon/models/WorkoutsModel.ts`

O treino em si — o "modelo/template" que define exercícios, séries e reps planejadas (ver [docs/brainstorms/01-workout-session-persistence.md](../brainstorms/01-workout-session-persistence.md) para a distinção entre treino planejado x execução real). Todo treino é de um usuário (`user_id`), e as buscas de lista, do treino do dia e dos dias marcados trazem só os dele.

Os treinos salvos antes da versão 8 ficaram com `user_id` vazio, de propósito: o app ainda estava em desenvolvimento, e eles não aparecem para ninguém.

### `exercises`

Model: `src/infra/database/watermelon/models/ExercisesModel.ts`

Catálogo de exercícios. `user_id` é opcional: `null` representa um exercício global (vem com o app), preenchido representa um exercício customizado criado por aquele usuário.

### `workout_exercises`

Model: `src/infra/database/watermelon/models/WorkoutExercisesModel.ts`

Tabela de junção entre `workouts` e `exercises` (relação N:N) — cada linha é "este exercício faz parte deste treino". Tem `workout` e `exercise` como `@immutableRelation`.

**Observação:** existe a coluna `deleted_at` e ela é usada nas queries de listagem (`Q.where("deleted_at", null)`), mas o método de remoção (`removeExercise` em `WatermelonWorkoutExerciseRepo.ts`) hoje faz `destroyPermanently()` — delete físico. Já excluir o exercício (`deleteExercise` em `WatermelonExerciseRepo.ts`) é soft delete: marca as linhas dele aqui e as séries delas com `markAsDeleted()`, na mesma gravação. Essa marcação fica no `_status` do WatermelonDB, e não em `deleted_at`. Ou seja, a coluna nunca é de fato populada; o soft-delete parece ter sido a intenção original mas ficou incompleto. Detalhado em [docs/brainstorms/01-workout-session-persistence.md](../brainstorms/01-workout-session-persistence.md).

### `workout_exercise_sets`

Model: `src/infra/database/watermelon/models/WorkoutExerciseSetsModel.ts`

Séries planejadas (`reps`, `rest`) para um exercício dentro de um treino — filho de `workout_exercises`. Mesma observação de `deleted_at` não populado.

### `workout_sessions`

Model: `src/infra/database/watermelon/models/WorkoutSessionsModel.ts`

Registro de um treino feito, gravado uma única vez, ao finalizar. É uma **cópia** do treino naquele momento: editar ou excluir o original não altera a sessão. Por isso `workout_id` é só uma referência em texto, sem relação, e nada exibido pode depender dele. Não existe status: toda sessão gravada é uma sessão finalizada.

`planned_exercises_count` é quantos exercícios o treino tinha ao ser finalizado. O número de exercícios feitos não tem coluna: é a quantidade de linhas em `workout_session_exercises` com ao menos uma série. Ver [docs/specs/05-home-today-workout.md](../specs/05-home-today-workout.md) e [docs/specs/10-workout-history.md](../specs/10-workout-history.md).

### `workout_session_exercises`

Model: `src/infra/database/watermelon/models/WorkoutSessionExercisesModel.ts`

Exercícios da sessão, também copiados (`exercise_id` segue a mesma regra de `workout_id`). Entram todos os do plano que têm séries: o que não foi feito fica sem nenhuma linha em `workout_session_sets`. `position` começa em 1 e segue a ordem do plano. As sessões gravadas antes do histórico têm só os feitos.

### `workout_session_sets`

Model: `src/infra/database/watermelon/models/WorkoutSessionSetsModel.ts`

Séries feitas, com a meta (`planned_reps`, `planned_rest`) e o realizado (`reps`, `rest`). `position` é refeita só com o que entrou: fazer a 1 e a 3 vira 1 e 2. `rest` é o descanso total da série, com os "+10"; vale `0` quando a pessoa pulou o descanso e na última série do treino.

As decisões estão em [docs/specs/04-workout-session-persistence.md](../specs/04-workout-session-persistence.md), e a dos exercícios não feitos em [docs/specs/10-workout-history.md](../specs/10-workout-history.md).
