import { ExerciseModel } from "@/domains/Exercise"
import { WorkoutModel } from "@/domains/Workout"

// O `userId` vem do login
const createWorkout: Omit<WorkoutModel, "userId">[] = [
	{
		title: "Treino de Força",
		category: "strength",
		imageUrl: "strength.jpg",
		description: "Treino focado em exercícios de força para ganho de massa muscular.",
		weekDaysFrequency: [1, 2],
		id: "1",
	},
	{
		title: "Treino de Resistência",
		category: "resistance",
		imageUrl: "endurance.jpg",
		description:
			"Treino focado em exercícios de resistência para melhorar a capacidade cardiovascular.",
		weekDaysFrequency: [3, 4],
		id: "2",
	},
	{
		title: "Treino de Flexibilidade",
		category: "flexibility",
		imageUrl: "flexibility.jpg",
		description:
			"Treino focado em exercícios de flexibilidade para melhorar a mobilidade e prevenir lesões.",
		weekDaysFrequency: [5, 6],
		id: "3",
	},
]

const exercises: ExerciseModel[] = [
	{
		id: "push-up",
		name: "Flexão",
		musclesGroups: ["chest"],
		bannerUrl: null,
		userId: null,
	},
	{
		id: "pull-up",
		name: "Barra fixa",
		musclesGroups: ["back"],
		bannerUrl: null,
		userId: null,
	},
]

// Só o que a pessoa criou pode ser excluído. O `userId` vem do login
const customExercise: Omit<ExerciseModel, "userId"> = {
	id: "custom-exercise",
	name: "Meu exercício",
	musclesGroups: ["legs"],
	bannerUrl: null,
}

export const workoutListMocks = {
	createWorkout,
	exercises,
	customExercise,
}
