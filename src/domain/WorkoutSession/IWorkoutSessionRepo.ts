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

export type GetSessionsEndedBetweenParams = {
	userId: string
	start: Date
	end: Date
}

export type GetLastSessionByWorkoutParams = {
	userId: string
	workoutId: string
}

export interface IWorkoutSessionRepo {
	// Grava a sessão, os exercícios e as séries de uma vez: ou tudo, ou nada
	createSession(params: CreateWorkoutSessionParams): Promise<WorkoutSessionModel>

	// Da mais recente para a mais antiga, pelo início
	getSessionsByUser(userId: string): Promise<WorkoutSessionModel[]>

	// A última a terminar no intervalo: `start` entra, `end` não
	getLastSessionEndedBetween(
		params: GetSessionsEndedBetweenParams,
	): Promise<WorkoutSessionModel | null>

	// Da última a terminar para a primeira, no mesmo intervalo da busca acima
	getSessionsEndedBetween(
		params: GetSessionsEndedBetweenParams,
	): Promise<WorkoutSessionModel[]>

	// A última do usuário no treino a terminar, mesmo que encerrada antes do fim
	getLastSessionByWorkout(
		params: GetLastSessionByWorkoutParams,
	): Promise<WorkoutSessionModel | null>
}
