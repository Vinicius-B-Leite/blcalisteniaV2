import { PaginatedResult } from "@/types/pagination"
import { WeekDaysFrequency, WorkoutModel, WorkoutScheduleModel } from "./WorkoutModel"

export type GetWorkoutsParams = {
	userId: string
	page: number
	limit: number
	searchText?: string
}

export type GetLatestWorkoutByWeekDayParams = {
	userId: string
	weekDay: WeekDaysFrequency
}

export type GetWorkoutSchedulesParams = {
	userId: string
	createdBefore: Date
}

export interface IWorkoutRepo {
	getAllWorkouts: (params: GetWorkoutsParams) => Promise<PaginatedResult<WorkoutModel>>
	getWorkoutById: (id: string) => Promise<WorkoutModel | undefined>
	// O criado por último entre os marcados para o dia da semana
	getLatestWorkoutByWeekDay: (
		params: GetLatestWorkoutByWeekDayParams,
	) => Promise<WorkoutModel | null>
	// Sem paginação: um treino fora da página deixaria de marcar os dias dele
	getWorkoutSchedules: (
		params: GetWorkoutSchedulesParams,
	) => Promise<WorkoutScheduleModel[]>
	createWorkout: (params: Omit<WorkoutModel, "id">) => Promise<WorkoutModel>
	deleteWorkout: (id: string) => Promise<void>
	// O dono do treino não muda, qualquer que seja o recebido
	updateWorkout: (workout: WorkoutModel) => Promise<WorkoutModel>
}
