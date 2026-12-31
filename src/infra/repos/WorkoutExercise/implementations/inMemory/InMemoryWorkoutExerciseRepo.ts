import {
	IWorkoutExerciseRepo,
	WorkoutExerciseModel,
	WorkoutExerciseWithSets,
	ExerciseWithWorkoutSetsModel,
} from "@/domains/WorkoutExercise"
import { ExerciseModel } from "@/domains/Exercise"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import { ITestableRepository } from "@/tests"
import { AppError } from "../../../../../errors/AppError"

const store: WorkoutExerciseWithSets[] = []
let idCounter = 1
let setIdCounter = 1

export const InMemoryWorkoutExerciseRepo: IWorkoutExerciseRepo & ITestableRepository = {
	addExercise: async (params, sets) => {
		try {
			const isAlreadyInWorkout = store.some(
				(e) =>
					e.workoutId === params.workoutId &&
					e.exerciseId === params.exerciseId,
			)
			if (isAlreadyInWorkout) {
				throw new AppError({
					message: "Este exercício já está no treino",
					property: "exerciseId",
					statusCode: 409,
				})
			}

			const id = String(idCounter++)
			const createdSets: WorkoutExerciseSetModel[] = sets.map((set) => ({
				...set,
				id: String(setIdCounter++),
				workoutExerciseId: id,
			}))
			const newEntry: WorkoutExerciseWithSets = { ...params, id, sets: createdSets }
			store.push(newEntry)
			return newEntry
		} catch (error) {
			if (error instanceof AppError) {
				throw error
			}
			throw new AppError({
				message: "Ocorreu um erro ao criar o exercício do treino",
				property: "workoutExercise",
				statusCode: 500,
			})
		}
	},

	getExercisesByWorkout: async (workoutId) => {
		try {
			return store
				.filter((e) => e.workoutId === workoutId)
				.map((entry) => ({
					...(entry as unknown as ExerciseModel),
					id: entry.exerciseId,
				}))
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar os exercícios do treino",
				property: "workoutExercise",
				statusCode: 500,
			})
		}
	},

	getExercisesWithSetsByWorkout: async (workoutId) => {
		try {
			const entries = store.filter((e) => e.workoutId === workoutId)
			return entries.map((entry) => ({
				...(entry as unknown as ExerciseWithWorkoutSetsModel),
				id: entry.exerciseId,
				workoutExerciseId: entry.id,
			}))
		} catch (error) {
			if (error instanceof AppError) {
				throw error
			}
			throw new AppError({
				message: "Ocorreu um erro ao buscar os exercícios do treino com sets",
				property: "workoutExercise",
				statusCode: 500,
			})
		}
	},

	updateExerciseSets: async (workoutExerciseId, newSets) => {
		try {
			const index = store.findIndex((e) => e.id === workoutExerciseId)
			if (index !== -1) {
				const updatedSets: WorkoutExerciseSetModel[] = newSets.map((set) => ({
					...set,
					id: String(setIdCounter++),
					workoutExerciseId,
				}))
				store[index] = { ...store[index], sets: updatedSets }
			}
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao atualizar os sets do exercício do treino",
				property: "workoutExerciseSets",
				statusCode: 500,
			})
		}
	},

	removeExercise: async (workoutExerciseId) => {
		const index = store.findIndex((e) => e.id === workoutExerciseId)
		if (index !== -1) {
			store.splice(index, 1)
		}
	},

	seed: async (data) => {
		for (const entry of data) {
			store.push({
				...entry,
				id: entry.id || String(idCounter++),
				sets: (entry as WorkoutExerciseWithSets).sets ?? [],
			})
		}
	},

	clear: async () => {
		store.length = 0
		idCounter = 1
		setIdCounter = 1
	},
}
