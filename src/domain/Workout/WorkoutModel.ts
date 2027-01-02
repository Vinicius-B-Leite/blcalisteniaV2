import { Category } from "@/constants"
import { WorkoutSessionModel } from "@/domains/WorkoutSession"

export const weekDaysFrequency = [0, 1, 2, 3, 4, 5, 6] as const
export type WeekDaysFrequency = (typeof weekDaysFrequency)[number]

export type WorkoutModel = {
	id: string
	userId: string
	title: string
	description: string
	category: Category
	imageUrl: string | null
	weekDaysFrequency: WeekDaysFrequency[]
	// exercises: Exercise[]
}

export type WorkoutListItemModel = WorkoutModel & {
	exerciseCount: number
}

// A data de criação fica só aqui: o modelo do treino não a expõe
export type WorkoutScheduleModel = Pick<WorkoutModel, "weekDaysFrequency"> & {
	createdAt: Date
}

// `date` é o dia que a busca considerou como hoje. Quem exibe o resultado usa ela, e
// não o relógio, para não mostrar um dia com o treino de outro.
export type TodayWorkoutModel = { date: Date } & (
	| { status: "no-workout" }
	| { status: "not-started"; workout: WorkoutModel }
	| { status: "finished"; session: WorkoutSessionModel }
)
