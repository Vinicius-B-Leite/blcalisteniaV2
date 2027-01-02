import { WorkoutModel } from "@/domains/Workout"
import { ExerciseModel } from "@/domains/Exercise"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import { WorkoutSessionModel } from "@/domains/WorkoutSession"

// Nos treinos, o `userId` vem do login
const workout: Omit<WorkoutModel, "userId"> = {
	id: "workout-1",
	title: "Treino de Força",
	category: "strength",
	imageUrl: "",
	description: "Treino para ganho de força",
	weekDaysFrequency: [1, 3],
}

// Denormalized data for InMemory testing.
// Matches the shape the InMemory WorkoutExerciseRepo stores/returns: ExerciseModel
// fields (name, musclesGroups) + workoutId (used to filter) + sets. `getExercisesWithSetsByWorkout`
// derives `workoutExerciseId` from `id`, so `id` doubles as the workout-exercise id.
type SeededExerciseWithSets = ExerciseModel & {
	workoutId: string
	exerciseId: string
	sets: WorkoutExerciseSetModel[]
}

const exercisesWithSets: SeededExerciseWithSets[] = [
	{
		id: "we-1",
		name: "Flexão de braço",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
		workoutId: "workout-1",
		exerciseId: "exercise-1",
		sets: [
			{ id: "set-1", workoutExerciseId: "we-1", reps: 12, rest: 60 },
			{ id: "set-2", workoutExerciseId: "we-1", reps: 8, rest: 60 },
			{ id: "set-3", workoutExerciseId: "we-1", reps: 15, rest: 60 },
		],
	},
	{
		id: "we-2",
		name: "Supino",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
		workoutId: "workout-1",
		exerciseId: "exercise-2",
		sets: [
			{ id: "set-4", workoutExerciseId: "we-2", reps: 10, rest: 90 },
			{ id: "set-5", workoutExerciseId: "we-2", reps: 10, rest: 90 },
		],
	},
	{
		id: "we-3",
		name: "Agachamento",
		musclesGroups: ["legs"],
		bannerUrl: null,
		userId: null,
		workoutId: "workout-1",
		exerciseId: "exercise-3",
		sets: [
			{ id: "set-6", workoutExerciseId: "we-3", reps: 15, rest: 60 },
			{ id: "set-7", workoutExerciseId: "we-3", reps: 15, rest: 60 },
			{ id: "set-8", workoutExerciseId: "we-3", reps: 12, rest: 60 },
			{ id: "set-9", workoutExerciseId: "we-3", reps: 10, rest: 60 },
		],
	},
]

// Focused exercise with multiple muscle groups (chest + triceps → "Peitoral, Tríceps").
const multiMuscleExercise: SeededExerciseWithSets = {
	id: "we-multi",
	name: "Mergulho nas paralelas",
	musclesGroups: ["chest", "triceps"],
	bannerUrl: null,
	userId: null,
	workoutId: "workout-1",
	exerciseId: "exercise-multi",
	sets: [
		{ id: "set-multi-1", workoutExerciseId: "we-multi", reps: 10, rest: 90 },
		{ id: "set-multi-2", workoutExerciseId: "we-multi", reps: 8, rest: 90 },
	],
}

// Single exercise with a single set — used to reach "last set of the last
// exercise" quickly (finishing its only set finishes the whole workout).
const singleSetExercise: SeededExerciseWithSets = {
	id: "we-single",
	name: "Prancha",
	musclesGroups: ["core"],
	bannerUrl: null,
	userId: null,
	workoutId: "workout-1",
	exerciseId: "exercise-single",
	sets: [{ id: "set-single-1", workoutExerciseId: "we-single", reps: 30, rest: 20 }],
}

// Metas gravadas antes de o formulário exigir um inteiro de até 3 dígitos
const oldGoalsExercise: SeededExerciseWithSets = {
	id: "we-old-goals",
	name: "Corda",
	musclesGroups: ["core"],
	bannerUrl: null,
	userId: null,
	workoutId: "workout-1",
	exerciseId: "exercise-old-goals",
	sets: [
		{ id: "set-decimal", workoutExerciseId: "we-old-goals", reps: 10.5, rest: 60 },
		{ id: "set-long", workoutExerciseId: "we-old-goals", reps: 1200, rest: 60 },
	],
}

// Um descanso de cada formato. O quebrado é de antes de o formulário exigir segundos inteiros
const restsExercise: SeededExerciseWithSets = {
	id: "we-rests",
	name: "Barra fixa",
	musclesGroups: ["back"],
	bannerUrl: null,
	userId: null,
	workoutId: "workout-1",
	exerciseId: "exercise-rests",
	sets: [
		{ id: "set-rest-90", workoutExerciseId: "we-rests", reps: 10, rest: 90 },
		{ id: "set-rest-120", workoutExerciseId: "we-rests", reps: 10, rest: 120 },
		{ id: "set-rest-45", workoutExerciseId: "we-rests", reps: 10, rest: 45 },
		{ id: "set-rest-0", workoutExerciseId: "we-rests", reps: 10, rest: 0 },
		{ id: "set-rest-decimal", workoutExerciseId: "we-rests", reps: 10, rest: 90.5 },
	],
}

// A pasta é a de uma instalação anterior: no iOS, ela muda quando o app é atualizado
const workoutWithPhoto: Omit<WorkoutModel, "userId"> = {
	...workout,
	imageUrl: "memory://previous-install/images/workout-1_1735689600000.jpg",
}

const workoutWithDefaultBanner: Omit<WorkoutModel, "userId"> = {
	...workout,
	imageUrl: "@/assets/imgs/workout-banner-2.png",
}

// Sessões de dias anteriores, da mais antiga para a mais recente. O `userId` vem do login.
const pastSessions: Omit<WorkoutSessionModel, "userId">[] = [
	{
		id: "past-session-1",
		workoutId: "workout-1",
		workoutTitle: "Treino antigo",
		workoutDescription: "Treino para ganho de força",
		workoutCategory: "strength",
		workoutImageUrl: null,
		startDate: new Date("2025-01-10T10:00:00Z"),
		endDate: new Date("2025-01-10T11:00:00Z"),
		plannedExercisesCount: null,
		exercises: [],
	},
	{
		id: "past-session-2",
		workoutId: "workout-1",
		workoutTitle: "Treino recente",
		workoutDescription: "Treino para ganho de força",
		workoutCategory: "strength",
		workoutImageUrl: null,
		startDate: new Date("2025-01-20T10:00:00Z"),
		endDate: new Date("2025-01-20T11:00:00Z"),
		plannedExercisesCount: null,
		exercises: [],
	},
]

type PastSessionParams = {
	id: string
	workoutId?: string
	startDate?: string
	endDate: string
	exercises: { exerciseId: string; reps: number[] }[] // reps na ordem em que as séries foram gravadas
}

// A sugestão só depende do treino, do fim da sessão e das reps de cada exercício
const createPastSession = ({
	id,
	workoutId = workout.id,
	startDate,
	endDate,
	exercises,
}: PastSessionParams): Omit<WorkoutSessionModel, "userId"> => ({
	id,
	workoutId,
	workoutTitle: workout.title,
	workoutDescription: workout.description,
	workoutCategory: workout.category,
	workoutImageUrl: null,
	startDate: new Date(startDate ?? endDate),
	endDate: new Date(endDate),
	plannedExercisesCount: exercises.length,
	exercises: exercises.map(({ exerciseId, reps }, exerciseIndex) => ({
		id: `${id}-${exerciseId}`,
		exerciseId,
		name: exerciseId,
		musclesGroups: ["chest"],
		bannerUrl: null,
		position: exerciseIndex + 1,
		sets: reps.map((setReps, setIndex) => ({
			id: `${id}-${exerciseId}-set-${setIndex + 1}`,
			position: setIndex + 1,
			plannedReps: 12,
			plannedRest: 60,
			reps: setReps,
			rest: 60,
		})),
	})),
})

// Metas atuais: flexão 12, 8 e 15; supino 10 e 10
const suggestionSessions = {
	// Encerrada antes do fim: sem a terceira série da flexão e sem o supino
	last: createPastSession({
		id: "last-session",
		endDate: "2025-02-10T11:00:00Z",
		exercises: [{ exerciseId: "exercise-1", reps: [10, 9] }],
	}),
	// Encerrada antes do fim: o supino entra sem nenhuma série
	notDone: createPastSession({
		id: "not-done-session",
		endDate: "2025-02-10T11:00:00Z",
		exercises: [
			{ exerciseId: "exercise-1", reps: [10, 9] },
			{ exerciseId: "exercise-2", reps: [] },
		],
	}),
	older: createPastSession({
		id: "older-session",
		endDate: "2025-02-01T11:00:00Z",
		exercises: [
			{ exerciseId: "exercise-1", reps: [5, 4, 3] },
			{ exerciseId: "exercise-2", reps: [7, 6] },
		],
	}),
	// No mesmo dia da última: começou antes e terminou depois
	endedLater: createPastSession({
		id: "ended-later-session",
		startDate: "2025-02-10T09:00:00Z",
		endDate: "2025-02-10T12:00:00Z",
		exercises: [{ exerciseId: "exercise-1", reps: [11, 7, 6] }],
	}),
	otherWorkout: createPastSession({
		id: "other-workout-session",
		workoutId: "workout-2",
		endDate: "2025-02-20T11:00:00Z",
		exercises: [{ exerciseId: "exercise-1", reps: [1, 2, 3] }],
	}),
	otherOrder: createPastSession({
		id: "other-order-session",
		endDate: "2025-02-10T11:00:00Z",
		exercises: [
			{ exerciseId: "exercise-2", reps: [7, 6] },
			{ exerciseId: "exercise-1", reps: [11, 5, 4] },
		],
	}),
	extraSets: createPastSession({
		id: "extra-sets-session",
		endDate: "2025-02-10T11:00:00Z",
		exercises: [{ exerciseId: "exercise-2", reps: [9, 8, 7, 6] }],
	}),
	zeroReps: createPastSession({
		id: "zero-reps-session",
		endDate: "2025-02-10T11:00:00Z",
		exercises: [{ exerciseId: "exercise-1", reps: [0, 9] }],
	}),
}

export const workoutSessionMocks = {
	workout,
	exercisesWithSets,
	multiMuscleExercise,
	singleSetExercise,
	oldGoalsExercise,
	restsExercise,
	pastSessions,
	suggestionSessions,
	workoutWithPhoto,
	workoutWithDefaultBanner,
}
