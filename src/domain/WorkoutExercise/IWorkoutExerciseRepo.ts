import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import {
	WorkoutExerciseModel,
	ExerciseWithWorkoutSetsModel,
} from "./WorkoutExerciseModel"
import { ExerciseModel } from "../Exercise"
import { WorkoutModel } from "../Workout"

export type GetWorkoutsByExerciseParams = {
	exerciseId: string
	userId: string
}

export interface IWorkoutExerciseRepo {
	// Recusa com AppError 409 um exercício que já está no treino. Grava o exercício e as
	// séries, na ordem recebida, ou não grava nada.
	addExercise(
		params: Omit<WorkoutExerciseModel, "id">,
		sets: Omit<WorkoutExerciseSetModel, "id" | "workoutExerciseId">[],
	): Promise<WorkoutExerciseModel>

	getExercisesByWorkout(workoutId: string): Promise<ExerciseModel[]>

	// Ignora as ligações com exercícios que não existem mais: nas primeiras versões do app,
	// excluir um exercício não excluía a ligação dele com os treinos
	getExercisesWithSetsByWorkout(
		workoutId: string,
	): Promise<ExerciseWithWorkoutSetsModel[]>

	// Os treinos do usuário que têm o exercício, um por treino mesmo que ele esteja repetido
	getWorkoutsByExercise(
		params: GetWorkoutsByExerciseParams,
	): Promise<Pick<WorkoutModel, "id" | "title">[]>

	// Por id de treino, com zero nos que não têm nenhum. Ignora as mesmas ligações que a
	// leitura com séries
	getExerciseCountByWorkouts(workoutIds: string[]): Promise<Record<string, number>>

	updateExerciseSets(
		workoutExerciseId: string,
		sets: Omit<WorkoutExerciseSetModel, "id" | "workoutExerciseId">[],
	): Promise<void>

	removeExercise(workoutExerciseId: string): Promise<void>
}
