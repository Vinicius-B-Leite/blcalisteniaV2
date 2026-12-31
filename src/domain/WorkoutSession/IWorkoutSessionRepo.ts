import {
	WorkoutSessionExerciseModel,
	WorkoutSessionModel,
	WorkoutSessionSetModel,
} from "./WorkoutSessionModel"

export type CreateWorkoutSessionSetParams = Omit<WorkoutSessionSetModel, "id">

export type CreateWorkoutSessionExerciseParams = Omit<
	WorkoutSessionExerciseModel,
	"id" | "sets"
> & {
	sets: CreateWorkoutSessionSetParams[]
}

export type CreateWorkoutSessionParams = Omit<WorkoutSessionModel, "id" | "exercises"> & {
	exercises: CreateWorkoutSessionExerciseParams[]
}

export type GetLastSessionEndedBetweenParams = {
	userId: string
	start: Date
	end: Date
}

export interface IWorkoutSessionRepo {
	// Grava a sessão, os exercícios e as séries de uma vez: ou tudo, ou nada
	createSession(params: CreateWorkoutSessionParams): Promise<WorkoutSessionModel>

	// Da mais recente para a mais antiga, pelo início
	getSessionsByUser(userId: string): Promise<WorkoutSessionModel[]>

	// A última a terminar no intervalo: `start` entra, `end` não
	getLastSessionEndedBetween(
		params: GetLastSessionEndedBetweenParams,
	): Promise<WorkoutSessionModel | null>
}
