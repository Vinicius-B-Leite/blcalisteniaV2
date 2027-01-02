import { WorkoutScheduleModel } from "@/domains/Workout"
import { WorkoutSessionModel } from "./WorkoutSessionModel"

// O que um mês precisa para decidir o estado de cada dia
export type WorkoutHistoryModel = {
	sessions: WorkoutSessionModel[] // terminadas no mês, da última a terminar para a primeira
	schedules: WorkoutScheduleModel[]
}

export type HistoryDayStatus = "complete" | "incomplete" | "missed" | "unplanned"

export type HistoryDayModel = {
	status: HistoryDayStatus
	sessions: WorkoutSessionModel[] // na mesma ordem do mês
}
