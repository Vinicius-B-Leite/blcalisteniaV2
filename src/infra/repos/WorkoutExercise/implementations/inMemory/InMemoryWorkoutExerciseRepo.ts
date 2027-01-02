import {
	IWorkoutExerciseRepo,
	WorkoutExerciseModel,
	WorkoutExerciseWithSets,
	ExerciseWithWorkoutSetsModel,
} from "@/domains/WorkoutExercise"
import { ExerciseModel } from "@/domains/Exercise"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import { ExerciseRepo } from "@/repos/Exercise"
import { WorkoutRepo } from "@/repos/Workout"
import { ITestableRepository } from "@/tests"
import { AppError } from "../../../../../errors/AppError"

const store: WorkoutExerciseWithSets[] = []
let idCounter = 1
let setIdCounter = 1

// Para o repositório de exercícios, que no banco real exclui as ligações na própria exclusão
export const removeExerciseFromWorkouts = (exerciseId: string) => {
	const remaining = store.filter((e) => e.exerciseId !== exerciseId)
	store.splice(0, store.length, ...remaining)
}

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

	getWorkoutsByExercise: async ({ exerciseId, userId }) => {
		const { items: workouts } = await WorkoutRepo.getAllWorkouts({
			userId,
			page: 0,
			limit: Number.MAX_SAFE_INTEGER,
		})
		const workoutIds = new Set(
			store.filter((e) => e.exerciseId === exerciseId).map((e) => e.workoutId),
		)

		return workouts
			.filter(({ id }) => workoutIds.has(id))
			.map(({ id, title }) => ({ id, title }))
	},

	getExerciseCountByWorkouts: async (workoutIds) => {
		const workoutExercises = store.filter((e) => workoutIds.includes(e.workoutId))
		const exercises = await ExerciseRepo.getManyByIds(
			workoutExercises.map(({ exerciseId }) => exerciseId),
		)
		const existingIds = new Set(exercises.map(({ id }) => id))

		const counts = Object.fromEntries(workoutIds.map((id) => [id, 0]))
		for (const { workoutId, exerciseId } of workoutExercises) {
			if (existingIds.has(exerciseId)) counts[workoutId] += 1
		}
		return counts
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
