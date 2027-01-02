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
	userId: "user-1",
	title: "Treino de Força",
	category: "strength",
	imageUrl: "",
	description: "Treino para ganho de força",
	weekDaysFrequency: [1, 3],
}

const otherWorkout: WorkoutModel = {
	...workout,
	id: "workout-2",
	title: "Treino de Mobilidade",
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
	workoutId: otherWorkout.id,
}

const pullUpInWorkout: WorkoutExerciseModel = {
	id: "we-4",
	workoutId: workout.id,
	exerciseId: "2",
}

const pushUpInWorkout: WorkoutExerciseModel = {
	id: "we-5",
	workoutId: workout.id,
	exerciseId: "3",
}

// Outro item do catálogo, com o mesmo nome do que está no treino
const squatNamesake: ExerciseModel = {
	id: "6",
	name: "Agachamento",
	musclesGroups: ["legs"],
	bannerUrl: null,
	userId: null,
}

const BROKEN_BANNER_URL = "https://example.com/broken.jpg"

// A primeira página inteira com a imagem quebrada, e a segunda com imagens que abrem
const exercisesByBanner: ExerciseModel[] = Array.from({ length: 25 }, (_, index) => {
	const order = String(index + 1).padStart(2, "0")
	return {
		id: `banner-${order}`,
		name: `Exercício ${order}`,
		musclesGroups: ["back"],
		bannerUrl:
			index < 20 ? BROKEN_BANNER_URL : `https://example.com/exercise-${order}.jpg`,
		userId: null,
	}
})

export const searchExercisesMocks = {
	BROKEN_BANNER_URL,
	exercisesByBanner,
	defaultExercises,
	userExercisesBase,
	workout,
	otherWorkout,
	squatInWorkout,
	squatInWorkoutCopy,
	squatInOtherWorkout,
	pullUpInWorkout,
	pushUpInWorkout,
	squatNamesake,
}
