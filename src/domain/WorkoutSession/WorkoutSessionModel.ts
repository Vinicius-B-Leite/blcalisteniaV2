import { Category, MuscleGroup } from "@/constants"

export type WorkoutSessionSetModel = {
	id: string
	position: number
	plannedReps: number
	plannedRest: number
	reps: number
	rest: number
}

export type WorkoutSessionExerciseModel = {
	id: string
	exerciseId: string
	name: string
	musclesGroups: MuscleGroup[]
	bannerUrl: string | null
	position: number
	sets: WorkoutSessionSetModel[] // só as feitas: vazio é o exercício não feito
}

// Cópia do que foi treinado. `workoutId` e `exerciseId` são só referência: o
// original pode ter mudado ou não existir mais, então nada exibido depende deles.
export type WorkoutSessionModel = {
	id: string
	userId: string
	workoutId: string
	workoutTitle: string
	workoutDescription: string
	workoutCategory: Category
	workoutImageUrl: string | null // da foto da galeria, só o nome do arquivo
	startDate: Date
	endDate: Date
	plannedExercisesCount: number | null // nulo nas sessões gravadas antes de o total existir
	exercises: WorkoutSessionExerciseModel[] // todos os do plano, feitos ou não
}
