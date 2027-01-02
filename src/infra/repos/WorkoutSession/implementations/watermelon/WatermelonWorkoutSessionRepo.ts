import { Q } from "@nozbe/watermelondb"
import {
	GetSessionsEndedBetweenParams,
	IWorkoutSessionRepo,
	WorkoutSessionModel,
} from "@/domains/WorkoutSession"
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

// Busca os exercícios e as séries de todas as sessões de uma vez
const toDomainWithExercises = async (
	sessions: WorkoutSessionsModel[],
): Promise<WorkoutSessionModel[]> => {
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
}

const endedBetween = ({ userId, start, end }: GetSessionsEndedBetweenParams) => [
	Q.where("user_id", userId),
	Q.where("end_date", Q.gte(start.getTime())),
	Q.where("end_date", Q.lt(end.getTime())),
]

// A última a terminar entre as que atendem às condições. O banco devolve só ela.
const findLastEnded = async (
	...conditions: Q.Where[]
): Promise<WorkoutSessionModel | null> => {
	const [session] = await sessionsCollection()
		.query(...conditions, Q.sortBy("end_date", Q.desc), Q.take(1))
		.fetch()

	if (!session) return null

	const [lastSession] = await toDomainWithExercises([session])
	return lastSession
}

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

			return await toDomainWithExercises(sessions)
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar as sessões de treino",
				property: "workoutSession",
				statusCode: 500,
			})
		}
	},

	getLastSessionEndedBetween: async (params) => {
		try {
			return await findLastEnded(...endedBetween(params))
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar o último treino feito",
				property: "workoutSession",
				statusCode: 500,
			})
		}
	},

	getSessionsEndedBetween: async (params) => {
		try {
			const sessions = await sessionsCollection()
				.query(...endedBetween(params), Q.sortBy("end_date", Q.desc))
				.fetch()

			return await toDomainWithExercises(sessions)
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar o histórico de treinos",
				property: "workoutSession",
				statusCode: 500,
			})
		}
	},

	getLastSessionByWorkout: async ({ userId, workoutId }) => {
		try {
			return await findLastEnded(
				Q.where("user_id", userId),
				Q.where("workout_id", workoutId),
			)
		} catch (error) {
			throw new AppError({
				message: "Ocorreu um erro ao buscar a última sessão do treino",
				property: "workoutSession",
				statusCode: 500,
			})
		}
	},
}
