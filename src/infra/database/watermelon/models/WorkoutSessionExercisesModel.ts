import { MuscleGroup } from "@/constants"
import { Model, Relation } from "@nozbe/watermelondb"
import { date, field, immutableRelation, json, text } from "@nozbe/watermelondb/decorators"
import WorkoutSessionsModel from "./WorkoutSessionsModel"

export default class WorkoutSessionExercisesModel extends Model {
	static table = "workout_session_exercises"

	// Texto, não relação: o exercício original pode não existir mais
	@text("exercise_id") exerciseId!: string
	@text("name") name!: string
	@json("muscles_groups", (value) => JSON.parse(JSON.stringify(value) ?? "[]"))
	musclesGroups!: MuscleGroup[]
	@text("banner_url") bannerUrl!: string | null
	@field("position") position!: number
	@date("created_at") createdAt!: Date
	@date("updated_at") updatedAt!: Date

	@immutableRelation("workout_sessions", "workout_session_id")
	workoutSession!: Relation<WorkoutSessionsModel>
}
