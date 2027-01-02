import { WeekDaysFrequency } from "@/domains/Workout"
import { Model, Relation } from "@nozbe/watermelondb"
import { date, immutableRelation, json, text } from "@nozbe/watermelondb/decorators"
import UsersModel from "./UsersModel"

export default class WorkoutsModel extends Model {
	static table = "workouts"

	@text("title") title!: string
	@text("description") description!: string
	@text("category") category!: string
	@text("image_url") imageUrl!: string
	@json("week_days_frequency", (value) => JSON.parse(JSON.stringify(value) ?? "[]"))
	weekDaysFrequency!: WeekDaysFrequency[]
	@date("created_at") createdAt!: Date
	@date("updated_at") updatedAt!: Date

	@immutableRelation("users", "user_id") user!: Relation<UsersModel>
}
