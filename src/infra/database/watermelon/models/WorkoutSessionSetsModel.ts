import { Model, Relation } from "@nozbe/watermelondb"
import { date, field, immutableRelation } from "@nozbe/watermelondb/decorators"
import WorkoutSessionExercisesModel from "./WorkoutSessionExercisesModel"

export default class WorkoutSessionSetsModel extends Model {
	static table = "workout_session_sets"

	@field("position") position!: number
	@field("planned_reps") plannedReps!: number
	@field("planned_rest") plannedRest!: number
	@field("reps") reps!: number
	@field("rest") rest!: number
	@date("created_at") createdAt!: Date
	@date("updated_at") updatedAt!: Date

	@immutableRelation("workout_session_exercises", "workout_session_exercise_id")
	workoutSessionExercise!: Relation<WorkoutSessionExercisesModel>
}
