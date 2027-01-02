import { WorkoutModel } from "@/domains/Workout"
import { WorkoutSessionModel } from "@/domains/WorkoutSession"

// Quinta-feira. Sem o "Z", vale no fuso do aparelho, que é o que define o dia
const now = new Date("2026-10-29T15:00:00")
const userCreatedAt = new Date("2025-11-10T12:00:00")
const workoutsCreatedAt = new Date("2026-10-12T09:00:00")

// Segunda e quinta, terça e sexta: quarta, sábado e domingo ficam sem treino marcado.
// O `userId` vem do login
const workoutA: Omit<WorkoutModel, "userId"> = {
	id: "workout-a",
	title: "Treino A",
	category: "strength",
	imageUrl: "",
	description: "Treino de costas",
	weekDaysFrequency: [1, 4],
}

const workoutB: Omit<WorkoutModel, "userId"> = {
	...workoutA,
	id: "workout-b",
	title: "Treino B",
	weekDaysFrequency: [2, 5],
}

type SessionParams = {
	endDate: string
	startDate?: string
	id?: string
	title?: string
	workoutId?: string
	imageUrl?: string | null
	exercises?: [name: string, reps: number[]][] // sem reps é o exercício não feito
}

const completeExercises: [string, number[]][] = [
	["Barra fixa", [10, 9, 8]],
	["Remada", [12]],
]

const incompleteExercises: [string, number[]][] = [
	["Flexão", [12, 10, 8]],
	["Paralelas", []],
	["Agachamento", []],
]

// O `userId` vem do login
const createSession = ({
	endDate,
	startDate = endDate,
	id = `session-${endDate}`,
	title = "Treino feito",
	workoutId = "deleted-workout",
	imageUrl = null,
	exercises = completeExercises,
}: SessionParams): Omit<WorkoutSessionModel, "userId"> => ({
	id,
	workoutId,
	workoutTitle: title,
	workoutDescription: "",
	workoutCategory: "strength",
	workoutImageUrl: imageUrl,
	startDate: new Date(startDate),
	endDate: new Date(endDate),
	plannedExercisesCount: exercises.length,
	exercises: exercises.map(([name, reps], exerciseIndex) => ({
		id: `${id}-exercise-${exerciseIndex + 1}`,
		exerciseId: `exercise-${exerciseIndex + 1}`,
		name,
		musclesGroups: ["back"],
		bannerUrl: null,
		position: exerciseIndex + 1,
		sets: reps.map((setReps, setIndex) => ({
			id: `${id}-exercise-${exerciseIndex + 1}-set-${setIndex + 1}`,
			position: setIndex + 1,
			plannedReps: 12,
			plannedRest: 60,
			reps: setReps,
			rest: 60,
		})),
	})),
})

export const historyMocks = {
	now,
	userCreatedAt,
	workoutsCreatedAt,
	workoutA,
	workoutB,
	completeExercises,
	incompleteExercises,
	createSession,
}
