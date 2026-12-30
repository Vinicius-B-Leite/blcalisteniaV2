import { Q } from "@nozbe/watermelondb"
import { IWorkoutSessionRepo } from "@/domains/WorkoutSession"
import { AppError } from "@/errors"
import { database } from "@/infra/database"
import WorkoutSessionExercisesModel from "@/infra/database/watermelon/models/WorkoutSessionExercisesModel"
import WorkoutSessionSetsModel from "@/infra/database/watermelon/models/WorkoutSessionSetsModel"
import WorkoutSessionsModel from "@/infra/database/watermelon/models/WorkoutSessionsModel"
import {
	workoutSessionAdapters,
	workoutSessionExerciseAdapters,
	workoutSessionSetAdapters,
} from "../../WorkoutSessionAdapters"

const sessionsCollection = () => database.get<WorkoutSessionsModel>("workout_sessions")
const exercisesCollection = () =>
	database.get<WorkoutSessionExercisesModel>("workout_session_exercises")
const setsCollection = () => database.get<WorkoutSessionSetsModel>("workout_session_sets")

export const WatermelonWorkoutSessionRepo: IWorkoutSessionRepo = {
	createSession: async (params) => {
		try {
			return await database.write(async () => {
				const session = sessionsCollection().prepareCreate((record) => {
					record.user.id = params.userId
					Object.assign(record, workoutSessionAdapters.toDTO(params))
				})

				const exercises = params.exercises.map((exerciseParams) => {
					const exercise = exercisesCollection().prepareCreate((record) => {
						record.workoutSession.id = session.id
						Object.assign(
							record,
							workoutSessionExerciseAdapters.toDTO(exerciseParams),
						)
					})

					const sets = exerciseParams.sets.map((setParams) =>
						setsCollection().prepareCreate((record) => {
							record.workoutSessionExercise.id = exercise.id
							Object.assign(
								record,
								workoutSessionSetAdapters.toDTO(setParams),
							)
						}),
					)

					return { exercise, sets }
				})

				// Um único batch é uma única transação: ou grava tudo, ou nada
				await database.batch(
					session,
					...exercises.flatMap(({ exercise, sets }) => [exercise, ...sets]),
				)

				return workoutSessionAdapters.toDomain(
					session,
					exercises.map(({ exercise, sets }) =>
						workoutSessionExerciseAdapters.toDomain(exercise, sets),
					),
				)
			})
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao salvar a sessão de treino",
				property: "workoutSession",
				statusCode: 500,
			})
		}
	},

	getSessionsByUser: async (userId) => {
		try {
			const sessions = await sessionsCollection()
				.query(Q.where("user_id", userId), Q.sortBy("start_date", Q.desc))
				.fetch()

			const exercises = await exercisesCollection()
				.query(
					Q.where(
						"workout_session_id",
						Q.oneOf(sessions.map((session) => session.id)),
					),
					Q.sortBy("position", Q.asc),
				)
				.fetch()

			const sets = await setsCollection()
				.query(
					Q.where(
						"workout_session_exercise_id",
						Q.oneOf(exercises.map((exercise) => exercise.id)),
					),
					Q.sortBy("position", Q.asc),
				)
				.fetch()

			return sessions.map((session) =>
				workoutSessionAdapters.toDomain(
					session,
					exercises
						.filter((exercise) => exercise.workoutSession.id === session.id)
						.map((exercise) =>
							workoutSessionExerciseAdapters.toDomain(
								exercise,
								sets.filter(
									(set) => set.workoutSessionExercise.id === exercise.id,
								),
							),
						),
				),
			)
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar as sessões de treino",
				property: "workoutSession",
				statusCode: 500,
			})
		}
	},
}
