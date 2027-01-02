import { PaginatedResult } from "@/types/pagination"
import { WeekDaysFrequency, WorkoutModel, WorkoutScheduleModel } from "./WorkoutModel"

export type GetWorkoutsParams = {
	page: number
	limit: number
	searchText?: string
}

export interface IWorkoutRepo {
	getAllWorkouts: (params: GetWorkoutsParams) => Promise<PaginatedResult<WorkoutModel>>
	getWorkoutById: (id: string) => Promise<WorkoutModel | undefined>
	// O criado por último entre os marcados para o dia da semana
	getLatestWorkoutByWeekDay: (weekDay: WeekDaysFrequency) => Promise<WorkoutModel | null>
	// Sem paginação: um treino fora da página deixaria de marcar os dias dele
	getWorkoutSchedules: (createdBefore: Date) => Promise<WorkoutScheduleModel[]>
	createWorkout: (params: Omit<WorkoutModel, "id">) => Promise<WorkoutModel>
	deleteWorkout: (id: string) => Promise<void>
	updateWorkout: (workout: WorkoutModel) => Promise<WorkoutModel>
}
