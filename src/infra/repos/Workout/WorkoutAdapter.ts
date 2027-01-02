import { CATEGORIES } from "src/constants"
import { WorkoutModel, WorkoutScheduleModel } from "@/domains/Workout"
import WorkoutsModel from "src/infra/database/watermelon/models/WorkoutsModel"

export const workoutAdapters = {
	toDomain: (data: WorkoutsModel): WorkoutModel => {
		return {
			id: data.id,
			userId: data.user.id,
			title: data.title,
			category: CATEGORIES[data.category as keyof typeof CATEGORIES],
			imageUrl: data.imageUrl,
			weekDaysFrequency: data.weekDaysFrequency,
			description: data.description,
		}
	},

	toSchedule: (data: WorkoutsModel): WorkoutScheduleModel => ({
		weekDaysFrequency: data.weekDaysFrequency,
		createdAt: data.createdAt,
	}),

	toDTO: (data: Omit<WorkoutModel, "id">): Partial<WorkoutsModel> => ({
		title: data.title,
		category: data.category,
		imageUrl: data.imageUrl ?? undefined,
		weekDaysFrequency: data.weekDaysFrequency,
		description: data.description,
	}),
}
