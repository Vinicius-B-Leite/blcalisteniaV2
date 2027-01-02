import { Model, Relation } from "@nozbe/watermelondb"
import { date, field, immutableRelation, text } from "@nozbe/watermelondb/decorators"
import UsersModel from "./UsersModel"

export default class WorkoutSessionsModel extends Model {
	static table = "workout_sessions"

	// Texto, não relação: o treino original pode não existir mais
	@text("workout_id") workoutId!: string
	@text("workout_title") workoutTitle!: string
	@text("workout_description") workoutDescription!: string
	@text("workout_category") workoutCategory!: string
	@text("workout_image_url") workoutImageUrl!: string | null
	@date("start_date") startDate!: Date
	@date("end_date") endDate!: Date
	@field("planned_exercises_count") plannedExercisesCount!: number | null
	@date("created_at") createdAt!: Date
	@date("updated_at") updatedAt!: Date

	@immutableRelation("users", "user_id") user!: Relation<UsersModel>
}
