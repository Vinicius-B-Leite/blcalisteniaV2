import { IWorkoutSessionRepo, WorkoutSessionModel } from "@/domains/WorkoutSession"
import { ITestableRepository } from "@/tests"

const store: WorkoutSessionModel[] = []
let idCounter = 1
let exerciseIdCounter = 1
let setIdCounter = 1

export const InMemoryWorkoutSessionRepo: IWorkoutSessionRepo &
	ITestableRepository<WorkoutSessionModel> = {
	createSession: async (params) => {
		const newSession: WorkoutSessionModel = {
			...params,
			id: String(idCounter++),
			exercises: params.exercises.map((exercise) => ({
				...exercise,
				id: String(exerciseIdCounter++),
				musclesGroups: [...exercise.musclesGroups],
				sets: exercise.sets.map((set) => ({
					...set,
					id: String(setIdCounter++),
				})),
			})),
		}
		store.push(newSession)
		return newSession
	},

	getSessionsByUser: async (userId) =>
		store
			.filter((session) => session.userId === userId)
			.sort((a, b) => b.startDate.getTime() - a.startDate.getTime()),

	seed: async (data) => {
		store.push(...data)
	},

	clear: async () => {
		store.length = 0
		idCounter = 1
		exerciseIdCounter = 1
		setIdCounter = 1
	},
}
