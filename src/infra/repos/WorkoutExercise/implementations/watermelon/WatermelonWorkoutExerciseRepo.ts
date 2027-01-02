import {
	IWorkoutExerciseRepo,
	ExerciseWithWorkoutSetsModel,
} from "@/domains/WorkoutExercise"
import { database } from "@/infra/database"
import WorkoutExercisesModel from "@/infra/database/watermelon/models/WorkoutExercisesModel"
import WorkoutExerciseSetsModel from "@/infra/database/watermelon/models/WorkoutExerciseSetsModel"
import WorkoutsModel from "@/infra/database/watermelon/models/WorkoutsModel"
import { Q } from "@nozbe/watermelondb"
import {
	workoutExerciseAdapters,
	workoutExerciseSetAdapters,
} from "../../WorkoutExerciseAdapter"
import { WorkoutExerciseSetRepo } from "@/repos/WorkoutExerciseSet"
import { ExerciseRepo } from "@/repos/Exercise"
import { AppError } from "src/errors/AppError"
import { WorkoutRepo } from "@/repos/Workout/implementations"

export const WatermelonWorkoutExerciseRepo: IWorkoutExerciseRepo = {
	addExercise: async (params, sets) => {
		try {
			// A checagem fica na mesma escrita: dois pedidos seguidos entram em fila, e o
			// segundo já encontra o exercício do primeiro
			return await database.write(async () => {
				const workoutExercises =
					database.get<WorkoutExercisesModel>("workout_exercises")

				const existingCount = await workoutExercises
					.query(
						Q.where("workout_id", params.workoutId),
						Q.where("exercise_id", params.exerciseId),
						Q.where("deleted_at", null),
					)
					.fetchCount()

				if (existingCount > 0) {
					throw new AppError({
						message: "Este exercício já está no treino",
						property: "exerciseId",
						statusCode: 409,
					})
				}

				const workoutExercise = workoutExercises.prepareCreate((record) => {
					record.workout.id = params.workoutId
					record.exercise.id = params.exerciseId
				})

				const workoutExerciseSets = sets.map((set) =>
					database
						.get<WorkoutExerciseSetsModel>("workout_exercise_sets")
						.prepareCreate((record) => {
							record.workoutExercise.id = workoutExercise.id
							record.reps = set.reps
							record.rest = set.rest
						}),
				)

				// Um único batch é uma única transação: ou grava tudo, ou nada
				await database.batch(workoutExercise, ...workoutExerciseSets)

				return workoutExerciseAdapters.toDomain(workoutExercise)
			})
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
			const exercisesIds = await database.collections
				.get<WorkoutExercisesModel>("workout_exercises")
				.query(Q.where("workout_id", workoutId), Q.where("deleted_at", null))
				.fetch()
				.then((records) => records.map((r) => r.exercise.id))

			if (exercisesIds.length === 0) {
				return []
			}

			const exercises = ExerciseRepo.getManyByIds(exercisesIds)

			return exercises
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
			const workoutExists = await WorkoutRepo.getWorkoutById(workoutId)

			if (!workoutExists) {
				throw new AppError({
					message: "Treino não encontrado",
					property: "workout",
					statusCode: 404,
				})
			}

			const workoutExerciseRecords = await database.collections
				.get<WorkoutExercisesModel>("workout_exercises")
				.query(Q.where("workout_id", workoutId), Q.where("deleted_at", null))
				.fetch()

			if (workoutExerciseRecords.length === 0) {
				return []
			}

			const exercises = await ExerciseRepo.getManyByIds(
				workoutExerciseRecords.map(({ exercise }) => exercise.id),
			)
			const exercisesById = new Map(
				exercises.map((exercise) => [exercise.id, exercise]),
			)
			const results: ExerciseWithWorkoutSetsModel[] = []

			for (const record of workoutExerciseRecords) {
				const exercise = exercisesById.get(record.exercise.id)
				if (!exercise) continue

				const setRecords = await database.collections
					.get<WorkoutExerciseSetsModel>("workout_exercise_sets")
					.query(Q.where("workout_exercise_id", record.id))
					.fetch()

				results.push({
					...exercise,
					workoutExerciseId: record.id,
					sets: setRecords.map(workoutExerciseSetAdapters.toDomain),
				})
			}

			return results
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
		try {
			const workoutExercises = await database.collections
				.get<WorkoutExercisesModel>("workout_exercises")
				.query(Q.where("exercise_id", exerciseId), Q.where("deleted_at", null))
				.fetch()

			const workouts = await database.collections
				.get<WorkoutsModel>("workouts")
				.query(
					Q.where(
						"id",
						Q.oneOf(workoutExercises.map(({ workout }) => workout.id)),
					),
					Q.where("user_id", userId),
				)
				.fetch()

			return workouts.map(({ id, title }) => ({ id, title }))
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar os treinos do exercício",
				property: "workoutExercise",
				statusCode: 500,
			})
		}
	},

	getExerciseCountByWorkouts: async (workoutIds) => {
		try {
			const workoutExercises = await database.collections
				.get<WorkoutExercisesModel>("workout_exercises")
				.query(
					Q.where("workout_id", Q.oneOf(workoutIds)),
					Q.where("deleted_at", null),
				)
				.fetch()

			const exercises = await ExerciseRepo.getManyByIds(
				workoutExercises.map(({ exercise }) => exercise.id),
			)
			const existingIds = new Set(exercises.map(({ id }) => id))

			const counts = Object.fromEntries(workoutIds.map((id) => [id, 0]))
			for (const { workout, exercise } of workoutExercises) {
				if (existingIds.has(exercise.id)) counts[workout.id] += 1
			}
			return counts
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao contar os exercícios dos treinos",
				property: "workoutExercise",
				statusCode: 500,
			})
		}
	},

	updateExerciseSets: async (workoutExerciseId, newSets) => {
		try {
			const existingSets = await database.collections
				.get<WorkoutExerciseSetsModel>("workout_exercise_sets")
				.query(Q.where("workout_exercise_id", workoutExerciseId))
				.fetch()

			await database.write(async () => {
				for (const set of existingSets) {
					await set.destroyPermanently()
				}
			})

			for (const set of newSets) {
				await WorkoutExerciseSetRepo.addSet({
					workoutExerciseId,
					reps: set.reps,
					rest: set.rest,
				})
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
		try {
			const existingSets = await database.collections
				.get<WorkoutExerciseSetsModel>("workout_exercise_sets")
				.query(Q.where("workout_exercise_id", workoutExerciseId))
				.fetch()

			const record = await database.collections
				.get<WorkoutExercisesModel>("workout_exercises")
				.find(workoutExerciseId)

			await database.write(async () => {
				for (const set of existingSets) {
					await set.destroyPermanently()
				}
				await record.destroyPermanently()
			})
		} catch (error) {
			throw new Error("Error removing workout exercise: " + error)
		}
	},
}
