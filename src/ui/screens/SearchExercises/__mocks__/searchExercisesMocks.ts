import { ExerciseModel } from "@/domains/Exercise"
import { WorkoutModel } from "@/domains/Workout"
import { WorkoutExerciseModel } from "@/domains/WorkoutExercise"

const defaultExercises: ExerciseModel[] = [
	{
		id: "1",
		name: "Agachamento",
		musclesGroups: ["legs"],
		bannerUrl: null,
		userId: null,
	},
	{
		id: "2",
		name: "Barra Fixa",
		musclesGroups: ["back"],
		bannerUrl: null,
		userId: null,
	},
	{
		id: "3",
		name: "Flexão",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
	},
	{
		id: "4",
		name: "Remada",
		musclesGroups: ["back"],
		bannerUrl: null,
		userId: null,
	},
	{
		id: "5",
		name: "Supino",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
	},
]

const userExercisesBase: Omit<ExerciseModel, "id" | "userId">[] = [
	{
		name: "Exercício A",
		musclesGroups: ["legs"],
		bannerUrl: null,
	},
	{
		name: "Exercício B",
		musclesGroups: ["biceps"],
		bannerUrl: null,
	},
	{
		name: "Exercício C",
		musclesGroups: ["shoulders"],
		bannerUrl: null,
	},
]

const workout: WorkoutModel = {
	id: "workout-1",
	title: "Treino de Força",
	category: "strength",
	imageUrl: "",
	description: "Treino para ganho de força",
	weekDaysFrequency: [1, 3],
}

const squatInWorkout: WorkoutExerciseModel = {
	id: "we-1",
	workoutId: workout.id,
	exerciseId: "1",
}

const squatInWorkoutCopy: WorkoutExerciseModel = { ...squatInWorkout, id: "we-2" }

const squatInOtherWorkout: WorkoutExerciseModel = {
	...squatInWorkout,
	id: "we-3",
	workoutId: "workout-2",
}

// Outro item do catálogo, com o mesmo nome do que está no treino
const squatNamesake: ExerciseModel = {
	id: "6",
	name: "Agachamento",
	musclesGroups: ["legs"],
	bannerUrl: null,
	userId: null,
}

export const searchExercisesMocks = {
	defaultExercises,
	userExercisesBase,
	workout,
	squatInWorkout,
	squatInWorkoutCopy,
	squatInOtherWorkout,
	squatNamesake,
}
