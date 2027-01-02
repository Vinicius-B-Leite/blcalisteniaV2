import { WorkoutModel } from "@/domains/Workout"
import {
	WorkoutSessionExerciseModel,
	WorkoutSessionModel,
	WorkoutSessionSetModel,
} from "@/domains/WorkoutSession"

// Quarta-feira. Sem o "Z", vale no fuso do aparelho, que é o que define o dia
const now = new Date("2026-03-11T15:00:00")

// Nos treinos, o `userId` vem do login
const wednesdayWorkout: Omit<WorkoutModel, "userId"> = {
	id: "wednesday-workout",
	title: "Treino de quarta",
	category: "strength",
	imageUrl: "",
	description: "Treino de força",
	weekDaysFrequency: [1, 3],
}

const newerWednesdayWorkout: Omit<WorkoutModel, "userId"> = {
	...wednesdayWorkout,
	id: "newer-wednesday-workout",
	title: "Treino novo de quarta",
	weekDaysFrequency: [3],
}

const thursdayWorkout: Omit<WorkoutModel, "userId"> = {
	...wednesdayWorkout,
	id: "thursday-workout",
	title: "Treino de quinta",
	weekDaysFrequency: [4],
}

const otherDaysWorkouts: Omit<WorkoutModel, "userId">[] = Array.from(
	{ length: 25 },
	(_, index) => ({
		...thursdayWorkout,
		id: `other-day-workout-${index + 1}`,
		weekDaysFrequency: [0, 1, 2, 4, 5, 6],
	}),
)

const doneSet: WorkoutSessionSetModel = {
	id: "session-set",
	position: 1,
	plannedReps: 10,
	plannedRest: 60,
	reps: 10,
	rest: 60,
}

// Os primeiros são os feitos. O não feito é gravado sem séries
const createSessionExercises = (
	count: number,
	doneCount = count,
): WorkoutSessionExerciseModel[] =>
	Array.from({ length: count }, (_, index) => ({
		id: `session-exercise-${index + 1}`,
		exerciseId: `exercise-${index + 1}`,
		name: `Exercício ${index + 1}`,
		musclesGroups: ["chest"],
		bannerUrl: null,
		position: index + 1,
		sets: index < doneCount ? [doneSet] : [],
	}))

// O `userId` vem do login. De um treino que já não existe: nada exibido depende dele
const todaySession: Omit<WorkoutSessionModel, "userId"> = {
	id: "today-session",
	workoutId: "deleted-workout",
	workoutTitle: "Treino da manhã",
	workoutDescription: "Treino de força",
	workoutCategory: "strength",
	workoutImageUrl: null,
	startDate: new Date("2026-03-11T08:00:00"),
	endDate: new Date("2026-03-11T08:50:00"),
	plannedExercisesCount: 5,
	exercises: createSessionExercises(5),
}

const blogArticles = [
	{
		id: "como-montar-seu-treino",
		title: "Como montar seu treino de calistenia",
		summary: "Escolha a divisão da semana e os exercícios certos para o seu nível.",
	},
	{
		id: "quanto-descansar",
		title: "Quanto descansar entre as séries",
		summary: "Descubra o seu tempo ideal e um jeito de treinar em menos tempo.",
	},
	{
		id: "como-evoluir",
		title: "Como evoluir sem trocar de treino",
		summary:
			"Some repetições aos poucos, use negativas e saiba a hora de pegar leve.",
	},
]

export const homeMocks = {
	blogArticles,
	now,
	wednesdayWorkout,
	newerWednesdayWorkout,
	thursdayWorkout,
	otherDaysWorkouts,
	todaySession,
	createSessionExercises,
}
