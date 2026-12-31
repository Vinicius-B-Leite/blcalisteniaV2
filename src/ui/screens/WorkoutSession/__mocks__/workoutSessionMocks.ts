import { WorkoutModel } from "@/domains/Workout"
import { ExerciseModel } from "@/domains/Exercise"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"
import { WorkoutSessionModel } from "@/domains/WorkoutSession"

const workout: WorkoutModel = {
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

// A pasta é a de uma instalação anterior: no iOS, ela muda quando o app é atualizado
const workoutWithPhoto: WorkoutModel = {
	...workout,
	imageUrl: "memory://previous-install/images/workout-1_1735689600000.jpg",
}

const workoutWithDefaultBanner: WorkoutModel = {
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

export const workoutSessionMocks = {
	workout,
	exercisesWithSets,
	multiMuscleExercise,
	singleSetExercise,
	pastSessions,
	workoutWithPhoto,
	workoutWithDefaultBanner,
}
