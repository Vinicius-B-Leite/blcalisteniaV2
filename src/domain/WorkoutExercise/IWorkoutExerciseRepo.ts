import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import {
	WorkoutExerciseModel,
	ExerciseWithWorkoutSetsModel,
} from "./WorkoutExerciseModel"
import { ExerciseModel } from "../Exercise"

export interface IWorkoutExerciseRepo {
	// Recusa com AppError 409 um exercício que já está no treino. Grava o exercício e as
	// séries, na ordem recebida, ou não grava nada.
	addExercise(
		params: Omit<WorkoutExerciseModel, "id">,
		sets: Omit<WorkoutExerciseSetModel, "id" | "workoutExerciseId">[],
	): Promise<WorkoutExerciseModel>

	getExercisesByWorkout(workoutId: string): Promise<ExerciseModel[]>

	getExercisesWithSetsByWorkout(
		workoutId: string,
	): Promise<ExerciseWithWorkoutSetsModel[]>

	// Por id de treino, com zero nos que não têm nenhum. Conta só os exercícios que ainda
	// existem: excluir um exercício não apaga a ligação dele com os treinos
	getExerciseCountByWorkouts(workoutIds: string[]): Promise<Record<string, number>>

	updateExerciseSets(
		workoutExerciseId: string,
		sets: Omit<WorkoutExerciseSetModel, "id" | "workoutExerciseId">[],
	): Promise<void>

	removeExercise(workoutExerciseId: string): Promise<void>
}
