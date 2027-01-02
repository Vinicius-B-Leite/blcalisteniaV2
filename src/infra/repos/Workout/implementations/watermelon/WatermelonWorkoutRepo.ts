import { GetWorkoutsParams, IWorkoutRepo, WorkoutModel } from "@/domains/Workout"
import { database } from "src/infra/database"
import { workoutAdapters } from "../../WorkoutAdapter"
import WorkoutsModel from "src/infra/database/watermelon/models/WorkoutsModel"
import { AppError } from "@/errors"
import { Q } from "@nozbe/watermelondb"
import { PaginatedResult } from "@/types/pagination"

export const WatermelonWorkoutRepo: IWorkoutRepo = {
	getAllWorkouts: async (params: GetWorkoutsParams): Promise<PaginatedResult<WorkoutModel>> => {
		try {
			const { userId, page, limit, searchText } = params
			const conditions = [Q.where("user_id", userId)]
			if (searchText) {
				conditions.push(
					Q.where("title", Q.like(`%${Q.sanitizeLikeString(searchText)}%`)),
				)
			}
			const workouts = await database.collections
				.get<WorkoutsModel>("workouts")
				.query(...conditions, Q.skip(page * limit), Q.take(limit))
				.fetch()
			return {
				items: workouts.map(workoutAdapters.toDomain),
				hasNextPage: workouts.length === limit,
			}
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar os treinos",
				property: "workout",
				statusCode: 500,
			})
		}
	},

	getWorkoutById: async (id) => {
		try {
			const workout = await database.collections
				.get<WorkoutsModel>("workouts")
				.query(Q.where("id", id))
				.fetch()
				.then((results) => results[0])

			if (!workout) {
				throw new AppError({
					message: "Treino não encontrado",
					property: "workout",
					statusCode: 404,
				})
			}

			return workoutAdapters.toDomain(workout)
		} catch (error) {
			if (error instanceof AppError) {
				throw error
			}
			throw new AppError({
				message: "Ocorreu um erro ao buscar o treino",
				property: "workout",
				statusCode: 500,
			})
		}
	},

	getLatestWorkoutByWeekDay: async ({ userId, weekDay }) => {
		try {
			// O campo é um JSON de dígitos de 0 a 6: achar o dígito no texto basta
			const [workout] = await database.collections
				.get<WorkoutsModel>("workouts")
				.query(
					Q.where("user_id", userId),
					Q.where("week_days_frequency", Q.like(`%${weekDay}%`)),
					Q.sortBy("created_at", Q.desc),
					Q.take(1),
				)
				.fetch()

			return workout ? workoutAdapters.toDomain(workout) : null
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar o treino do dia",
				property: "workout",
				statusCode: 500,
			})
		}
	},

	getWorkoutSchedules: async ({ userId, createdBefore }) => {
		try {
			const workouts = await database.collections
				.get<WorkoutsModel>("workouts")
				.query(
					Q.where("user_id", userId),
					Q.where("created_at", Q.lt(createdBefore.getTime())),
				)
				.fetch()

			return workouts.map(workoutAdapters.toSchedule)
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar os dias dos treinos",
				property: "workout",
				statusCode: 500,
			})
		}
	},

	createWorkout: async (params) => {
		try {
			let createdWorkout: WorkoutsModel | undefined

			await database.write(async () => {
				createdWorkout = await database.collections
					.get<WorkoutsModel>("workouts")
					.create((record) => {
						record.user.id = params.userId
						Object.assign(record, workoutAdapters.toDTO(params))
					})
			})

			return workoutAdapters.toDomain(createdWorkout!)
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao criar o treino",
				property: "workout",
				statusCode: 500,
			})
		}
	},

	deleteWorkout: async (id) => {
		try {
			await database.write(async () => {
				const workout = await database.collections
					.get<WorkoutsModel>("workouts")
					.query(Q.where("id", id))
					.fetch()
					.then((results) => results?.[0])

				if (!workout) {
					throw new AppError({
						message: "Treino não encontrado",
						property: "workout",
						statusCode: 404,
					})
				}

				await workout.markAsDeleted()
			})
		} catch (error) {
			if (error instanceof AppError) {
				throw error
			}
			throw new AppError({
				message: "Ocorreu um erro ao remover o treino",
				property: "workout",
				statusCode: 500,
			})
		}
	},

	updateWorkout: async (workout) => {
		try {
			return await database.write(async () => {
				const [record] = await database.collections
					.get<WorkoutsModel>("workouts")
					.query(Q.where("id", workout.id))
					.fetch()

				if (!record) {
					throw new AppError({
						message: "Treino não encontrado",
						property: "workout",
						statusCode: 404,
					})
				}

				await record.update((r) => {
					Object.assign(r, workoutAdapters.toDTO(workout))
				})

				return workoutAdapters.toDomain(record)
			})
		} catch (error) {
			if (error instanceof AppError) {
				throw error
			}
			throw new AppError({
				message: "Ocorreu um erro ao atualizar o treino",
				property: "workout",
				statusCode: 500,
			})
		}
	},
}
