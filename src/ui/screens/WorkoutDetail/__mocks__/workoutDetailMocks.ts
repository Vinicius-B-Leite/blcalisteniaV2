import { WorkoutModel } from "@/domains/Workout"
import { ExerciseModel } from "@/domains/Exercise"
import { WorkoutExerciseSetModel } from "@/domains/WorkoutExerciseSet"

const workout: WorkoutModel = {
	id: "workout-1",
	title: "Treino de Força",
	category: "strength",
	imageUrl: "",
	description: "Treino para ganho de força",
	weekDaysFrequency: [1, 3],
}

// Denormalized data for InMemory testing.
// Includes ExerciseModel fields so getExercisesByWorkout returns renderable exercise data.
const exercises: (ExerciseModel & {
	workoutId: string
	exerciseId: string
	sets: []
})[] = [
	{
		id: "exercise-1",
		name: "Flexão de braço",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
		workoutId: "workout-1",
		exerciseId: "exercise-1",
		sets: [],
	},
	{
		id: "exercise-2",
		name: "Supino",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
		workoutId: "workout-1",
		exerciseId: "exercise-2",
		sets: [],
	},
]

const exercisesWithSets: (ExerciseModel & {
	workoutId: string
	exerciseId: string
	sets: WorkoutExerciseSetModel[]
})[] = [
	{
		id: "we-1",
		name: "Flexão de braço",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
		workoutId: "workout-1",
		exerciseId: "exercise-1",
		sets: [{ id: "set-1", workoutExerciseId: "we-1", reps: 10, rest: 60 }],
	},
	{
		id: "we-2",
		name: "Supino",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
		workoutId: "workout-1",
		exerciseId: "exercise-2",
		sets: [{ id: "set-2", workoutExerciseId: "we-2", reps: 8, rest: 90 }],
	},
]

// O mesmo exercício duas vezes no treino, de antes de a duplicata ser recusada
const duplicatedExercise = [
	exercisesWithSets[0],
	{
		...exercisesWithSets[0],
		id: "we-1-copy",
		sets: [{ id: "set-3", workoutExerciseId: "we-1-copy", reps: 5, rest: 30 }],
	},
]

// Meta gravada antes de o formulário exigir um inteiro de até 3 dígitos
const exerciseWithOldGoal = {
	...exercisesWithSets[0],
	sets: [{ id: "set-1", workoutExerciseId: "we-1", reps: 10.5, rest: 60 }],
}

// Descansos gravados antes de o formulário ter limite e exigir segundos inteiros
const exerciseWithOldRest = {
	...exercisesWithSets[0],
	sets: [{ id: "set-1", workoutExerciseId: "we-1", reps: 10, rest: 720 }],
}

const exerciseWithDecimalRest = {
	...exercisesWithSets[0],
	sets: [{ id: "set-1", workoutExerciseId: "we-1", reps: 10, rest: 90.5 }],
}

const catalog: ExerciseModel[] = [
	{
		id: "exercise-1",
		name: "Flexão de braço",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
	},
	{
		id: "exercise-2",
		name: "Supino",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
	},
]

export const workoutDetailMocks = {
	workout,
	exercises,
	exercisesWithSets,
	duplicatedExercise,
	exerciseWithOldGoal,
	exerciseWithOldRest,
	exerciseWithDecimalRest,
	catalog,
}
