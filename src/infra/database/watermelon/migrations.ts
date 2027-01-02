import {
	addColumns,
	createTable,
	schemaMigrations,
	unsafeExecuteSql,
} from "@nozbe/watermelondb/Schema/migrations"

export default schemaMigrations({
	migrations: [
		{
			toVersion: 2,
			steps: [
				addColumns({
					table: "workouts",
					columns: [
						{
							name: "description",
							type: "string",
							isOptional: false,
						},
					],
				}),
			],
		},
		{
			toVersion: 3,
			steps: [
				createTable({
					name: "exercises",
					columns: [
						{ name: "name", type: "string" },
						{ name: "user_id", type: "string", isOptional: true },
						{ name: "banner_url", type: "string", isOptional: true },
						{ name: "muscles_groups", type: "string" },
						{ name: "created_at", type: "number" },
						{ name: "updated_at", type: "number" },
					],
				}),
			],
		},
		{
			toVersion: 4,
			steps: [
				createTable({
					name: "workout_exercises",
					columns: [
						{ name: "workout_id", type: "string" },
						{ name: "exercise_id", type: "string" },
						{ name: "deleted_at", type: "number", isOptional: true },
						{ name: "created_at", type: "number" },
						{ name: "updated_at", type: "number" },
					],
				}),
				createTable({
					name: "workout_exercise_sets",
					columns: [
						{ name: "workout_exercise_id", type: "string" },
						{ name: "reps", type: "number" },
						{ name: "rest", type: "number" },
						{ name: "deleted_at", type: "number", isOptional: true },
						{ name: "created_at", type: "number" },
						{ name: "updated_at", type: "number" },
					],
				}),
			],
		},
		{
			toVersion: 5,
			steps: [
				createTable({
					name: "workout_sessions",
					columns: [
						{ name: "user_id", type: "string", isIndexed: true },
						{ name: "workout_id", type: "string" },
						{ name: "workout_title", type: "string" },
						{ name: "workout_description", type: "string" },
						{ name: "workout_category", type: "string" },
						{ name: "workout_image_url", type: "string", isOptional: true },
						{ name: "start_date", type: "number" },
						{ name: "end_date", type: "number" },
						{ name: "created_at", type: "number" },
						{ name: "updated_at", type: "number" },
					],
				}),
				createTable({
					name: "workout_session_exercises",
					columns: [
						{ name: "workout_session_id", type: "string", isIndexed: true },
						{ name: "exercise_id", type: "string" },
						{ name: "name", type: "string" },
						{ name: "muscles_groups", type: "string" },
						{ name: "banner_url", type: "string", isOptional: true },
						{ name: "position", type: "number" },
						{ name: "created_at", type: "number" },
						{ name: "updated_at", type: "number" },
					],
				}),
				createTable({
					name: "workout_session_sets",
					columns: [
						{ name: "workout_session_exercise_id", type: "string", isIndexed: true },
						{ name: "position", type: "number" },
						{ name: "planned_reps", type: "number" },
						{ name: "planned_rest", type: "number" },
						{ name: "reps", type: "number" },
						{ name: "rest", type: "number" },
						{ name: "created_at", type: "number" },
						{ name: "updated_at", type: "number" },
					],
				}),
			],
		},
		{
			toVersion: 6,
			steps: [
				addColumns({
					table: "workout_sessions",
					columns: [
						{
							name: "planned_exercises_count",
							type: "number",
							isOptional: true,
						},
					],
				}),
			],
		},
		{
			toVersion: 7,
			steps: [
				// Não há step para indexar uma coluna existente. O nome é o que o
				// WatermelonDB gera a partir do isIndexed do schema.
				unsafeExecuteSql(
					'create index if not exists "workout_sessions_workout_id" on "workout_sessions" ("workout_id");',
				),
			],
		},
		{
			toVersion: 8,
			steps: [
				// Os treinos já salvos ficam com o texto vazio, que não é de nenhum usuário
				addColumns({
					table: "workouts",
					columns: [{ name: "user_id", type: "string", isIndexed: true }],
				}),
			],
		},
	],
})
