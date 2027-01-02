import { appSchema, tableSchema } from "@nozbe/watermelondb"

export default appSchema({
	version: 8,
	tables: [
		tableSchema({
			name: "users",
			columns: [
				{ name: "name", type: "string" },
				{ name: "created_at", type: "number" },
				{ name: "updated_at", type: "number" },
			],
		}),
		tableSchema({
			name: "workouts",
			columns: [
				{ name: "user_id", type: "string", isIndexed: true },
				{ name: "title", type: "string" },
				{ name: "description", type: "string" },
				{ name: "category", type: "string" },
				{ name: "image_url", type: "string" },
				{ name: "week_days_frequency", type: "string" }, // JSON string
				{ name: "created_at", type: "number" },
				{ name: "updated_at", type: "number" },
			],
		}),
		tableSchema({
			name: "exercises",
			columns: [
				{ name: "name", type: "string" },
				{ name: "user_id", type: "string", isOptional: true },
				{ name: "banner_url", type: "string", isOptional: true },
				{ name: "muscles_groups", type: "string" }, // JSON string
				{ name: "created_at", type: "number" },
				{ name: "updated_at", type: "number" },
			],
		}),
		tableSchema({
			name: "workout_exercises",
			columns: [
				{ name: "workout_id", type: "string" },
				{ name: "exercise_id", type: "string" },
				{ name: "deleted_at", type: "number", isOptional: true },
				{ name: "created_at", type: "number" },
				{ name: "updated_at", type: "number" },
			],
		}),
		tableSchema({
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
		tableSchema({
			name: "workout_sessions",
			columns: [
				{ name: "user_id", type: "string", isIndexed: true },
				{ name: "workout_id", type: "string", isIndexed: true },
				{ name: "workout_title", type: "string" },
				{ name: "workout_description", type: "string" },
				{ name: "workout_category", type: "string" },
				{ name: "workout_image_url", type: "string", isOptional: true },
				{ name: "start_date", type: "number" },
				{ name: "end_date", type: "number" },
				{ name: "planned_exercises_count", type: "number", isOptional: true },
				{ name: "created_at", type: "number" },
				{ name: "updated_at", type: "number" },
			],
		}),
		tableSchema({
			name: "workout_session_exercises",
			columns: [
				{ name: "workout_session_id", type: "string", isIndexed: true },
				{ name: "exercise_id", type: "string" },
				{ name: "name", type: "string" },
				{ name: "muscles_groups", type: "string" }, // JSON string
				{ name: "banner_url", type: "string", isOptional: true },
				{ name: "position", type: "number" },
				{ name: "created_at", type: "number" },
				{ name: "updated_at", type: "number" },
			],
		}),
		tableSchema({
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
})
